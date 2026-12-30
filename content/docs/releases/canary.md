---
title: "Roll Out with a Canary"
description: "Shift traffic to a new version in steps, with a health check that bakes and a test Job holding each step."
type_: guide
weight: 30
aliases: ["/docs/guides/canary-rollouts/"]
---

Move traffic to a new version in steps, and let each step continue only after its pods have stayed healthy for a bake time and its tests have passed. Use it for user-facing services where problems show only under real traffic.

{{< fig id="canary-steps" caption="A step stays paused until its tests passed and its step check baked; a step with neither waits for a person." >}}

Works with: [OpenKruise Rollout](https://openkruise.io/rollouts/user-manuals/basic-usage) and the Kuberik openkruise-controller. Install it with the Helm chart's `integrations.openkruise.enabled`, or on its own:

```bash {filename="Terminal"}
kubectl apply --server-side -f https://github.com/kuberik/openkruise-controller/releases/latest/download/install.yaml
```

Install OpenKruise Rollout itself from the [OpenKruise installation guide](https://openkruise.io/rollouts/installation).

## Define the canary steps

An OpenKruise `Rollout` splits a Deployment into steps; each step sets the canary's replicas and share of traffic, then pauses:

```yaml {filename="kruise-rollout.yaml"}
apiVersion: rollouts.kruise.io/v1beta1
kind: Rollout
metadata:
  name: hello-world
  namespace: hello-world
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
          pause: {}  # held until continued
        - replicas: 5
          traffic: 50%
          pause:
            duration: 300  # seconds
      trafficRoutings:
        - service: hello-world
          gateway:
            httpRouteName: hello-world
```

Flux applies this Rollout from a Kustomization that a Kuberik [`Rollout`](/docs/concepts/rollouts/) drives. A paused step then continues only when you configured something for it and all of it is satisfied: every [`RolloutTest`](/docs/reference/api/#rollouttest) of the step has passed, and every `RolloutStepCheck` of the step has baked. A step with neither stays paused until a person continues it or its `pause.duration` runs out, as step 2 does here. A failed bake on the Kuberik Rollout stops the canary at its current step. See the [OpenKruise canary strategy](https://openkruise.io/rollouts/user-manuals/strategy-canary-update) for every step option.

## Bake a canary step

A `RolloutStepCheck` is a health check on the pods one step brought in. The step continues once the check has [baked](/docs/gates/bake/):

```yaml {filename="step-check.yaml"}
apiVersion: rollout.kuberik.com/v1alpha1
kind: RolloutStepCheck
metadata:
  name: hello-world-step-1
  namespace: hello-world
  labels:
    app: hello-world  # the Kuberik Rollout selects this
spec:
  rolloutName: hello-world  # the OpenKruise Rollout
  stepIndex: 1
  bake:
    time: 5m      # pods ready this long
    timeout: 15m  # deadline for the step
```

`stepIndex` is 1-based and counts the `steps` in order.

| During step 1 | What happens |
|---|---|
| The canary pods are ready | The bake time counts from the moment they are ready, not from the start of the step |
| A canary pod is replaced, or its container restarts | The bake time starts again when the pod is ready |
| A canary pod crash-loops | The check is `Unhealthy`: the step stops and the Kuberik deploy fails, and rolls back with [automatic rollback](/docs/releases/rollback/) on |
| The pods have not baked at `timeout`, counted from the moment the step's pods first appear | The step stops and the Kuberik deploy fails |

Give the check the labels the Kuberik Rollout's `healthCheckSelector` matches, so its failure fails the deploy. Outside a canary, on a first deploy, on a rollback and once the canary has finished, the check selects no pods and the Rollout [skips it](/docs/gates/bake/#leave-a-check-that-selects-nothing).

## Choose what holds each step

| Goal | Configure |
|---|---|
| Bake the canary before it takes more traffic | A `RolloutStepCheck` with `bake` on that step |
| Run tests at a step with no bake | A `RolloutTest` on the step and no step check |
| Test and bake one step | Both: the step continues when the tests passed and the check baked |
| Continue a step after a fixed time | Only `pause.duration` on the step, in seconds |
| Continue a step by hand | Nothing: continue it in the dashboard, or with `kubectl-kruise rollout approve rollout/hello-world -n hello-world` |
| Bake the whole rollout | `bake` on the [Kustomization check](/docs/gates/health-checks/#add-a-kustomization-check). It is `Pending` while the canary runs, so its bake time starts when the canary has finished, and its timeout must cover the canary too |

A step that waits for a person is still covered by the timeouts of the checks the Rollout reads: the Kustomization check stays `Pending` while the canary is paused and fails the Rollout at its `timeout`, even though nothing is wrong. Give that check a `timeout` long enough to cover the wait, or bound the wait with `pause.duration`.

## Run tests at a step

A `RolloutTest` runs a Job when the canary reaches a step. The step continues only if the Job succeeds; if it fails, the step stays paused until you retry or skip the test.

```yaml {filename="smoke-test.yaml"}
apiVersion: rollout.kuberik.com/v1alpha1
kind: RolloutTest
metadata:
  name: smoke-test
  namespace: hello-world
spec:
  rolloutName: hello-world  # the OpenKruise Rollout
  stepIndex: 1
  jobTemplate:
    backoffLimit: 0
    template:
      spec:
        restartPolicy: Never
        containers:
          - name: test
            image: curlimages/curl
            command: ["curl", "--fail", "http://hello-world-canary"]
```

`jobTemplate` is a Kubernetes Job spec. A test is a single verdict when the canary reaches the step; a step check watches the pods for as long as the step runs.

{{< callout type="info" >}}
OpenKruise completes a last step with `replicas: 100%` without pausing, so a test or step check on it holds nothing. Any other last step pauses like the rest.
{{< /callout >}}

## Retry or skip a failed test

A failed test stops the step and sets `Stalled=True` with reason `RolloutTestFailed` on the OpenKruise Rollout, but that alone does not fail the Kuberik deploy, and a retry does nothing until the deploy has failed. Retry and skip therefore need two things: the Kuberik Rollout drives the Flux Kustomization that applies the OpenKruise Rollout, and it selects a [Kustomization check](/docs/gates/health-checks/#add-a-kustomization-check) for that Kustomization. With `wait: false`, that check reads the stalled OpenKruise Rollout as failed, so the deploy fails.

Retry the failed deploy from the dashboard's **Retry** button, or with the `rollout.kuberik.com/retry` annotation on the Kuberik Rollout, and the failed tests at the current step run again. The first failure is not counted against the retry; a test that fails again fails the retry, and the step's bake time counts again from the retry. To let the step continue without them, also set `rollouttest.kuberik.com/retry-mode: skip`; the failed tests are marked `Skipped` and count as passed.

```bash {filename="Terminal"}
kubectl -n hello-world annotate rollouts.kuberik.com hello-world \
  rollouttest.kuberik.com/retry-mode=skip rollout.kuberik.com/retry=true --overwrite
```

## Check the result

Each test reports its phase: `WaitingForStep`, `Pending`, `Running`, `Succeeded`, `Failed`, `Cancelled` or `Skipped`.

```bash {filename="Terminal"}
kubectl -n hello-world get rollouttests -o custom-columns=NAME:.metadata.name,STEP:.spec.stepIndex,PHASE:.status.phase
```

Each step check has a `HealthCheck` of the same name with its status:

```bash {filename="Terminal"}
kubectl -n hello-world get rolloutstepchecks
kubectl -n hello-world get healthcheck hello-world-step-1 -o jsonpath='{.status.status} since {.status.healthySince}: {.status.message}{"\n"}'
```

```text {filename="Output"}
NAME                 ROLLOUT       STEP   READY
hello-world-step-1   hello-world   1      True
Healthy since 2026-12-29T09:53:12Z: 1 resource(s) healthy
```

In the dashboard, each canary step is a stage of the deploy:

![The deployment pipeline of a rollout with two canary stages: Started, Stage 1, Stage 2, then Check, where the health checks are healthy and the check timer is done](/images/docs/releases/canary-pipeline.png)

## Troubleshoot

| Symptom | Cause | Fix |
|---|---|---|
| The canary stops at a step and the OpenKruise Rollout shows `Stalled` with reason `BakeCheckFailed` | A step check reported an error or missed its timeout | Read the generated `HealthCheck`'s `status.message`, fix the canary pods, then retry the failed deploy on the Kuberik Rollout |
| `Stalled` with reason `StepCheckUnavailable` | A `RolloutStepCheck` of this Rollout names a step that does not exist: its `Ready` condition is `False` with reason `StepOutOfRange` | Fix `stepIndex`, or delete the check |
| A `RolloutStepCheck` has `Ready=False` with reason `RolloutNotFound` | `rolloutName` is not an OpenKruise Rollout in the namespace | Set `rolloutName` to the OpenKruise Rollout's name |
| A test never leaves `WaitingForStep` | Its `stepIndex` is a last step with `replicas: 100%`, which never pauses | Move the test to an earlier step |
| A step stays paused and the OpenKruise Rollout is not `Stalled` | The step has no `RolloutTest`, no `RolloutStepCheck` and no `pause.duration` | Add one of them, or continue the step by hand |
| The Rollout failed with a check that did not finish its bake in time while a step was waiting for a person | The Kustomization check is `Pending` until the canary finishes, and its `timeout` passed during the wait | Give the check a `timeout` that covers the wait, or set `pause.duration` on the step |
| A test failed (`Stalled`, reason `RolloutTestFailed`), and **Retry** or `rollout.kuberik.com/retry` does nothing | The Kuberik deploy has not failed: no Kustomization check sees the stalled OpenKruise Rollout | Select a Kustomization check for the Kustomization that applies the OpenKruise Rollout |

## Next steps

{{< next "/docs/gates/bake/" "/docs/gates/health-checks/" "/docs/integrations/fluxcd/" >}}
