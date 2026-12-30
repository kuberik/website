---
title: "Deploy Your First App"
description: "Deploy an app with a Rollout, an OCIReleaseSource and Flux, then watch Kuberik ship a new release."
type_: tutorial
weight: -10
sidebar:
  open: true
tabs:
  sync: true
---

Deploy `hello-world` with Kuberik. At the end, every build your CI publishes is picked up by an [OCIReleaseSource](/docs/releases/publish/) and deployed by a [Rollout](/docs/concepts/rollouts/) through Flux.

Before you start, you need:

- A cluster with [Flux](https://fluxcd.io) 2.6 or later.
- [Kuberik installed with Helm](/docs/installation/helm/).
- A GitHub repository, here `acme/hello-world`, whose CI can push to `ghcr.io/acme/hello-world`.

This page writes each file by hand to show what it does. To generate these files for your own app, run [`kuberik init app`](/docs/installation/cli/#kuberik-init-app) from the [kuberik CLI](/docs/installation/cli/).

Pick Rendered manifests or Image tag in the tabs below; [Propagation Modes](/docs/concepts/propagation/) explains the difference.

{{% steps %}}

### Create the namespace

Kuberik looks up the `OCIReleaseSource`, `Kustomization` and `OCIRepository` in the Rollout's own namespace, so everything on this page goes into one namespace.

```bash {filename="Terminal"}
kubectl create namespace hello-world
```

### Create an OCIReleaseSource

An `OCIReleaseSource` lists the tags of an OCI repository, orders them by a policy, and keeps the result as the catalogue of releases your Rollout reads. CI tags each build `main-<sha>-<timestamp>`, and the policy orders by the timestamp.

{{< tabs >}}
  {{< tab name="Rendered manifests" >}}
  Scan the manifest artifact CI pushes for the production environment.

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
  {{< /tab >}}

  {{< tab name="Image tag" >}}
  Scan the container image your application is built into. The setup is the same as for rendered manifests apart from the repository path.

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
  {{< /tab >}}
{{< /tabs >}}

```bash {filename="Terminal"}
kubectl apply -f ocireleasesource.yaml
```

Its `READY` column reads `False` until CI has pushed the first tag; that is expected at this point. For a private registry, see [Pull from a private registry](/docs/releases/publish/#pull-from-a-private-registry): the OCIReleaseSource takes the pull secret, and so does the OCIRepository in the Rendered manifests steps. Releases are kept for 7 days, and at least 30 are always kept; change this with `spec.retention`.

### Create the Rollout

The `Rollout` reads releases from the `OCIReleaseSource` and decides which one to deploy. The [`ResourceHealthCheck`](/docs/gates/health-checks/) follows the Flux Kustomization you create in the next step, and the Rollout selects it, so a deploy succeeds only after Flux has applied it and it stayed healthy for the bake time. Both resources are identical in the two modes.

```yaml {filename="rollout.yaml"}
apiVersion: kuberik.com/v1alpha1
kind: ResourceHealthCheck
metadata:
  name: hello-world
  namespace: hello-world
  labels:
    app: hello-world
spec:
  target:
    appliedBy:
      kind: Kustomization
      name: hello-world
  bake:
    time: 5m       # healthy this long
    timeout: 15m   # deadline from the start
---
apiVersion: kuberik.com/v1alpha1
kind: Rollout
metadata:
  name: hello-world
  namespace: hello-world
spec:
  releaseSourceRef:
    kind: OCIReleaseSource
    name: hello-world
  healthCheckSelector:
    selector:
      matchLabels:
        app: hello-world
```

`timeout` fails a deploy whose check has not baked 15 minutes after it started; without it, a build that never turns healthy waits in `Deploying` and holds every newer release. Without a health check, the deploy succeeds as soon as Kuberik writes the tag, whether or not Flux applied anything. See [Set a Bake Time](/docs/gates/bake/) for the rule and [Verify with Health Checks](/docs/gates/health-checks/) for the other checks.

```bash {filename="Terminal"}
kubectl apply -f rollout.yaml
```

### Connect Flux

Create the Flux objects the Rollout drives. The annotation names the Rollout that owns them.

{{< tabs >}}
  {{< tab name="Rendered manifests" >}}
  Kuberik moves `spec.ref.tag` on the annotated OCIRepository. The Kustomization applies the artifact at that tag, so the cluster needs no substitution variable and no build tooling.

  ```yaml {filename="flux.yaml"}
  apiVersion: source.toolkit.fluxcd.io/v1
  kind: OCIRepository
  metadata:
    name: hello-world
    namespace: hello-world
    annotations:
      rollout.kuberik.com/rollout: "hello-world"
  spec:
    interval: 1m
    url: oci://ghcr.io/acme/hello-world/production/manifests
  ---
  apiVersion: kustomize.toolkit.fluxcd.io/v1
  kind: Kustomization
  metadata:
    name: hello-world
    namespace: hello-world
  spec:
    interval: 10m
    prune: true
    sourceRef:
      kind: OCIRepository
      name: hello-world
    targetNamespace: hello-world
  ```

  CI renders that artifact from the production overlay in `acme/hello-world` and builds the image from the `Dockerfile` beside it:

  ```text {filename="acme/hello-world"}
  Dockerfile
  deploy/
    production/
      kustomization.yaml
      deployment.yaml
  ```

  ```yaml {filename="deploy/production/kustomization.yaml"}
  apiVersion: kustomize.config.k8s.io/v1beta1
  kind: Kustomization
  resources:
    - deployment.yaml
  ```

  ```yaml {filename="deploy/production/deployment.yaml"}
  apiVersion: apps/v1
  kind: Deployment
  metadata:
    name: hello-world
  spec:
    selector:
      matchLabels:
        app: hello-world
    template:
      metadata:
        labels:
          app: hello-world
      spec:
        containers:
          - name: app
            image: ghcr.io/acme/hello-world  # CI pins the build's tag
  ```

  Until the first release, the OCIRepository pulls `latest`, which CI never pushes, so it reads `Ready` `False`. This clears when Kuberik writes the first tag.
  {{< /tab >}}

  {{< tab name="Image tag" >}}
  Here [Flux](/docs/integrations/fluxcd/) reads the manifests from a `GitRepository`; an `OCIRepository` or `Bucket` works the same. Kuberik writes the selected tag into `postBuild.substitute` on the annotated Kustomization.

  ```yaml {filename="flux.yaml"}
  apiVersion: source.toolkit.fluxcd.io/v1
  kind: GitRepository
  metadata:
    name: hello-world
    namespace: hello-world
  spec:
    interval: 1m
    url: https://github.com/acme/hello-world
    ref:
      branch: main
  ---
  apiVersion: kustomize.toolkit.fluxcd.io/v1
  kind: Kustomization
  metadata:
    name: hello-world
    namespace: hello-world
    annotations:
      rollout.kuberik.com/substitute.APP_VERSION.from: "hello-world"
  spec:
    interval: 10m
    path: ./deploy/production
    prune: true
    sourceRef:
      kind: GitRepository
      name: hello-world
    targetNamespace: hello-world
  ```

  The Deployment in `deploy/production` of `acme/hello-world` reads the substitution variable:

  ```yaml {filename="deploy/production/deployment.yaml"}
  apiVersion: apps/v1
  kind: Deployment
  metadata:
    name: hello-world
  spec:
    selector:
      matchLabels:
        app: hello-world
    template:
      metadata:
        labels:
          app: hello-world
      spec:
        containers:
          - name: app
            image: ghcr.io/acme/hello-world:${APP_VERSION}
  ```

  Until the first release, Kuberik has no tag to write, so Flux applies the image with a literal `${APP_VERSION}`: the Kustomization reads `Ready` while the pod sits in `InvalidImageName`. This clears when the first release is deployed.
  {{< /tab >}}
{{< /tabs >}}

```bash {filename="Terminal"}
kubectl apply -f flux.yaml
```

### Publish a release

Add the workflow for your mode to `acme/hello-world` and push a commit to `main`. Both workflows build the image from the `Dockerfile` at the repository root.

{{< tabs >}}
  {{< tab name="Rendered manifests" >}}
  Use the workflow in [Publish rendered manifests](/docs/releases/publish/#publish-rendered-manifests). It pushes the image, then renders every overlay under `deploy/` with that image's tag and pushes each as an artifact with the same tag. Here that is `deploy/production` alone, so it pushes `ghcr.io/acme/hello-world/production/manifests`.
  {{< /tab >}}

  {{< tab name="Image tag" >}}
  Use the workflow in [Tag every build on main](/docs/releases/publish/#tag-every-build-on-main). It pushes the image with a `main-<sha>-<timestamp>` tag.
  {{< /tab >}}
{{< /tabs >}}

The `OCIReleaseSource` lists the new tag within a minute, and the Rollout deploys it.

{{% /steps %}}

## Check the result

The `OCIReleaseSource` shows the newest tag it found and how many releases are in its catalogue.

```bash {filename="Terminal"}
kubectl get ocireleasesource -n hello-world hello-world
```

```text {filename="Output"}
NAME          NEWEST                    COUNT   READY   AGE
hello-world   main-3f9c2ab-1794583200   1       True    2m
```

The Rollout records each deploy in `status.history`, newest first. `Deploying` means Kuberik wrote the tag and waits for the health check to report healthy; `InProgress` means bake time is running; `Succeeded` means the check stayed healthy for the whole bake time. Gates never hold a Rollout's first deploy: it deploys the newest release the gates allow, or the newest release if they allow none. From the second deploy on, gates hold releases they do not allow.

```bash {filename="Terminal"}
kubectl get rollout -n hello-world hello-world \
  -o custom-columns='VERSION:.status.history[0].version.tag,BAKE:.status.history[0].bakeStatus,MESSAGE:.status.history[0].message'
```

```text {filename="Output"}
VERSION                   BAKE        MESSAGE
main-3f9c2ab-1794583200   Succeeded   Automatic deployment
```

If the history stays empty, see [No releases yet](/docs/operate/troubleshooting/#no-releases-yet). If the deploy never leaves `Deploying`, see [A deploy is stuck in Deploying](/docs/operate/troubleshooting/#a-deploy-is-stuck-in-deploying) and [Troubleshoot Flux](/docs/integrations/fluxcd/#troubleshoot). If BAKE reads `Failed`, see [The deployment failed](/docs/operate/troubleshooting/#the-deployment-failed).

The dashboard shows each rollout with its running build, the pipeline it moved through, and its health checks. It is off by default; [Expose the Dashboard](/docs/installation/helm/#expose-the-dashboard) turns it on, and [Use the Dashboard](/docs/operate/dashboard/) shows how to read it.

![The deployment pipeline of a production rollout with the shape this tutorial builds: two steps, Started then Check, both done, and the check timer done](/images/docs/getting-started/rollout-pipeline.png)

## Next steps

{{< next "/docs/releases/promote/" "/docs/releases/pipeline-in-one-file/" "/docs/releases/publish/" >}}
