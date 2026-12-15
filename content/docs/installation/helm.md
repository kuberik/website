---
title: "Install with Helm"
description: "Install the controllers, the dashboard and dashboard sign-in from one Helm release."
keywords: ["multiple clusters#connect-several-clusters", "hub#connect-several-clusters", "spoke#connect-several-clusters", "control plane#connect-several-clusters", "multicluster#connect-several-clusters", "multi-cluster#connect-several-clusters"]
type_: guide
icon: cube
weight: 10
---

Install Kuberik from its Helm chart: one release installs the rollout-controller, the release-controller, the integration controllers you turn on, and the dashboard.

Before you start, you need Kubernetes 1.30 or later, Helm 3, and Flux 2.6 or later in the cluster ([install Flux](https://fluxcd.io/flux/installation/)): Kuberik picks the version and [Flux](/docs/integrations/fluxcd/) applies it. The rollout-controller ships ValidatingAdmissionPolicies (`admissionregistration.k8s.io/v1`), which Kubernetes serves from 1.30.

## Install the chart

Add the chart repository and install the release into `kuberik-system`. Helm creates the namespace, so the chart leaves it alone.

```bash {filename="Terminal"}
helm repo add kuberik https://kuberik.github.io/kuberik
helm repo update
helm install kuberik kuberik/kuberik --version 0.10.0-rc.16 \
  --namespace kuberik-system --create-namespace
```

These pages describe chart 0.10.0, which is a release candidate for now: `--version 0.10.0-rc.16` installs it. Without `--version`, Helm installs the newest stable chart, 0.7.0, which has no release-controller or `OCIReleaseSource`.

The chart is also published as an OCI artifact, `oci://ghcr.io/kuberik/charts/kuberik`; use it in place of `kuberik/kuberik` with the same flags. The release-controller, which serves the `OCIReleaseSource` and `HTTPReleaseSource` objects your Rollouts read their releases from, is on by default and needs no values.

## Turn on integration controllers

Each integration controller is off by default. Turn on the ones you use in your values file:

```yaml {filename="values.yaml"}
integrations:
  datadog:
    enabled: true       # Datadog monitors as health checks
  openkruise:
    enabled: true       # canary steps with OpenKruise Rollout
  environment:
    enabled: true       # promotion between environments via GitHub
  prometheus:
    enabled: true       # Prometheus alerts as health checks
```

Promotion between environments always goes through GitHub deployments, even when every environment runs in one cluster. [Datadog](/docs/integrations/datadog/), [Roll Out with a Canary](/docs/releases/canary/), [GitHub](/docs/integrations/github/) and [Prometheus](/docs/integrations/prometheus/) cover the resources each controller reads.

## Expose the dashboard

The dashboard is off by default. Turn it on with an Ingress or a Gateway API HTTPRoute; set one, not both. Sign-in works with Envoy Gateway or ingress-nginx.

```yaml {filename="values.yaml"}
dashboard:
  enabled: true
  gateway:
    enabled: true
    parentRef:
      name: eg
      namespace: envoy-gateway-system
    hostname: dashboard.kuberik.example.com
```

For an Ingress, set `dashboard.ingress.enabled`, `host` and `className` (plus `annotations` and `tls` as your controller needs) in place of `dashboard.gateway`.

Without sign-in the dashboard is read-only: anyone who reaches it sees every rollout, and every action (pin, deploy, approve, bypass gates, reconcile) answers `403`. Turn on sign-in below for per-user actions, or set `dashboard.allowAnonymous: true` to let anyone who reaches the dashboard act as its service account; use that only on a private network. The dashboard's service account never reads Secrets: name a private registry's pull Secret in `dashboard.registrySecretNames` so the version picker can list its tags.

## Turn on dashboard sign-in

The chart installs oauth2-proxy in `auth-system` and attaches an Envoy Gateway `SecurityPolicy` to the dashboard route. The dashboard checks each user's ID token and calls Kubernetes as that user through impersonation, so every action is subject to the user's RBAC and kube-apiserver needs no OIDC setup. Add to the values from the previous section:

```yaml {filename="values.yaml"}
dashboard:
  gateway:
    auth: true            # attach the SecurityPolicy
auth:
  enabled: true
  createNamespace: false          # auth-system already holds the Secret
  oidc:
    issuerUrl: https://idp.example.com
    clientId: kuberik-cluster
    existingSecret: kuberik-oidc    # keys client-secret and cookie-secret
  canonicalHost: dashboard.kuberik.example.com
  cookieDomain: .example.com
  gateway:
    name: eg
    namespace: envoy-gateway-system
```

Create the Secret in `auth-system` before you install:

```bash {filename="Terminal"}
kubectl create namespace auth-system
kubectl create secret generic kuberik-oidc -n auth-system \
  --from-literal=client-secret="<client-secret>" \
  --from-literal=cookie-secret="$(openssl rand -base64 32 | tr -- '+/' '-_' | head -c 32)"
```

A Secret keeps the client secret out of the rendered manifest and the cookie secret stable across upgrades; `auth.oidc.clientSecret` sets it inline instead. Without a Secret of your own, drop `auth.createNamespace: false` and the chart creates `auth-system`. The chart's defaults answer `/api/` requests with 401 instead of a sign-in redirect, and serve the dashboard's static files (`^/_app/`, favicon, icons, manifest) without sign-in, so a stale session does not break polling or the page bundle. The API itself still needs a signed-in user. [Set Up Dashboard Sign-in](/docs/installation/dashboard-auth/) covers the OIDC client, the claims, and the RBAC to grant.

### Sign in through ingress-nginx

With ingress-nginx instead of Envoy Gateway, set `dashboard.ingress.auth` in place of `dashboard.gateway.auth` and leave `auth.gateway` empty:

```yaml {filename="values.yaml"}
dashboard:
  enabled: true
  ingress:
    enabled: true
    host: dashboard.kuberik.example.com
    className: nginx
    auth: true
    tls:
      - hosts: [dashboard.kuberik.example.com]
        secretName: dashboard-tls
auth:
  enabled: true
  createNamespace: false
  oidc:
    issuerUrl: https://idp.example.com
    clientId: kuberik-cluster
    existingSecret: kuberik-oidc
  canonicalHost: dashboard.kuberik.example.com
```

The chart adds ingress-nginx `auth-url` and `auth-signin` annotations that send every request to oauth2-proxy, routes `/oauth2/` on the dashboard host to it, and passes the user's ID token on to the dashboard. `/api/` gets `401` rather than a sign-in redirect, and the static bundle loads without sign-in, as on the Gateway route. For another ingress controller, leave `auth` off and set its forward-auth annotations in `dashboard.ingress.annotations`. They must send each request to `http://oauth2-proxy.auth-system.svc.cluster.local:4180/oauth2/auth` and pass the `Authorization` header from its response to the dashboard.

## Connect several clusters

To run Kuberik in multiple clusters, install the chart in every cluster. Each cluster's controllers deploy its own Rollouts, and clusters coordinate only through GitHub deployments ([Sites and waves](/docs/concepts/environments/#sites-and-waves)).

The hub is the dashboard people open. It reads and acts on the other clusters, the spokes, through their `/api/`, and deploys do not depend on it.

A dashboard finds the dashboards of other clusters on its own, from the `environmentUrl` of each entry in an `Environment`'s `status.environmentInfos`. Name the cluster, and run every dashboard but one as a spoke that serves only `/api/` and sends the browser to the hub:

```yaml {filename="values.yaml"}
dashboard:
  enabled: true
  url: https://dashboard.staging.example.com
  clusterName: staging
  hubUrl: https://dashboard.production.example.com   # leave empty on the hub
```

With sign-in, set the same `auth.oidc.issuerUrl` and `clientId` on every cluster. A spoke checks the token its hub forwards, so it needs no oauth2-proxy (`auth.enabled`) of its own.

The `environmentUrl` comes from the environment integration: on each cluster, the environment-controller publishes the host of the dashboard's Ingress or HTTPRoute from [Expose the dashboard](#expose-the-dashboard), not `dashboard.url`. So every cluster needs `integrations.environment.enabled` and an exposed dashboard.

The chart writes these values to the `kuberik-cluster-info` ConfigMap. `insecureSkipTLSVerify: true` skips TLS checks on hub-to-spoke calls; set it only for self-signed development clusters.

## Use the production values

The chart ships `values-production.yaml`: three controller replicas with a PodDisruptionBudget, the restricted Pod Security level on the namespace, a ServiceMonitor, a NetworkPolicy, the dashboard behind an Ingress, and the Datadog and environment integrations. The chart owns the namespace there, so install into `default` without `--create-namespace`:

```bash {filename="Terminal"}
helm pull oci://ghcr.io/kuberik/charts/kuberik --version 0.10.0-rc.16 --untar
helm install kuberik oci://ghcr.io/kuberik/charts/kuberik --version 0.10.0-rc.16 \
  --namespace default -f kuberik/values-production.yaml
```

Edit `dashboard.ingress.host` and `metrics.serviceMonitor.namespace` in the file first.

## Upgrade

[Upgrade Kuberik](/docs/installation/upgrade/) lists what changes in chart 0.10.0 and what to change in Git before you run these commands.

First, write an [OCIReleaseSource](/docs/releases/publish/) for each Rollout. Rollouts read releases only from an OCIReleaseSource: until a Rollout's `spec.releaseSourceRef` names one, it deploys nothing new and reports [No release source](/docs/operate/troubleshooting/#no-release-source). The OCIReleaseSource kind and the field come with the upgrade, so apply them right after it.

```bash {filename="Terminal"}
helm repo update kuberik
helm upgrade kuberik kuberik/kuberik --version 0.10.0-rc.16 --namespace kuberik-system -f values.yaml
kubectl apply -f ocireleasesource.yaml
kubectl patch rollout hello-world -n hello-world --type merge \
  -p '{"spec":{"releaseSourceRef":{"kind":"OCIReleaseSource","name":"hello-world"}}}'
```

After a [production install](#use-the-production-values), delete the old `kuberik/` directory and pull the chart again (`helm pull` refuses to untar over it), so `kuberik/values-production.yaml` matches the new version. Then upgrade from the OCI chart: `helm upgrade kuberik oci://ghcr.io/kuberik/charts/kuberik --version 0.10.0-rc.16 --namespace default -f kuberik/values-production.yaml`.

The CRDs are chart resources, so `helm upgrade` installs new CRDs and updates existing ones. If the CRDs were installed outside this release, hand them to it once, or Helm stops with `invalid ownership metadata`:

```bash {filename="adopt-crds.sh"}
kubectl get crd -o name | grep -E 'kuberik\.com$' | xargs -I{} kubectl label --overwrite {} app.kubernetes.io/managed-by=Helm
kubectl get crd -o name | grep -E 'kuberik\.com$' | xargs -I{} kubectl annotate --overwrite {} meta.helm.sh/release-name=kuberik meta.helm.sh/release-namespace=kuberik-system
```

Use your own release name and namespace; Helm 3.17 and later can do the same with `helm upgrade --take-ownership`.

## Uninstall

If you run Environments, delete them first, while the environment-controller still runs: each one carries the finalizer `environments.kuberik.com/deregister`, which only the controller removes. Once it is gone, deleting them, or their CRD with `kubectl delete crd` below, hangs. With a revoked GitHub token, annotate them [`environments.kuberik.com/skip-deregister=true`](/docs/concepts/environments/#when-a-site-leaves) so the controller lets them go without calling GitHub.

```bash {filename="Terminal"}
kubectl delete environments --all --all-namespaces
helm uninstall kuberik --namespace kuberik-system
```

After a production install, use `--namespace default`. The chart owns `kuberik-system` there, so the uninstall deletes the namespace and every Secret in it, such as `github-app-credentials` and `datadog-credentials`.

The CRDs stay, with every Rollout and gate in them (`crds.keep`). To remove them too:

```bash {filename="Terminal"}
kubectl delete crd --ignore-not-found \
  rollouts.kuberik.com rolloutgates.kuberik.com healthchecks.kuberik.com \
  rolloutschedules.kuberik.com clusterrolloutschedules.kuberik.com \
  rolloutdependencies.kuberik.com releaseslices.kuberik.com \
  ocireleasesources.kuberik.com httpreleasesources.kuberik.com releasesources.kuberik.com \
  approvalpolicies.kuberik.com clusterapprovalpolicies.kuberik.com rolloutapprovals.kuberik.com \
  rollouttests.rollout.kuberik.com environments.environments.kuberik.com \
  environmentstores.environments.kuberik.com
```

{{< callout type="warning" >}}
Deleting the CRDs deletes every `Rollout`, `RolloutGate`, `HealthCheck`, `OCIReleaseSource`, `HTTPReleaseSource`, `Environment` and `EnvironmentStore` in the cluster.
{{< /callout >}}

## Check the result

```bash {filename="Terminal"}
kubectl -n kuberik-system get deployments
```

The `rollout-controller` Deployment is ready, plus `release-controller`, `rollout-dashboard` if you turned the dashboard on, and one Deployment per integration you turned on.

With the [kuberik CLI](/docs/installation/cli/), `kuberik check` checks the CRDs, the controllers and Flux in one go, and every release source and Rollout once you have created them.

## Troubleshoot {#troubleshooting}

| Symptom | Cause | Fix |
|---|---|---|
| `namespaces "kuberik-system" already exists` | `--create-namespace` and `createNamespace: true` both create it | Set `createNamespace: false` (the default), or drop `--create-namespace` and install into `default` as in [Use the production values](#use-the-production-values) |
| `createNamespace is false, but the chart owns namespace ...` on upgrade | The release was installed when the chart created the namespace by default (before chart 0.10.0) | Add `createNamespace: true` to your values; without it Helm would delete the namespace |
| `auth.oidc.issuerUrl is required when auth.enabled is true` | Sign-in is on without the OIDC details | Set `auth.oidc.issuerUrl`, `auth.canonicalHost` and `auth.gateway.name` |
| `dashboard.gateway.auth is true but auth.enabled is false` | The route asks for sign-in that is not installed | Set `auth.enabled: true` with the OIDC values, or `dashboard.gateway.auth: false` |
| `Namespace "auth-system" exists and cannot be imported into the current release` | `auth-system` was created for the `existingSecret`, and the chart creates it too | Set `auth.createNamespace: false` |
| Sign-in redirects in a loop | The redirect URI or cookie domain does not match the host | Register `https://<canonicalHost>/oauth2/callback`; make `auth.cookieDomain` a parent of the host |
| Prometheus does not scrape the controller | The ServiceMonitor is in `kuberik-system` | Set `metrics.serviceMonitor.namespace` to the Prometheus Operator's namespace |
| No ServiceMonitor exists | The Prometheus Operator CRDs were not in the cluster when the chart was installed | Run `helm upgrade` after installing the Prometheus Operator |

## Next steps

{{< next "/docs/getting-started/" "/docs/installation/dashboard-auth/" >}}
