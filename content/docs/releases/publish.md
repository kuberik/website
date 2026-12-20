---
title: "Publish Releases from CI"
description: "Tag images or manifest artifacts in CI so an OCIReleaseSource picks them up."
type_: guide
weight: 10
aliases: ["/docs/guides/publishing-releases/"]
---

Publish every build as a tagged artifact that an [`OCIReleaseSource`](/docs/reference/api/#ocireleasesource) picks up as a new release. Pick one tagging scheme, publish with the matching workflow, and give the `OCIReleaseSource` the policy that orders those tags.

Each release names its commit: `org.opencontainers.image.revision` (the full git commit SHA) and `org.opencontainers.image.source` (the repository URL). Kuberik links a release to its commit and pull request with them, so `revision` must be the SHA, not a version string. Without it, GitHub deployments and waves skip the release.

Kuberik reads both from the first place that has them: the image index annotations, the platform image's annotations, then the image config labels. `docker/metadata-action` puts both in its `labels`, so the usual Docker workflow below needs nothing added. With Jib or Cloud Native Buildpacks, set the same two labels in the build (for example `jib.container.labels`).

## Tag every build on main

Tag each build `main-<short sha>-<commit timestamp>` so that every commit to `main` becomes a release, ordered by when it was committed. This workflow builds the image and tags it; the labels from `docker/metadata-action` carry the revision and source.

```yaml {filename=".github/workflows/build-main.yaml"}
name: Build

on:
  push:
    branches:
      - main

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Log in to the container registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
          tags: |
            type=raw,value=main-{{sha}}-{{commit_date 'X'}}

      - name: Build and push
        uses: docker/build-push-action@v6
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}  # carries revision and source
```

The `OCIReleaseSource` keeps only tags of that shape, extracts the timestamp, and orders by it as a number, so the newest commit is the newest release.

```yaml {filename="ocireleasesource.yaml"}
apiVersion: kuberik.com/v1alpha1
kind: OCIReleaseSource
metadata:
  name: hello-world
  namespace: hello-world
spec:
  image: ghcr.io/acme/hello-world
  filterTags:
    pattern: '^main-[a-f0-9]+-(?P<ts>[0-9]+)$'
    extract: '$ts'
  policy:
    numerical:
      order: asc  # highest timestamp wins
```

## Tag releases by version

Publish only when someone pushes a git tag such as `v1.4.0`, when you want to choose which commits become releases. The image gets the version without the `v`: `1.4.0`.

```yaml {filename=".github/workflows/release.yaml"}
name: Release

on:
  push:
    tags:
      - "v*"

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Log in to the container registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
          tags: |
            type=semver,pattern={{version}}

      - name: Build and push
        uses: docker/build-push-action@v6
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}  # carries revision and source
```

Order these tags by semantic version. The range keeps pre-releases such as `1.5.0-rc.1` out.

```yaml {filename="ocireleasesource.yaml"}
apiVersion: kuberik.com/v1alpha1
kind: OCIReleaseSource
metadata:
  name: hello-world
  namespace: hello-world
spec:
  image: ghcr.io/acme/hello-world
  policy:
    semver:
      range: ">=1.0.0"
```

## Annotate the image index

Use annotations when your build sets no labels, or when a `RolloutDependency` reads the release's contract version: `org.opencontainers.image.version` and the `com.kuberik.rollout.requires.*` keys count only as annotations on the image index (or a single-platform manifest). With `docker/metadata-action`, write its annotations to the index:

```yaml {filename=".github/workflows/build-main.yaml"}
      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v5
        env:
          DOCKER_METADATA_ANNOTATIONS_LEVELS: manifest,index
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
          tags: |
            type=raw,value=main-{{sha}}-{{commit_date 'X'}}

      - name: Build and push
        uses: docker/build-push-action@v6
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          annotations: ${{ steps.meta.outputs.annotations }}
```

## Publish rendered manifests

When Kuberik moves rendered manifests instead of an image tag, build the image, render each environment's overlay in CI, and push the result as an OCI artifact with the Flux CLI. This workflow builds the image from the `Dockerfile` at the repository root, pins its tag in every overlay under `deploy/`, and pushes one artifact per overlay, named after its directory. The image and every artifact carry the same `main-<sha>-<timestamp>` tag.

```yaml {filename=".github/workflows/manifests-release.yaml"}
name: Manifests Release

on:
  push:
    branches:
      - main

env:
  REGISTRY: ghcr.io

jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Resolve image and version
        id: v
        run: |
          echo "image=${REGISTRY}/${GITHUB_REPOSITORY,,}" >> "$GITHUB_OUTPUT"  # ghcr.io needs lowercase
          echo "version=main-${GITHUB_SHA::7}-$(git log -1 --format=%ct)" >> "$GITHUB_OUTPUT"

      - name: Install the Flux CLI
        uses: fluxcd/flux2/action@v2.10.1
        with:
          version: 2.10.1

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Log in to the container registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Build and push the image
        uses: docker/build-push-action@v6
        with:
          context: .
          push: true
          tags: ${{ steps.v.outputs.image }}:${{ steps.v.outputs.version }}

      - name: Render and push manifests
        env:
          IMAGE: ${{ steps.v.outputs.image }}
          VERSION: ${{ steps.v.outputs.version }}
        run: |
          set -euo pipefail
          for dir in deploy/*/; do
            env="$(basename "$dir")"
            [ "$env" = base ] && continue  # shared base, not an environment
            (cd "$dir" && kustomize edit set image "${IMAGE}:${VERSION}")
            out="$(mktemp -d)"
            kustomize build "$dir" -o "$out"
            flux push artifact \
              "oci://${IMAGE}/${env}/manifests:${VERSION}" \
              --path "$out" \
              --source="${{ github.event.repository.html_url }}" \
              --revision="${{ github.sha }}"
          done
```

Every directory under `deploy/` except `base` is an environment's overlay: a directory with a `kustomization.yaml` whose Deployment names the image `ghcr.io/acme/hello-world` without a tag; `kustomize edit set image` adds the build's tag before the render. With `deploy/development`, `deploy/staging` and `deploy/production`, the workflow pushes three artifacts; with only `deploy/production`, it pushes one. `flux push artifact` sets the `source` and `revision` annotations from `--source` and `--revision`.

Each environment's `OCIReleaseSource` scans its own artifact with the same timestamp policy as an image. This one is for production:

```yaml {filename="ocireleasesource.yaml"}
apiVersion: kuberik.com/v1alpha1
kind: OCIReleaseSource
metadata:
  name: hello-world
  namespace: hello-world
spec:
  image: ghcr.io/acme/hello-world/production/manifests
  filterTags:
    pattern: '^main-[a-f0-9]+-(?P<ts>[0-9]+)$'
    extract: '$ts'
  policy:
    numerical:
      order: asc  # highest timestamp wins
```

The Flux `OCIRepository` that Kuberik drives points at the same artifact; see [Deploy Your First App](/docs/getting-started/).

## Pull from a private registry

Every scheme above works with a private registry. Point the OCIReleaseSource's `spec.secretRef` at a `kubernetes.io/dockerconfigjson` Secret in its namespace.

```bash {filename="Terminal"}
kubectl create secret docker-registry ghcr-pull -n hello-world \
  --docker-server=ghcr.io --docker-username=<your-user> --docker-password=<your-token>
kubectl patch ocireleasesource hello-world -n hello-world --type merge \
  -p '{"spec":{"secretRef":{"name":"ghcr-pull"}}}'
```

For rendered manifests, the Flux OCIRepository pulls the artifact itself and takes the same Secret in its `spec.secretRef`.

```bash {filename="Terminal"}
kubectl patch ocirepository hello-world -n hello-world --type merge \
  -p '{"spec":{"secretRef":{"name":"ghcr-pull"}}}'
```

### Log in to ECR, GAR or ACR with workload identity

Cloud registries hand out short-lived tokens instead of passwords. Set `provider` to `aws`, `gcp` or `azure`, and name a ServiceAccount bound to a cloud identity in `serviceAccountName`. The fields mean the same as on a Flux ImageRepository.

```yaml {filename="ocireleasesource.yaml"}
apiVersion: v1
kind: ServiceAccount
metadata:
  name: shop-releases
  namespace: shop
  annotations:
    eks.amazonaws.com/role-arn: arn:aws:iam::123456789012:role/shop-ecr-read
---
apiVersion: kuberik.com/v1alpha1
kind: OCIReleaseSource
metadata:
  name: shop-api
  namespace: shop
spec:
  image: 123456789012.dkr.ecr.eu-west-1.amazonaws.com/shop/api
  provider: aws
  serviceAccountName: shop-releases
  policy:
    semver: {range: ">=1.0.0"}
```

The ServiceAccount runs no pods. release-controller requests a token for it, exchanges it for the role's credentials and caches the registry token until it expires. The role needs `ecr:GetAuthorizationToken`, plus `ecr:ListImages`, `ecr:DescribeImages` and `ecr:BatchGetImage` on the repository, and must trust `system:serviceaccount:shop:shop-releases`.

| `provider` | `serviceAccountName` | Logs in as |
|---|---|---|
| `generic` (default) | unset | `secretRef`, else anonymous |
| `generic` | set | the ServiceAccount's `imagePullSecrets` |
| `aws`, `gcp`, `azure` | unset | release-controller's own cloud identity |
| `aws`, `gcp`, `azure` | set | that ServiceAccount's cloud identity |

A cloud `provider` and `secretRef` are either-or. With `imagePolicyRef`, both fields come from the Flux ImageRepository.

On a shared cluster, start release-controller with `--default-service-account=<name>`. Sources with a cloud `provider` and no `serviceAccountName` then log in as that ServiceAccount of their own namespace, never as release-controller.

A failed login shows on the source as `SourceReachable=False` with the cloud's error.

## Check the result

After the workflow runs, the `OCIReleaseSource` lists the new tag as its newest release, with the commit it read from the annotations.

```bash {filename="Terminal"}
kubectl get ocireleasesource -n hello-world hello-world -o jsonpath='{.status.newest}'
```

```json {filename="Output"}
{"created":"2026-11-13T15:20:00Z","revision":"3f9c2ab0d1e84b6f9a7c5e2d4b1a8f6c3e9d0b7a","tag":"main-3f9c2ab-1794583200"}
```

On the dashboard's **Apps** page, the app's card names the newest build. Publishing only makes it a release: here a deployment window still holds it.

![The billing-edge card on the Apps page: the newest build, 5.8.0-62, held by the Business hours deploy window, with staging and production both held](/images/docs/releases/publish-newest.png)

If the tag is missing, compare it with `filterTags.pattern`: tags that do not match are not releases. If `revision` is missing, the image has neither a label nor an annotation `org.opencontainers.image.revision`; `RevisionFound=False` names the tag. [`kuberik check`](/docs/installation/cli/#kuberik-check) runs both checks for every OCIReleaseSource.

## Troubleshoot

The OCIReleaseSource reports its state in `Ready`, `SourceReachable`, `Syncing` and `RevisionFound`.

```bash {filename="Terminal"}
kubectl get ocireleasesource hello-world -n hello-world \
  -o jsonpath='{range .status.conditions[*]}{.type}{"\t"}{.status}{"\t"}{.reason}{"\t"}{.message}{"\n"}{end}'
```

| Symptom | Cause | Fix |
|---|---|---|
| `Ready=False`, reason `ConfigInvalid` | The spec cannot be used. The message names the field. | Fix the spec and apply it again. |
| `SourceReachable=False`, reason `Unreachable`, with `Ready=True`, reason `Stale` | The registry did not answer. The last catalogue is still served. | Check the image path and registry credentials. |
| `Ready=False`, reason `SourceUnreachable` | The registry failed for three sync intervals, or no catalogue exists yet. | Check the image path and registry credentials. |
| `Syncing=True`, reason `ResolveBudget` | Tags are still being resolved. The message counts them. | Wait. |
| `RevisionFound=False`, reason `RevisionMissing` | The newest release names no commit, so GitHub deployments and waves skip it. Event `RevisionMissing` names the tag. | Set `org.opencontainers.image.revision` to the commit SHA, as a label or an annotation. |
| A tag is missing | The tag was skipped, or its metadata was rejected or could not be resolved. Events `TagsSkipped`, `MetadataRejected` and `TagUnresolvable` name it. | Read the Events below. |

```bash {filename="Terminal"}
kubectl events -n hello-world --for ocireleasesource/hello-world
```

## Next steps

{{< next "/docs/getting-started/" "/docs/concepts/propagation/" "/docs/releases/promote/" >}}
