---
title: "Track Releases from an HTTP Feed"
description: "Turn a JSON release feed, such as the Kubernetes minors of EKS, into releases a Rollout deploys one at a time."
type_: guide
weight: 15
---

Turn one JSON document into a release catalogue with an `HTTPReleaseSource`, for releases that are not container images: the Kubernetes minors of EKS, a vendor's release feed. A Rollout reads it like an [OCIReleaseSource](/docs/releases/publish/), with `spec.releaseSourceRef: {kind: HTTPReleaseSource, name: ...}`.

## Upgrade EKS one minor at a time

This source reads the EKS releases from endoflife.date. The Rollout picks the newest minor, and a [dependency](/docs/gates/dependencies/) on itself admits only the minor right after the one it runs, so every minor is deployed and baked in turn.

```yaml {filename="eks.yaml"}
apiVersion: kuberik.com/v1alpha1
kind: HTTPReleaseSource
metadata:
  name: eks
  namespace: platform
spec:
  url: https://endoflife.date/api/v1/products/amazon-eks
  interval: 6h
  releases: |
    body.result.releases
      .filter(r, r.name.matches('^1\\.[0-9]+$'))
      .map(r, {
        "tag": r.name,
        "version": r.name + ".0",
        "created": r.releaseDate,
        "url": r.?latest.link.orValue(""),
        "requires": {"upgrade-from": ">=1." + string(int(r.name.split(".")[1]) - 1) + ".0-0"},
        "metadata": {"endOfSupport": r.?eolFrom.orValue("")}
      })
  policy:
    semver:
      range: ">=1.30.0"
---
apiVersion: kuberik.com/v1alpha1
kind: Rollout
metadata:
  name: eks-prod
  namespace: platform
spec:
  releaseSourceRef:
    kind: HTTPReleaseSource
    name: eks
  bakeTime: 2h
---
apiVersion: kuberik.com/v1alpha1
kind: RolloutDependency
metadata:
  name: eks-prod-one-minor
  namespace: platform
spec:
  rolloutRef: {name: eks-prod}
  providerRef: {name: eks-prod}
  contract: upgrade-from
```

Each release says which version it can be reached from in `requires`, under the contract `upgrade-from`. The Rollout delivers the tag like any other, through the Flux object it drives, such as a [Kustomization substitute](/docs/integrations/fluxcd/#set-a-kustomization-substitute) that your cluster definition reads.

The expression sets no `rollbackBarrier`: EKS can roll a control plane back one minor within 7 days, so [automatic rollback](/docs/releases/rollback/) stays possible. For software that cannot go back, add `"rollbackBarrier": true` to each release.

## Check the result

```bash {filename="Terminal"}
kubectl get httpreleasesource -n platform eks
```

```text {filename="Output"}
NAME   NEWEST   COUNT   READY   AGE
eks    1.37     8       True    1m
```

`httprelsrc` is the short name. The catalogue lives in ReleaseSlices named `eks-h00000`, labelled `kuberik.com/release-source: eks` and `kuberik.com/release-source-kind: HTTPReleaseSource`. The Rollout's `status.releaseSource` shows `kind: HTTPReleaseSource`, the newest release and the count.

## Write the expression

`releases` is a [CEL](https://cel.dev) expression over the parsed response, `body`. It returns a list of objects with these keys:

| Key | Value |
|---|---|
| `tag` | Required. The name the Rollout deploys. |
| `version` | Semver used by `policy` and by dependencies. Without it, the tag is ordered. |
| `created` | RFC 3339 or `YYYY-MM-DD`. |
| `url` | A link shown with the release. |
| `revision` | The commit of the release, for GitHub deployments and waves. |
| `requires` | Map of contract to constraint, as [dependencies](/docs/gates/dependencies/) read it. |
| `rollbackBarrier` | `true` blocks automatic rollback past this release. |
| `metadata` | Map of extra strings stored with the release. |

Unknown keys, wrong types, duplicate tags and values over the ReleaseSlice bounds fail the whole sync, so a typo is loud and nothing is half-stored. `policy` is required and orders the releases (`semver`, `numerical` or `alphabetical`). `interval` defaults to 1h and cannot be below 5m. `timeout` defaults to 60s, at most 5m.

The feed is fetched with `If-None-Match`. Without an ETag, an unchanged body skips evaluation.

## Authenticate to the feed

`secretRef` names a Secret in the source's namespace with `username` and `password`, or `bearerToken`. `certSecretRef` names one with `ca.crt`, and `tls.crt` and `tls.key` for mutual TLS.

```yaml {filename="vendor-feed.yaml"}
apiVersion: kuberik.com/v1alpha1
kind: HTTPReleaseSource
metadata:
  name: vendor
  namespace: platform
spec:
  url: https://releases.example.com/api/releases.json
  secretRef:
    name: vendor-feed-token  # key bearerToken
  releases: |
    body.releases.map(r, {"tag": r.version, "version": r.version, "created": r.published})
  policy:
    semver:
      range: ">=2.0.0"
```

`http://` needs `insecure: true`; TLS verification is never skipped. A URL cannot carry `user:pass@`.

## Allow someone to create one

An `HTTPReleaseSource` makes the release-controller fetch a URL its author chooses, so it is not in the built-in `edit` role. Viewing is in `view`. Bind the ClusterRole `release-controller-http-source-editor` in the namespaces that need it:

```yaml {filename="http-source-editor.yaml"}
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: eks-feeds
  namespace: platform
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: release-controller-http-source-editor
subjects:
  - apiGroup: rbac.authorization.k8s.io
    kind: User
    name: alice
```

`OCIReleaseSource` stays in `edit`.

## Know the limits

- **Size and cost.** Release-controller flags cap each fetch: `--http-max-response-bytes` (4 MiB, after decompression), `--http-cel-cost-limit` (1000000) and `--http-max-concurrent-fetches` (2). One evaluation also has a 1 s deadline.
- **Addresses.** The address is checked when the connection is made and on every redirect. Loopback, link-local, cloud metadata, RFC 1918, CGNAT, ULA, NAT64, multicast and broadcast ranges are refused. `--http-allowed-cidrs` opens internal ranges, never loopback, link-local or the metadata addresses. `Authorization` is dropped on a redirect to another host, and a redirect from https to http is refused.
- **Proxies.** With `HTTPS_PROXY`, `HTTP_PROXY` or `NO_PROXY` set on the release-controller, requests go through the proxy, and the target host is resolved and checked before each request and redirect. The proxy does its own DNS, so a host whose answer changes between the two lookups is not covered: the proxy must enforce its own egress policy.
- **Names.** An `HTTPReleaseSource` name is at most 63 characters; it is a label value on every slice.

## Troubleshoot

When the feed is down, too large or no longer fits the expression, the source keeps serving the last catalogue for three intervals: `Ready=True`, reason `Stale`, with the cause in `SourceReachable`. After that, `Ready` turns False with the cause as its reason.

```bash {filename="Terminal"}
kubectl get httpreleasesource eks -n platform \
  -o jsonpath='{range .status.conditions[*]}{.type}{"\t"}{.status}{"\t"}{.reason}{"\t"}{.message}{"\n"}{end}'
```

| Symptom | Cause | Fix |
|---|---|---|
| `Ready=False`, reason `ConfigInvalid` | The expression does not compile, or the spec cannot be used. The message names it. | Fix the expression and apply it again. |
| `Ready=True`, reason `Stale` | The last fetch failed. `SourceReachable` names the cause: `Unreachable`, `ResponseTooLarge`, `ExpressionFailed`, `ExpressionTooCostly` or `InvalidReleases`. | Fix the cause within three intervals, or the source turns not Ready. |
| `Ready=False`, reason `SourceUnreachable` or the cause | The feed failed for three intervals, or no catalogue exists yet. | Check the URL, the credentials and `--http-allowed-cidrs`. |
| `RevisionFound=False`, reason `RevisionMissing` | The newest release has no `revision`. It matters only for GitHub deployments and waves; the source stays Ready. | Set `revision` in the expression, or ignore it. |

## Next steps

{{< next "/docs/gates/dependencies/" "/docs/releases/rollback/" "/docs/installation/upgrade/" >}}
