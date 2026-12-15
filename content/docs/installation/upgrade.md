---
title: "Upgrade Kuberik"
description: "Upgrade an existing install to chart 0.10.0: what to change in Git first, the upgrade command, and what the new release adds."
type_: guide
weight: 25
---

Upgrade a running install to chart 0.10.0 without a refused deploy. Three changes need you before or right after the upgrade: the version fields the Rollout writes must leave Git, every Rollout needs a release source, and every Environment needs a tier name. If you ran an early 0.10 release candidate, also [rename ReleaseSource to OCIReleaseSource](#rename-releasesource-to-ocireleasesource) after the upgrade.

The chart and the controllers it installs upgrade together. If you installed with kubectl, apply each controller's new install manifest as in [Install with kubectl](/docs/installation/manual/) instead of `helm upgrade`, and make the same changes in Git.

## Check what changes

| Change | What you do |
|---|---|
| A Rollout writes its Kustomization variable and its OCIRepository's `spec.ref.tag` without forcing ownership, so Git must set neither | [Remove the Rollout's version fields from Git](#remove-the-rollouts-version-fields-from-git) |
| Rollouts read releases only from a release source, `OCIReleaseSource` or `HTTPReleaseSource`; `spec.releasesImagePolicy` is ignored | [Give every Rollout a release source](#give-every-rollout-a-release-source) |
| `ReleaseSource` from the early 0.10 release candidates is deprecated | [Rename ReleaseSource to OCIReleaseSource](#rename-releasesource-to-ocireleasesource) |
| Environments are ordered by tier name; `spec.relationship` is ignored | [Check your Environment names](#check-your-environment-names) |
| New CRDs: `ApprovalPolicy`, `ClusterApprovalPolicy`, `RolloutApproval`, `OCIReleaseSource`, `HTTPReleaseSource`, `ReleaseSlice` and the deprecated `ReleaseSource`, and new fields on `Rollout` and `HealthCheck` | Nothing: `helm upgrade` installs them |
| The release-controller is on by default | Nothing |
| The rollout-controller may `patch` Flux `HelmReleases` | Nothing with the chart; with kubectl, apply the new rollout-controller manifest |
| A Rollout that writes a HelmRelease turns off its Helm upgrade remediation | Remove `spec.upgrade.remediation.retries` and `remediateLastFailure` from those HelmReleases in Git, or set them to `0` and `false`; otherwise every deploy is refused with `HelmReleaseRemediationConflict` |
| Approval admission policies, served from Kubernetes 1.30 | Nothing: on an older cluster the chart leaves them out, and the name on an approval is not verified |
| A build whose bake failed on a Rollout is not redeployed automatically there | Nothing; [Deploy a failed build again](/docs/releases/rollback/#deploy-a-failed-build-again) to try it again |
| With sign-in, the dashboard checks the user's ID token itself and calls Kubernetes by impersonating the user; it no longer sends the token to kube-apiserver | Set `auth.oidc.issuerUrl` and `clientId` on every cluster's dashboard (spokes too). Keep RoleBindings naming users and groups as the token's `email` and `groups` claims; if kube-apiserver used `--oidc-username-prefix` or `--oidc-groups-prefix`, set `auth.oidc.usernamePrefix` and `groupsPrefix` to match. The chart adds the `rollout-dashboard-impersonate` ClusterRole. [Set Up Dashboard Sign-in](/docs/installation/dashboard-auth/) |
| Hand-made approval gates can move to `ApprovalPolicy` | Optional: [Move hand-made approval gates](#move-hand-made-approval-gates) |

## Remove the Rollout's version fields from Git

A Rollout now writes its `postBuild.substitute` variable and its OCIRepository's `spec.ref.tag` under its own field manager, `rollout-controller/<namespace>/<rollout>`, and no longer takes these fields from other writers. If the Kustomization you commit also sets that variable, often as a first value such as `APP_VERSION: "1.0.0"`, the Rollout refuses its next deploy with `Ready=False`, reason `KustomizationFieldConflict`, and names the variable and the other writer. An OCIRepository in Git that sets `spec.ref.tag` is refused the same way, with reason `OCIRepositoryFieldConflict`: remove the tag from Git. Nothing that already runs changes.

Remove the tag from Git only together with, or after, a Kuberik deploy that writes it. When Git was the last writer of `spec.ref.tag`, removing it from Git removes it from the cluster too, and source-controller then pulls `latest`. To be safe, suspend the OCIRepository with `flux suspend source oci <name>`, remove the tag from Git, and resume it once the Rollout's next deploy has written the tag. Leave `spec.ref.semver` and `spec.ref.digest` out of Git as well: Flux prefers them over the tag, so the Rollout's tag would have no effect.

Find the Kustomizations in Git that set a variable named in one of their own `rollout.kuberik.com/substitute.<VAR>.from` annotations. Remove the variable and give the manifests a default instead:

```yaml {filename="deploy/production/deployment.yaml"}
apiVersion: apps/v1
kind: Deployment
metadata:
  name: hello-world
  namespace: hello-world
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
        - name: hello-world
          image: ghcr.io/acme/hello-world:${APP_VERSION:=1.0.0}  # default until the first deploy
```

When Flux applies a Kustomization without the variable, substitution renders that default, which can roll the app back to it. Suspend the Kustomization while you change Git, then put the deployed tag back under the Rollout's field manager, as in [The version reverts after a deploy](/docs/integrations/fluxcd/#the-version-reverts-after-a-deploy). Keep one other key in `postBuild.substitute`, or Flux turns substitution off ([Set a Kustomization substitute](/docs/integrations/fluxcd/#set-a-kustomization-substitute)).

Variables and tags that earlier versions wrote under the shared `rollout-controller` manager move to the Rollout's own manager at its next deploy; you do nothing for those. The same rule holds for HelmRelease values the Rollout writes, with reason `HelmReleaseFieldConflict`.

## Give every Rollout a release source

A Rollout without `spec.releaseSourceRef` deploys nothing new and reports [No release source](/docs/operate/troubleshooting/#no-release-source). Write an [OCIReleaseSource](/docs/releases/publish/) for each app. To keep the Flux `ImagePolicy` you already run, point the OCIReleaseSource at it:

```yaml {filename="ocireleasesource.yaml"}
apiVersion: kuberik.com/v1alpha1
kind: OCIReleaseSource
metadata:
  name: hello-world
  namespace: hello-world
spec:
  imagePolicyRef:
    name: hello-world  # an existing Flux ImagePolicy
```

The kind exists once the chart is upgraded, so apply it and set `releaseSourceRef` right after the upgrade, in the next section. Keep the `ImagePolicy` and its `ImageRepository` while an OCIReleaseSource reads them. For releases that are not images, such as EKS minors, use an [HTTPReleaseSource](/docs/releases/http-feeds/).

## Check your Environment names

The environment-controller now orders environments by tier, from `spec.environment`, and no longer reads `spec.relationship`. The name must be one of `dev`, `development`, `test`, `qa`, `staging`, `stage`, `preprod`, `prod` or `production`. The CRD rejects any other name, so rename such Environments in Git before you upgrade: after the upgrade, applying one fails validation, and an Environment stored earlier under another name keeps running with its gate closed, `WaveReady=False`, reason `UnknownTier`. Two names of one tier used as a chain, such as `staging` before `preprod`, stop every Environment that sees both with `InvalidTopology`. Rename those Environments to one tier name and split the stages with [sites and waves](/docs/concepts/environments/#sites-and-waves). Renaming starts that environment's deploy history fresh, so do it while nothing is rolling out.

`spec.relationship` is accepted and ignored, with `Deprecated=True`, reason `RelationshipIgnored`; remove it from Git when convenient. Upgrade every cluster that reports to the same GitHub repository, and leave `spec.site` unset on existing Environments until each has reconciled once after the upgrade, so their history carries over as site `default`.

## Upgrade the chart

```bash {filename="Terminal"}
helm repo update kuberik
helm upgrade kuberik kuberik/kuberik --version 0.10.0-rc.16 --namespace kuberik-system -f values.yaml
kubectl apply -f ocireleasesource.yaml
kubectl patch rollout hello-world -n hello-world --type merge \
  -p '{"spec":{"releaseSourceRef":{"kind":"OCIReleaseSource","name":"hello-world"}}}'
```

Chart 0.10.0 is a release candidate for now: `--version 0.10.0-rc.16` installs it. Without `--version`, Helm stays on the newest stable chart, 0.7.0.

The upgrade installs the new CRDs, the release-controller, the `helmreleases` permission, the `kuberik-rollout-approver` ClusterRole and, from Kubernetes 1.30, the approval admission policies, and moves every controller to the release that ships with chart 0.10.0. That includes the openkruise-controller release that ships with the chart, which clears stale conditions when a RolloutTest goes back to waiting for its step; if you install the openkruise-controller on its own, upgrade it at the same time.

Coming from chart 0.6.1 or earlier, hand the CRDs to the release once first, as in [Install with Helm](/docs/installation/helm/#upgrade), or Helm stops with `invalid ownership metadata`. After a [production install](/docs/installation/helm/#use-the-production-values), pull the chart again and upgrade with the namespace and values file that page gives.

Deploys made before the upgrade carry no `deployKind`, so their failure never [rolls back automatically](/docs/releases/rollback/). The first deploy after the upgrade does.

## Rename ReleaseSource to OCIReleaseSource

Move every `ReleaseSource` from an early 0.10 release candidate to an `OCIReleaseSource`, without a pause in releases. Chart 0.10.0 still serves and reconciles `ReleaseSource`, with a `Deprecated` condition, and a Rollout whose `releaseSourceRef.kind` is `OCIReleaseSource` (the default) reads a `ReleaseSource` of the same name until an `OCIReleaseSource` is ready. The next release stops reconciling `ReleaseSource` and its CRD leaves the chart: a Rollout still pointing at one then reports `ReleaseSourceNotFound`. `kuberik check` warns about every `ReleaseSource` left on a cluster.

### Upgrade the chart before you rename

Rename in Git only after `helm upgrade` has installed the new CRDs and controllers. An older rollout-controller cannot read an `OCIReleaseSource`, so a rename that lands first leaves Rollouts without releases. With Flux, make the Kustomization that applies your apps depend on the one that installs Kuberik:

```yaml {filename="clusters/production/apps.yaml"}
apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: apps
  namespace: flux-system
spec:
  dependsOn:
    - name: kuberik  # the Kustomization that installs the chart
  interval: 10m
  path: ./apps
  prune: true
  sourceRef:
    kind: GitRepository
    name: flux-system
```

### Rewrite the source

Change the kind and move the fields out of `spec.oci` to the top of `spec`. Before:

```yaml {filename="apps/hello-world/releasesource.yaml"}
apiVersion: kuberik.com/v1alpha1
kind: ReleaseSource
metadata:
  name: hello-world
  namespace: hello-world
spec:
  oci:
    image: ghcr.io/acme/hello-world
    secretRef:
      name: ghcr-pull
    filterTags:
      pattern: '^main-[a-f0-9]+-(?P<ts>[0-9]+)$'
      extract: '$ts'
    policy:
      numerical:
        order: asc
  retention:
    days: 7
    minCount: 30
---
apiVersion: kuberik.com/v1alpha1
kind: Rollout
metadata:
  name: hello-world
  namespace: hello-world
spec:
  releaseSourceRef:
    name: hello-world
  bakeTime: 5m
```

After:

```yaml {filename="apps/hello-world/ocireleasesource.yaml"}
apiVersion: kuberik.com/v1alpha1
kind: OCIReleaseSource
metadata:
  name: hello-world
  namespace: hello-world
spec:
  image: ghcr.io/acme/hello-world
  secretRef:
    name: ghcr-pull
  filterTags:
    pattern: '^main-[a-f0-9]+-(?P<ts>[0-9]+)$'
    extract: '$ts'
  policy:
    numerical:
      order: asc
  retention:
    days: 7
    minCount: 30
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
  bakeTime: 5m
```

`interval`, `suspend` and `retention` stay where they were; `imagePolicyRef` moves up like `image`. A Rollout that names its source without a `kind` keeps working, because `kind` defaults to `OCIReleaseSource`. Names are limited to 63 characters: the name is a label value on every slice.

### Rename in two commits

The two-step rename causes no pause and keeps each release's `firstSeen`, which cooldown ages count from. The new source is a new object: it lists the registry again and builds its own catalogue, in slices named `hello-world-o00000` next to the old `hello-world-00000`.

1. Commit the `OCIReleaseSource` next to the `ReleaseSource`, with the same name.
2. Wait until it is Ready and reports `backfillComplete: true`. In a rehearsal with 30 tags this took about 30 seconds. The Rollout switches to it by itself.
3. Commit the removal of the `ReleaseSource`. Its slices are garbage collected a few seconds later. The Rollout stays Ready throughout.

### Rename in one commit

Replacing the object in one commit also works. Flux creates the `OCIReleaseSource` and prunes the `ReleaseSource` in the same apply. Until the new source reports `backfillComplete`, the Rollout holds with `ReleaseSourceReady=False`, reason `ReleaseSourceNotReady`: it picks no new release for that time, about 20 to 30 seconds in a rehearsal with 30 tags (22 seconds measured). Nothing already deployed is redeployed. `firstSeen` times carried over in the rehearsal too, but only the two-step rename guarantees it; when Flux's prune and garbage collection win the race, cooldown ages start again.

### Check the progress

```bash {filename="Terminal"}
kubectl get ocireleasesource -A \
  -o custom-columns=NAMESPACE:.metadata.namespace,NAME:.metadata.name,READY:.status.conditions[?(@.type==\"Ready\")].status,BACKFILL:.status.backfillComplete,COUNT:.status.count
kubectl get rollouts -A \
  -o custom-columns=NAMESPACE:.metadata.namespace,NAME:.metadata.name,KIND:.status.releaseSource.kind,MESSAGE:.status.conditions[?(@.type==\"ReleaseSourceReady\")].message
```

The rename is done when every source shows `BACKFILL` `true` and every Rollout shows `KIND` `OCIReleaseSource` (or `HTTPReleaseSource`). A Rollout that still shows `ReleaseSource` has the message "using deprecated ReleaseSource hello-world; rename it to OCIReleaseSource". `kubectl get releasesource -A` lists what is left.

### Update metrics selectors

The `kind` label of `release_controller_releases`, `release_controller_slices`, `release_controller_resolve_errors_total` and `release_controller_sync_duration_seconds` used to be `oci`. It now holds the Kubernetes kind: `OCIReleaseSource`, `HTTPReleaseSource` or `ReleaseSource`. Change dashboards and alerts that select `kind="oci"` to `kind=~"OCIReleaseSource|ReleaseSource"` while both kinds run.

## Move hand-made approval gates

Approval gates you wrote by hand as RolloutGates keep working. To move them under an [ApprovalPolicy](/docs/gates/approvals/), turn the versions each gate allows into RolloutApprovals with the rollout-controller's `hack/migrate-approval-gates.sh`. It needs `kubectl`, `jq` and `sha256sum`, and without flags it only prints what it would create:

```bash {filename="Terminal"}
git clone https://github.com/kuberik/rollout-controller
cd rollout-controller
hack/migrate-approval-gates.sh                         # dry run
hack/migrate-approval-gates.sh --apply                 # create the RolloutApprovals
hack/migrate-approval-gates.sh --emit-manifests ./approvals  # or write YAML for Git
```

Read the dry run first: a kill-switch gate can look like an approval gate. Then add an `ApprovalPolicy` that selects the Rollout, check that its `approval-gate-<suffix>` gate lists the same versions, and delete the old gate.

## Check the result

```bash {filename="Terminal"}
helm list -n kuberik-system
kubectl get rollouts -A -o jsonpath='{range .items[*]}{.metadata.namespace}/{.metadata.name} {.status.releaseSource.kind}/{.spec.releaseSourceRef.name} {.status.conditions[?(@.type=="Ready")].reason}{"\n"}{end}'
```

Every Rollout names a source of kind `OCIReleaseSource` or `HTTPReleaseSource`, and none reads `KustomizationFieldConflict`, `OCIRepositoryFieldConflict`, `HelmReleaseFieldConflict`, `HelmReleaseRemediationConflict` or `ReleaseSourceRequired`.

## Troubleshoot

| Symptom | Cause | Fix |
|---|---|---|
| `Ready=False`: `KustomizationFieldConflict` or `OCIRepositoryFieldConflict` | Git still sets the variable or the tag the Rollout writes | [Remove the Rollout's version fields from Git](#remove-the-rollouts-version-fields-from-git) |
| The conflict names `rollout-controller/<namespace>/<rollout>` | The annotation moved to another Rollout and the first still owns the field | [The conflict names another Rollout](/docs/integrations/fluxcd/#the-conflict-names-another-rollout) |
| `ReleasesUpdated=False`: `ReleaseSourceRequired` | The Rollout has no `releaseSourceRef` | [Give every Rollout a release source](#give-every-rollout-a-release-source) |
| `ReleaseSourceReady` says "using deprecated ReleaseSource" | The Rollout still reads a `ReleaseSource` | [Rename ReleaseSource to OCIReleaseSource](#rename-releasesource-to-ocireleasesource) |
| `ReleaseSourceReady=False`: `ReleaseSourceNotReady` right after a rename | The new `OCIReleaseSource` is still listing the registry | Wait for `backfillComplete: true`; the Rollout picks it up by itself |
| `WaveReady=False`: `UnknownTier` or `InvalidTopology` | The Environment name is not a tier, or two names of one tier form a chain | [Check your Environment names](#check-your-environment-names) |
| `helm upgrade` fails with `invalid ownership metadata` | The CRDs were installed outside this release | Adopt them as in [Install with Helm](/docs/installation/helm/#upgrade) |

## Next steps

{{< next "/docs/releases/rollback/" "/docs/integrations/fluxcd/" "/docs/gates/approvals/" >}}
