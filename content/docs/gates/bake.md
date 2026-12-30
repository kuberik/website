---
title: "Set a Bake Time"
description: "Give each health check a bake time and a deadline, so a deploy succeeds only after every check has stayed healthy long enough."
type_: guide
weight: 15
---

Give a health check a bake time, and a deploy succeeds only after that check has stayed healthy that long. A check that reports an error, or has not baked by its timeout, fails the deploy.

{{< fig id="health-bake" caption="The bake time counts from the moment the check is healthy; the timeout is the deadline for the whole bake, counted from the start." >}}

Works with: every [health check](/docs/gates/health-checks/) a Rollout selects, including [canary step checks](/docs/releases/canary/), [Prometheus](/docs/integrations/prometheus/) alerts and [Datadog](/docs/integrations/datadog/) monitors and incidents.

## Add a bake to a check

Set `spec.bake` on the check. This Kustomization check must be healthy for 10 minutes, and has 30 minutes from the start of the deploy to get there:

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

| Field | Meaning |
|---|---|
| `bake.time` | How long the check must have been healthy. Without it, the check has baked as soon as it is healthy |
| `bake.timeout` | The deadline for the whole bake, [counted from the start](#set-the-timeout). It must be greater than `time` |

Each kind of check takes the same `bake`:

| Check | Where the bake goes |
|---|---|
| Kustomization or HelmRelease, or any resource | `spec.bake` on the [`ResourceHealthCheck`](/docs/gates/health-checks/#add-a-kustomization-check) |
| Canary step | `spec.bake` on the [`RolloutStepCheck`](/docs/releases/canary/#bake-a-canary-step) |
| Prometheus alert | `spec.bake` on the [`PrometheusAlertCheck`](/docs/integrations/prometheus/#bake-an-alert-check) |
| Datadog incident or monitor | `spec.bake` on the [`DatadogIncidentCheck`](/docs/integrations/datadog/#bake-a-datadog-check), an annotation on the `DatadogMonitor` |
| A `HealthCheck` you write yourself | `spec.bake` on the `HealthCheck` |

`spec.bakeTime` and `spec.deployTimeout` on the Rollout are deprecated. They keep working as the default for checks without a `bake` of their own; [move them to the checks](/docs/gates/move-bake-to-checks/).

## Know when a check has baked

A deploy, and each retry of it, is one try. A check has baked for a try when all three hold:

- it has reported no error since the try started;
- it is healthy now;
- it has been healthy for the bake time.

The deploy succeeds when every check the Rollout selects has baked. Checks bake side by side, each on its own clock: a 10 minute check and a 5 minute check take 10 minutes together, not 15.

## Set the timeout

`bake.timeout` counts from the start of the try or, if the check's resources appear later, from the first time they appear, as the pods of a canary step do. The deadline never moves after that: pods that disappear and come back do not extend it. A check added during a bake counts from when the check was created.

The timeout has to cover everything that happens before the check is healthy as well as the bake itself. A Kustomization check is not healthy until a canary has finished: with a canary that takes 6 minutes and a bake time of 10 minutes, the timeout must be more than 16 minutes.

When the deadline passes and the check has not baked, the deploy fails. With [automatic rollback](/docs/releases/rollback/) on, it rolls back.

A check without a timeout waits as long as it takes, with one exception: a check that is still `Unhealthy` from a failure older than the try, such as an alert that was already firing, fails the try 10 minutes after it started.

## Know what restarts the clock

`status.healthySince` on the `HealthCheck` is the moment what the check watches became healthy. It comes from the resources themselves, such as a pod's ready time. The bake time counts from `healthySince`, or from the start of the try if that is later.

| Event | Bake clock |
|---|---|
| A new revision is applied | Restarts when the check is healthy again |
| A new or replaced pod joins a check on pods, such as a canary step | Restarts when the pod is ready |
| A container restarts, or a watched resource is seen not ready | Restarts when it is ready again |
| A pod leaves, or a Deployment scales while it stays available | Keeps running |
| The check cannot read its source for a while, such as Prometheus being down | Keeps running |
| Flux reconciles without a change, or a controller restarts | Keeps running |
| The check reports an error: an alert fires, a pod crash-loops, a test fails | The try fails |

A check that keeps restarting never bakes, and fails at its timeout.

## Leave a check that selects nothing

A check that selects resources by label and finds none, such as a canary step check outside a canary, reports `Pending` with the message `ResourceHealthCheck selects no objects`. The Rollout skips it: it does not wait for it, and it cannot fail the deploy. A check that names a resource, or follows a Kustomization, is never skipped; a missing resource keeps it `Pending`.

## Retry a failed deploy

A [retry](/docs/operate/manual-actions/#retry-a-failed-bake) starts a new try of the same build, and `status.history[0].attempt` counts them: `1` for the deploy, one more for each retry.

| At the retry | Result |
|---|---|
| The failure is over | A failure from before the retry is not counted. Each check bakes again from the start of the retry |
| A check is still failing, such as an alert that keeps firing | The retry does not fail at once. It fails at the check's timeout, or after 10 minutes without one |
| A test fails again, or a new error is reported | The retry fails |

## Check the result

```bash {filename="Terminal"}
kubectl -n hello-world get healthchecks -o custom-columns=NAME:.metadata.name,STATUS:.status.status,BAKE:.spec.bake.time,TIMEOUT:.spec.bake.timeout,HEALTHY-SINCE:.status.healthySince
kubectl -n hello-world get rollout hello-world -o jsonpath='{.status.history[0].attempt} {.status.history[0].bakeStatus}: {.status.history[0].bakeStatusMessage}{"\n"}'
```

```text {filename="Output"}
NAME                 STATUS    BAKE    TIMEOUT   HEALTHY-SINCE
hello-world          Healthy   10m0s   30m0s     2026-12-29T09:55:10Z
hello-world-errors   Healthy   5m0s    <none>    2026-12-29T09:52:31Z
1 InProgress: Bake started, monitoring for errors.
```

A failed deploy says which rule failed it in `bakeStatusMessage`, and lists each check in `status.history[0].failedHealthChecks`:

| Message | Cause |
|---|---|
| `A HealthCheck reported an error after deployment.` | A check reported an error after the try started |
| `HealthCheck hello-world/hello-world did not finish its 10m bake before the 30m timeout.` | The check had not baked at its deadline. The message adds when its clock last restarted, or what the check reported. The failure's `reason` is `BakeNotFinished` |
| `HealthCheck hello-world/hello-world-errors was not Healthy within its timeout.` | A check without a bake time was not healthy at its deadline, or was still `Unhealthy` after the 10 minutes it gets without a timeout |

## Troubleshoot

| Symptom | Cause | Fix |
|---|---|---|
| `spec.bake: Invalid value: "object": timeout must be greater than time` | The timeout is a deadline from the start, not extra time after the bake | Set `timeout` to the wait for health plus the bake time, with room to spare |
| The deploy stays `InProgress` and `healthySince` keeps moving | Something the check watches keeps restarting, and the check has no timeout | Fix the workload; add a timeout so the deploy fails instead |

## Next steps

{{< next "/docs/gates/health-checks/" "/docs/releases/canary/" "/docs/gates/move-bake-to-checks/" >}}
