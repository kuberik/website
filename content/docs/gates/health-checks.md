---
title: "Verify with Health Checks"
description: "Fail a deploy when the app is unhealthy after it, and hold new deploys while a check is unhealthy."
type_: guide
weight: 10
aliases: ["/docs/guides/health-checks/"]
---

A [Rollout](/docs/concepts/rollouts/) with health checks marks a deploy succeeded once every check it selects has baked, and fails it when a check reports an error or misses its timeout. With [automatic rollback](/docs/releases/rollback/) on, a failed deploy rolls back.

Works with: Flux Kustomizations and HelmReleases and any resource with a status (built into rollout-controller), [canary steps](/docs/releases/canary/) (openkruise-controller), [Datadog](/docs/integrations/datadog/) monitors and incidents (datadog-controller), and [Prometheus](/docs/integrations/prometheus/) alerts (prometheus-controller).

## Add a Kustomization check

A `ResourceHealthCheck` with `target.appliedBy` follows a Flux Kustomization and everything it applies. It reports `Healthy`, `Unhealthy` or `Pending`:

```yaml {filename="healthcheck.yaml"}
apiVersion: kuberik.com/v1alpha1
kind: ResourceHealthCheck
metadata:
  name: hello-world
  namespace: hello-world
  labels:
    app: hello-world  # the Rollout selects this
spec:
  target:
    appliedBy:
      kind: Kustomization
      name: hello-world
  bake:
    time: 10m     # healthy this long
    timeout: 30m  # deadline from the start
```

`appliedBy.kind` is `Kustomization` or `HelmRelease`, and `appliedBy.namespace` names one in another namespace. [Set a Bake Time](/docs/gates/bake/) explains `bake`.

The controller keeps a [`HealthCheck`](/docs/reference/api/#healthcheck) of the same name with the status, and copies the labels and annotations of the `ResourceHealthCheck` to it. Label the `ResourceHealthCheck`; a label put on the generated `HealthCheck` is removed.

Keep the check next to the Rollout, in the manifests that define the pipeline, not in the manifests the Kustomization applies. A check must not change with the release it judges, so it takes no `${VAR}` substitution either.

## Select health checks from the Rollout

Set `healthCheckSelector` on the `Rollout`:

```yaml {filename="rollout.yaml"}
apiVersion: kuberik.com/v1alpha1
kind: Rollout
metadata:
  name: hello-world
  namespace: hello-world
spec:
  releaseSourceRef:
    kind: OCIReleaseSource
    name: hello-world
  autoRollback: {}
  healthCheckSelector:
    selector:
      matchLabels:
        app: hello-world
```

Each deploy, and each retry, then goes through these rules:

| Moment | What happens |
|---|---|
| Deploy starts | The deploy's `bakeStatus` is `Deploying`. Only what a check reports after this moment counts |
| A check is healthy | Its bake starts, and `bakeStatus` is `InProgress` |
| Any check reports an error after the deploy started | The deploy fails (`bakeStatus` `Failed`, `Ready` reason `BakeTimeFailed`) |
| A check has not baked at its timeout | The deploy fails |
| Every check has baked | The deploy succeeds |

A check that cannot run, such as a query error, missing credentials or a Kustomization that does not exist, reports `Pending` with the error as its message: it does not fail the deploy by itself, and its timeout still applies. A check that selects nothing [is skipped](/docs/gates/bake/#leave-a-check-that-selects-nothing). A Rollout without `healthCheckSelector`, or with a `namespaceSelector` and no `selector`, selects no checks: the deploy succeeds at once, or after `spec.bakeTime` if it is set.

`spec.bakeTime` and `spec.deployTimeout` on the Rollout are deprecated: set [`bake` on the check](/docs/gates/bake/). They keep working as the default for a check without `spec.bake`, which takes `bakeTime` as its bake time and `bakeTime` plus `deployTimeout` as its timeout.

## Hold deploys on an unhealthy check

While a check is unhealthy, new automatic deploys wait. You do not configure this: while any selected HealthCheck is `Unhealthy`, the Rollout reports `DeploymentBlocked=True` with reason `UnhealthyHealthChecks`; `Pending` does not block. The very first deploy and manual deploys (a pin in `spec.wantedVersion` or `rollout.kuberik.com/force-deploy`) are not held.

After a deploy fails, the Rollout starts no new automatic deploy until you retry it, set `rollout.kuberik.com/unblock-failed: "true"`, or deploy a version by hand ([Operate with kubectl](/docs/operate/manual-actions/)).

A manual deploy made while a check is `Unhealthy`, and any deploy that follows one that did not succeed, sets `BakeFailureDisabled=True` (reasons `DeployedWithUnhealthyHealthChecks` and `PreviousBakeFailed`). For that deploy, health-check errors and timeouts do not fail it, so a fix can land during an incident.

```bash {filename="Terminal"}
kubectl -n hello-world get rollout hello-world -o jsonpath='{range .status.conditions[*]}{.type}={.status} ({.reason}){"\n"}{end}'
```

## Choose how a Kustomization is checked

With `spec.wait: false` (the default) on the Kustomization, the check reads the Kustomization and every resource it manages with kstatus. With `spec.wait: true`, it reads only the Kustomization's `Ready` condition and assumes kustomize-controller runs with the `CancelHealthCheckOnNewRevision` feature gate (Flux 2.7 or later); without it, a failing revision holds the next one until `spec.timeout`.

```yaml {filename="kustomization.yaml"}
apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: hello-world
  namespace: hello-world
spec:
  interval: 10m
  prune: true
  wait: true  # health from Ready only
  timeout: 5m
  sourceRef:
    kind: OCIRepository
    name: hello-world
```

[Flux](/docs/integrations/fluxcd/#report-kustomization-health) lists which `Ready` reasons count as unhealthy.

## Select health checks in other namespaces

Add `namespaceSelector` next to `selector` to read HealthChecks from every namespace whose labels match, for example checks a platform team keeps in a shared namespace. It replaces the Rollout's own namespace, so label that namespace too if its checks should still count.

```yaml {filename="rollout-cross-namespace.yaml"}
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
    namespaceSelector:
      matchLabels:
        kuberik.com/health-checks: "true"
```

Several Rollouts can select the same check. Each one judges it for its own deploy, and a deploy or retry of one Rollout does not disturb the bake of another.

## Check the result

List the checks and the latest deploy's bake state:

```bash {filename="Terminal"}
kubectl -n hello-world get healthchecks -o custom-columns=NAME:.metadata.name,STATUS:.status.status,MESSAGE:.status.message
kubectl -n hello-world get rollout hello-world -o jsonpath='{.status.history[0].bakeStatus}: {.status.history[0].bakeStatusMessage}{"\n"}'
```

```text {filename="Output"}
NAME          STATUS    MESSAGE
hello-world   Healthy   Kustomization and all managed resources are healthy
InProgress: Bake started, monitoring for errors.
```

A failed deploy lists the checks that failed it in `status.history[0].failedHealthChecks`, with what each check observed and, for Kustomization checks, every failed object and its kind. [Set a Bake Time](/docs/gates/bake/#check-the-result) lists the failure messages.

The rollout page's Health checks card lists every check the Rollout selects and its state:

![The Health checks card: 3/3 healthy, the Flux Deployment check and two alerts, High Error Rate Alert and App Down Alert, all passing](/images/docs/gates/health-checks.png)

## Troubleshoot

| Symptom | Cause | Fix |
|---|---|---|
| The deploy stays `Deploying` | A selected check stays `Pending` or `Unhealthy` | Read its `status.message`; set `bake.timeout` on the check so the deploy fails instead of waiting |
| New releases are not deployed | `DeploymentBlocked=True`, reason `UnhealthyHealthChecks` | Fix the failing check, or deploy a version by hand |
| New releases are not deployed, and no check is `Unhealthy` | The last deploy failed (`bakeStatus` `Failed`) | Retry it, set `rollout.kuberik.com/unblock-failed: "true"`, or pin a version |
| The Rollout does not select a check | The label is on the generated `HealthCheck`, where the controller removes it | Put the label on the `ResourceHealthCheck` |
| A check never changes | No controller handles it | Install datadog-controller for Datadog checks, prometheus-controller for Prometheus checks and openkruise-controller for canary step checks |

## Next steps

{{< next "/docs/gates/bake/" "/docs/integrations/fluxcd/" "/docs/releases/canary/" >}}
