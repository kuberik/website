---
title: "Move Bake Time to Health Checks"
linkTitle: "Move Bake to Checks"
description: "Replace the Rollout's bakeTime and deployTimeout and the canary step annotations with a bake on each health check."
type_: guide
weight: 16
---

Move the bake time from the Rollout and the canary step annotations to the health checks, so every check has its own bake time and deadline. The Rollout's `bakeTime` and `deployTimeout` are deprecated but keep working, so move one Rollout at a time.

## Check what changes

| Earlier | Now |
|---|---|
| `spec.bakeTime` on the Rollout: one clock for all checks, which starts when every check is healthy | `bake.time` on each check. Each check counts from the moment it is healthy |
| `spec.deployTimeout` on the Rollout: the limit for the bake to start | `bake.timeout` on each check: the deadline for the whole bake |
| A `HealthCheck` of class `kustomization` with the `healthcheck.kuberik.com/kustomization` annotation | A `ResourceHealthCheck` with `target.appliedBy` |
| `rollout.kuberik.io/step-<N>-bake-time` and `step-<N>-ready-timeout` on the OpenKruise Rollout | A `RolloutStepCheck` with `bake.time` and `bake.timeout` |
| A `prometheus-alert` `HealthCheck` with annotations | Optional: a `PrometheusAlertCheck` and a `PrometheusProvider` |

`healthCheckSelector` stays on the Rollout. Some rules change as soon as you upgrade, before you edit anything:

| Rule | After the upgrade |
|---|---|
| A check that is `Pending` during the bake | No longer pauses the bake. A check whose resources are seen not ready starts its own bake time again |
| `bakeTime` and `deployTimeout` on the Rollout | Deprecated. They keep working as the default for every selected check without `spec.bake`: `bakeTime` is its bake time, `bakeTime` plus `deployTimeout` its timeout |
| A retry while a check is still failing | No longer fails at once. It fails at the check's timeout, or after 10 minutes without one |
| A `prometheus-alert` check that cannot reach Prometheus | Reports `Pending`, not `Unhealthy` |

## Upgrade the controllers

Upgrade before you change a manifest: the earlier CRDs refuse `spec.bake` and the new kinds. Your manifests keep working unchanged after the upgrade.

- Apply the CRDs of every controller first.
- Then upgrade the controllers. Upgrade prometheus-controller, datadog-controller and openkruise-controller before rollout-controller or together with it, never rollout-controller alone.

With the [Helm chart](/docs/installation/helm/#upgrade), one `helm upgrade` installs the CRDs and upgrades every controller together. With kubectl, each install manifest carries its controller's CRDs, so apply the manifests of all the controllers you run in one command:

```bash {filename="Terminal"}
kubectl apply --server-side \
  -f https://github.com/kuberik/rollout-controller/releases/latest/download/install.yaml \
  -f https://github.com/kuberik/openkruise-controller/releases/latest/download/install.yaml \
  -f https://github.com/kuberik/prometheus-controller/releases/latest/download/install.yaml \
  -f https://github.com/kuberik/datadog-controller/releases/latest/download/install.yaml
```

Rollouts in flight finish on their own:

| In flight during the upgrade | What happens |
|---|---|
| A deploy that is baking | Its bake starts over once, so it ends later by up to the time it had already baked |
| A canary paused at a step | Continues as before, with its step annotations |

| Wrong order | Symptom | Fix |
|---|---|---|
| rollout-controller upgraded, the other controllers not yet | The checks of the controllers not upgraded keep going back to `Pending`, and no deploy finishes its bake | Upgrade the other controllers |
| Controllers upgraded before the CRDs | rollout-controller is in `CrashLoopBackOff` with `required CRDs are not installed: ResourceHealthCheck.kuberik.com/v1alpha1`, and a canary waits at its step | Apply the CRDs; the controllers recover by themselves |

## Move the Kustomization check

Earlier, the Rollout held the bake time and a `HealthCheck` followed the Kustomization:

```yaml {filename="before.yaml"}
apiVersion: kuberik.com/v1alpha1
kind: Rollout
metadata:
  name: hello-world
  namespace: hello-world
spec:
  releaseSourceRef:
    kind: OCIReleaseSource
    name: hello-world
  bakeTime: 10m
  deployTimeout: 15m
  healthCheckSelector:
    selector:
      matchLabels:
        app: hello-world
---
apiVersion: kuberik.com/v1alpha1
kind: HealthCheck
metadata:
  name: hello-world
  namespace: hello-world
  labels:
    app: hello-world
  annotations:
    healthcheck.kuberik.com/kustomization: "hello-world"
spec:
  class: kustomization
```

Now the check holds the bake. The earlier pair allowed 15 minutes for the bake to start and 10 minutes of bake, so the timeout is 25 minutes:

```yaml {filename="after.yaml"}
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
---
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
    time: 10m
    timeout: 25m  # deadline from the start
```

Delete the `HealthCheck` you wrote before you apply the new check, because the new check creates a `HealthCheck` of its own name:

```bash {filename="Terminal"}
kubectl -n hello-world delete healthcheck hello-world
kubectl apply -f after.yaml
```

If the earlier `HealthCheck` is still there, the new check does not take it over. It reports `Ready=False` with `HealthCheck hello-world exists and is not controlled by this ResourceHealthCheck`, and the earlier settings keep applying until you delete the earlier `HealthCheck`. The same holds for a `PrometheusAlertCheck` or `DatadogIncidentCheck` that replaces a `HealthCheck` of its name.

## Move the canary step timers

Earlier, annotations on the OpenKruise Rollout timed a step:

```yaml {filename="before-kruise-rollout.yaml"}
apiVersion: rollouts.kruise.io/v1beta1
kind: Rollout
metadata:
  name: hello-world
  namespace: hello-world
  annotations:
    rollout.kuberik.io/step-1-bake-time: "5m"
    rollout.kuberik.io/step-1-ready-timeout: "10m"
spec:
  workloadRef:
    apiVersion: apps/v1
    kind: Deployment
    name: hello-world
  strategy:
    canary:
      steps:
        - replicas: 1
          traffic: 10%
        - replicas: 5
          traffic: 50%
```

Now a `RolloutStepCheck` bakes the step. Remove both annotations in the same change: a step that still carries either one keeps its timers, and waits for its step check as well.

```yaml {filename="after-step-check.yaml"}
apiVersion: rollout.kuberik.com/v1alpha1
kind: RolloutStepCheck
metadata:
  name: hello-world-step-1
  namespace: hello-world
  labels:
    app: hello-world
spec:
  rolloutName: hello-world
  stepIndex: 1
  bake:
    time: 5m
    timeout: 15m  # deadline for the step
```

The step timer released the step 5 minutes after it was ready, whatever the pods did afterwards. The step check counts 5 minutes of ready canary pods, and stops the step when one crash-loops. [Roll Out with a Canary](/docs/releases/canary/#bake-a-canary-step) has the rules.

## Move alert checks

A `HealthCheck` of class `prometheus-alert`, `datadog` or `datadog-incidents` keeps working. Add `spec.bake` to it, or replace it with a [`PrometheusAlertCheck`](/docs/integrations/prometheus/#bake-an-alert-check) or a [`DatadogIncidentCheck`](/docs/integrations/datadog/#bake-a-datadog-check).

## Check the result

Every check the Rollout selects shows its bake:

```bash {filename="Terminal"}
kubectl -n hello-world get healthchecks -o custom-columns=NAME:.metadata.name,CLASS:.spec.class,BAKE:.spec.bake.time,TIMEOUT:.spec.bake.timeout,STATUS:.status.status
```

```text {filename="Output"}
NAME                  CLASS           BAKE    TIMEOUT   STATUS
hello-world           kustomization   10m0s   25m0s     Healthy
hello-world-step-1    kstatus         5m0s    15m0s     Pending
```

## Next steps

{{< next "/docs/gates/bake/" "/docs/gates/health-checks/" "/docs/releases/canary/" >}}
