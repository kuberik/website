---
title: "Wait Before New Releases"
description: "Hold a new release until it is old enough, so problems others find surface first."
type_: guide
keywords: ["cooldown", "release age", "minAge", "supply chain", "upstream"]
weight: 35
---

Hold a new release until it has existed for a while, so problems other people find surface before you take it. A `CooldownPolicy` turns a minimum age into a gate on every [Rollout](/docs/concepts/rollouts/) it selects. It suits releases you do not build yourself: charts, operators, add-ons.

## Hold new releases for a week

A policy selects Rollouts by label and sets `minAge`, a Go duration (`168h` is 7 days; `7d` is not accepted).

```yaml {filename="upstream-week.yaml"}
apiVersion: kuberik.com/v1alpha1
kind: CooldownPolicy
metadata:
  name: upstream-week
  namespace: shop
  annotations:
    gate.kuberik.com/pretty-name: "Upstream cooldown"
spec:
  rolloutSelector:
    matchLabels:
      kuberik.com/group: upstream
  minAge: 168h
```

`rolloutSelector: {}` selects every Rollout in the namespace. Label the Rollout so the policy selects it.

```yaml {filename="rollout.yaml"}
apiVersion: kuberik.com/v1alpha1
kind: Rollout
metadata:
  name: pricing-api
  namespace: shop
  labels:
    kuberik.com/group: upstream  # matches rolloutSelector
spec:
  releaseSourceRef:
    name: pricing-api
```

The policy writes one [`RolloutGate`](/docs/concepts/gates/) per selected Rollout. The gate lists the releases that are old enough, and the Rollout deploys the newest of them. A young release never blocks an older one that is ready.

## Know how age is counted

| Release | Age starts at |
|---|---|
| Already published when the release source first listed it | its `created` time |
| Published later | the later of `created` and when Kuberik first saw it |

A tag pushed today with an old `created` date still waits the full `minAge`.

## Know what is never held

- A Rollout's **first deploy**. It takes the newest old-enough release if there is one, else the newest release.
- **Rollbacks**, automatic or by hand.
- **Deploys by hand**: `spec.wantedVersion`, **Change version** in the dashboard, or the `force-deploy` annotation.

## Cover many namespaces

A `ClusterCooldownPolicy` has the same spec plus an optional `namespaceSelector`. Without it, the policy covers matching Rollouts in every namespace.

```yaml {filename="infra-week.yaml"}
apiVersion: kuberik.com/v1alpha1
kind: ClusterCooldownPolicy
metadata:
  name: infra-week
spec:
  rolloutSelector:
    matchLabels:
      kuberik.com/group: infra
  namespaceSelector:
    matchLabels:
      kuberik.com/team: platform
  minAge: 168h
```

When several policies select one Rollout, each writes its own gate. A release must pass all of them, so the longest `minAge` decides.

## Skip cooldown for one release

In the dashboard, **Skip cooldown** on the gate takes one release past the cooldown. Every other gate still applies. From kubectl, set the two bypass annotations on the Rollout:

```yaml {filename="rollout.yaml"}
metadata:
  annotations:
    rollout.kuberik.com/bypass-gates: "2.4.0-45"
    rollout.kuberik.com/bypass-gates-only: cooldown-upstream-week-pricing-api-7f3a2
```

Find the gate name with `kubectl get rolloutgates -n shop -l gate.kuberik.com/rollout-name=pricing-api`. The Rollout records the skip in its history and clears both annotations.

## Check the result

```bash {filename="Terminal"}
kubectl get cooldownpolicy -n shop
```

```text {filename="Output"}
NAME            MIN AGE   AGE
upstream-week   168h      2d
```

The policy's `Ready` condition reads `GatesSynced` when every gate is written. `CatalogueUnavailable` means the release source is not ready; the gate keeps its last list until it is.

While a release waits, the gate's `gate.kuberik.com/description` annotation names it and says when it opens, for example `0.10.2 opens Dec 29 08:01 UTC (7-day cooldown)`. The dashboard shows it under **Waiting for cooldown**.

![The Waiting for cooldown banner: 2.4.0-45 opens Dec 26 12:03 UTC (7-day cooldown)](/images/docs/gates/cooldown-held.png)

## Next steps

{{< next "/docs/gates/schedules/" "/docs/gates/approvals/" "/docs/reference/annotations/" >}}
