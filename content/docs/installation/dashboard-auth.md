---
title: "Set Up Dashboard Sign-in"
description: "Put the dashboard behind your OIDC provider with one oauth2-proxy, and have every action run as the signed-in user under RBAC."
type_: guide
icon: lock-closed
weight: 20
---

Put the Kuberik dashboard behind your OIDC provider, so people sign in with their own identity. One [oauth2-proxy](https://oauth2-proxy.github.io/oauth2-proxy/) in `auth-system` checks every request through [Envoy Gateway](https://gateway.envoyproxy.io) external authorization.

With ingress-nginx, use the Helm chart's `dashboard.ingress.auth` ([Sign in through ingress-nginx](/docs/installation/helm/#sign-in-through-ingress-nginx)); the rest of this page applies except the Envoy Gateway manifests. This page is the manual path. It needs Envoy Gateway and the dashboard's `rollout-dashboard` HTTPRoute in `kuberik-system`; the dashboard and that HTTPRoute come only from the Helm chart (`dashboard.gateway.enabled`). With the [Helm chart](/docs/installation/helm/), the chart renders these manifests instead: set `auth.enabled` with `auth.oidc.issuerUrl`, `auth.canonicalHost` and `auth.gateway.name`, and `dashboard.gateway.enabled` and `dashboard.gateway.auth` with `dashboard.gateway.parentRef.name` and `dashboard.gateway.hostname`. The chart also sets the two `--skip-auth-route` flags below, from `auth.staticRoutes`. Either way, the dashboard itself needs `auth.oidc.issuerUrl` and `auth.oidc.clientId` ([below](#turn-on-sign-in-in-the-dashboard)).

## Register one OIDC client

Create one client at your OIDC provider. oauth2-proxy signs people in with it, and the dashboard accepts only ID tokens issued for this client ID.

| Setting | Value |
|---|---|
| Client ID | `kuberik-cluster` |
| Redirect URI | `https://<dashboard-host>/oauth2/callback` |
| Scopes | `openid email profile groups` |

## Turn on sign-in in the dashboard

Set the issuer and client ID on the dashboard. kube-apiserver needs no OIDC flags:

```yaml {filename="values.yaml"}
auth:
  oidc:
    issuerUrl: https://<your-oidc-issuer>
    clientId: kuberik-cluster
    usernameClaim: email     # default
    groupsClaim: groups      # default
```

The dashboard then checks each request's ID token itself: the signature against your provider's published keys, the issuer, the audience (`clientId`) and the expiry. A request without a valid token gets `401`. It calls Kubernetes as its own service account, impersonating the user from `usernameClaim` and the groups from `groupsClaim`, so RBAC decides every read and action as that person. `usernamePrefix` and `groupsPrefix` prepend a string, such as `oidc:`, to the username and to each group. The dashboard pod must reach the issuer's `/.well-known/openid-configuration` and keys URL. When the issuer's certificate comes from a private CA, give the CA to both the dashboard and oauth2-proxy:

```bash {filename="Terminal"}
kubectl -n kuberik-system create configmap oidc-ca --from-file=ca.crt=ca.crt
kubectl -n auth-system create configmap oidc-ca --from-file=ca.crt=ca.crt
```

```yaml {filename="values.yaml"}
dashboard:
  caConfigMap: oidc-ca          # in kuberik-system
auth:
  oidc:
    providerCaConfigMap: oidc-ca  # in auth-system, for oauth2-proxy
```

## Grant access with RBAC

Bind roles to the users and groups exactly as the token names them, prefixes included. The Helm chart adds read access to Kuberik's kinds to the built-in `view` ClusterRole (and so to `edit` and `admin`), so a `view` binding shows the namespace's Rollouts, gates, health checks and Environments in the dashboard:

```bash {filename="Terminal"}
kubectl -n checkout create rolebinding readers-view --clusterrole=view --group=readers
```

Acting on Rollouts (pin, deploy, bypass gates) is not part of `edit`. Grant it with a Role of your own. This one lets everyone in the `deployers` group see and operate the Rollouts in `checkout`:

```yaml {filename="rbac.yaml"}
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: kuberik-operator
  namespace: checkout
rules:
  - apiGroups: [kuberik.com]
    resources: [rollouts]
    verbs: [get, list, watch, patch, update]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: deployers-operate-rollouts
  namespace: checkout
subjects:
  - kind: Group
    name: deployers
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: kuberik-operator
  apiGroup: rbac.authorization.k8s.io
```

A person sees a namespace in the dashboard when they may `list` Rollouts there. The dashboard remembers that answer for five minutes, so a new binding can take that long to show. When Alice from `deployers` pins a build, the dashboard patches the Rollout as `alice@example.com` in group `deployers`, and the patch succeeds. Bob, with no binding, does not see `checkout`, and his pin request fails with `403`: `User "bob@example.com" cannot patch resource "rollouts"`. Approvals need [`kuberik-rollout-approver`](/docs/gates/approvals/) as well.

{{< callout type="warning" >}}
The chart gives the dashboard's service account `impersonate` on all users and groups (ClusterRole `rollout-dashboard-impersonate`). Anyone who controls that service account, or your provider's signing keys, can act as any user. Protect both like cluster-admin credentials. The dashboard never impersonates usernames or groups that start with `system:`.
{{< /callout >}}

If your provider leaves the groups out of large tokens (Microsoft Entra ID sends `_claim_names` instead of `groups` past 200 groups), the dashboard logs a warning and signs the user in without groups. Bind roles to the user, or limit the groups the token carries in the provider.

## Deploy the sign-in proxy

Create the namespace and the Secret with the client secret and a cookie secret:

```bash {filename="Terminal"}
kubectl create namespace auth-system
kubectl create secret generic oauth2-proxy-secrets -n auth-system \
  --from-literal=client-secret="<client-secret>" \
  --from-literal=cookie-secret="$(openssl rand -base64 32 | tr -- '+/' '-_' | head -c 32)"
```

Apply oauth2-proxy, its Service, the `/oauth2` route and the grant that lets the dashboard's SecurityPolicy call it:

```yaml {filename="auth-system.yaml"}
apiVersion: apps/v1
kind: Deployment
metadata:
  name: oauth2-proxy
  namespace: auth-system
spec:
  selector:
    matchLabels: { app: oauth2-proxy }
  template:
    metadata:
      labels: { app: oauth2-proxy }
    spec:
      containers:
        - name: oauth2-proxy
          image: quay.io/oauth2-proxy/oauth2-proxy:v7.15.6
          args:
            - --provider=oidc
            - --oidc-issuer-url=https://<your-oidc-issuer>
            - --client-id=kuberik-cluster
            - --email-domain=*
            - --upstream=static://200
            - --http-address=0.0.0.0:4180
            - --redirect-url=https://<dashboard-host>/oauth2/callback
            - --scope=openid email profile groups
            - --set-authorization-header=true
            - --pass-access-token=true
            - --set-xauthrequest=true
            - --skip-provider-button=true
            - --api-route=^/api/  # answer 401, never redirect, on api calls
            - --skip-auth-route=^/_app/
            - --skip-auth-route=^/(favicon\.(ico|png)|apple-touch-icon\.png|icon-(192|512)\.png|logo\.svg|manifest\.json)$
            - --cookie-secure=true
            - --cookie-samesite=lax
            - --reverse-proxy=true
            - --skip-jwt-bearer-tokens=true
          env:
            - { name: OAUTH2_PROXY_CLIENT_SECRET, valueFrom: { secretKeyRef: { name: oauth2-proxy-secrets, key: client-secret } } }
            - { name: OAUTH2_PROXY_COOKIE_SECRET, valueFrom: { secretKeyRef: { name: oauth2-proxy-secrets, key: cookie-secret } } }
          ports:
            - containerPort: 4180
---
apiVersion: v1
kind: Service
metadata: { name: oauth2-proxy, namespace: auth-system }
spec:
  selector: { app: oauth2-proxy }
  ports: [{ port: 4180, targetPort: 4180 }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: oauth2-proxy, namespace: auth-system }
spec:
  parentRefs:
    - { name: <gateway-name>, namespace: <gateway-namespace> }
  hostnames: [<dashboard-host>]
  rules:
    - matches: [{ path: { type: PathPrefix, value: /oauth2 } }]
      backendRefs: [{ name: oauth2-proxy, port: 4180 }]
---
apiVersion: gateway.networking.k8s.io/v1beta1
kind: ReferenceGrant
metadata: { name: oauth2-proxy-from-kuberik-system, namespace: auth-system }
spec:
  from:
    - { group: gateway.envoyproxy.io, kind: SecurityPolicy, namespace: kuberik-system }
  to:
    - { group: "", kind: Service, name: oauth2-proxy }
```

The dashboard refreshes every few seconds and holds a change stream open. `--api-route` makes those background requests get a `401` when the session is stale, instead of a redirect to your provider that the browser cannot follow. The `--skip-auth-route` lines serve the dashboard's compiled, content-hashed bundle and icons without sign-in, so the page can load and show its session-expired state. All data still comes over `/api/`, which stays behind sign-in. `--skip-jwt-bearer-tokens` lets a hub cluster forward the user's id_token to spoke clusters without a second sign-in. The `/oauth2` route names the dashboard host: Gateway API prefers a route with a hostname, so without it the dashboard's route takes `/oauth2/callback`.

## Attach the dashboard

Apply a SecurityPolicy on the dashboard's HTTPRoute, so every request goes through oauth2-proxy first:

```yaml {filename="dashboard-auth.yaml"}
apiVersion: gateway.envoyproxy.io/v1alpha1
kind: SecurityPolicy
metadata:
  name: rollout-dashboard-auth
  namespace: kuberik-system
spec:
  targetRefs:
    - { group: gateway.networking.k8s.io, kind: HTTPRoute, name: rollout-dashboard }
  extAuth:
    headersToExtAuth: [Cookie, Authorization]
    http:
      backendRefs:
        - { name: oauth2-proxy, namespace: auth-system, port: 4180 }
      headersToBackend:
        - Authorization
        - X-Auth-Request-User
        - X-Auth-Request-Email
        - X-Auth-Request-Access-Token
```

Envoy Gateway sends oauth2-proxy only `Authorization` and the request line unless `headersToExtAuth` lists more; `Cookie` carries the session.

To put another service on the dashboard host behind the same sign-in, apply the same SecurityPolicy in its namespace and add a ReferenceGrant like `oauth2-proxy-from-kuberik-system` for that namespace. For a service on another hostname, also add `--cookie-domain=<parent domain>` and `--whitelist-domain=<parent domain>` to oauth2-proxy, so the session cookie covers both hosts and the redirect back is allowed. For several clusters, set the same `auth.oidc.issuerUrl` and `clientId` on every dashboard: the hub forwards the user's ID token to each spoke, which checks it and impersonates the user in its own cluster.

## Check the result

Open `https://<dashboard-host>/` in a private window. The browser goes to your provider's sign-in page and then back to the dashboard. An API call without a session gets `401`, not a redirect:

```bash {filename="Terminal"}
curl -s -o /dev/null -w '%{http_code}\n' https://<dashboard-host>/api/
```

```text {filename="Output"}
401
```

## Troubleshoot

| Symptom | Cause | Fix |
|---|---|---|
| A page goes blank after a while. The console shows `Failed to fetch dynamically imported module` for `_app/immutable/chunks/*.js` and requests to your provider's `/authorize`. A reload fixes it | The session went stale and the bundle is behind sign-in. The browser does not follow a cross-origin redirect for a script or stylesheet | Add both `--skip-auth-route` lines. `--api-route` does not help here: a `401` on a chunk still fails to load it |
| One person's browser cannot reach the dashboard host (`ERR_HTTP2_PROTOCOL_ERROR`) while `curl` works. Clearing site data fixes it until it comes back | The `Cookie` header outgrew the proxy's header limit (60 KiB in Envoy). `--cookie-csrf-per-request` keeps one uniquely named CSRF cookie per sign-in attempt for 15 minutes | Set `--api-route=^/api/` and the `--skip-auth-route` lines, so background requests start no sign-in. If you keep `--cookie-csrf-per-request`, add `--cookie-csrf-per-request-limit=3`, which needs oauth2-proxy v7.11.0 or later |
| Sign-in ends on a `403` page at `/oauth2/callback`; oauth2-proxy logs `unable to obtain CSRF cookie` | The callback went through the dashboard's route and its SecurityPolicy | Add `hostnames: [<dashboard-host>]` to the `oauth2-proxy` HTTPRoute |
| After signing in, the browser goes back to your provider in a loop; oauth2-proxy logs `AuthSuccess` and then `No valid authentication in request` | The SecurityPolicy does not send the session cookie to oauth2-proxy | Add `headersToExtAuth: [Cookie, Authorization]` to the SecurityPolicy |
| Sign-in succeeds, then every `/api/` call answers `401` `invalid or expired token`; the dashboard logs `x509: certificate signed by unknown authority` | The issuer's certificate comes from a private CA the dashboard does not trust | Set `dashboard.caConfigMap` to a ConfigMap with the CA ([above](#turn-on-sign-in-in-the-dashboard)) |
| `invalid_grant: PKCE verification failed` on sign-in | Parallel background requests started competing sign-ins ([oauth2-proxy#2155](https://github.com/oauth2-proxy/oauth2-proxy/issues/2155)) | Set `--api-route=^/api/` |

To confirm cookie growth, open DevTools, then Application, then Cookies for the dashboard host, and count the `_oauth2_proxy*` entries. Several kilobytes and climbing is this problem.

## Next steps

{{< next "/docs/getting-started/" "/docs/integrations/github/" "/docs/operate/troubleshooting/" >}}
