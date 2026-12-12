---
title: "Install the CLI"
description: "Download the kuberik CLI, verify it, and look up what each command does."
type_: guide
weight: 18
---

Install the `kuberik` CLI to write an app's Kuberik files, check an install, and approve, suspend or inspect Rollouts from a terminal. The CLI is optional: it calls `kubectl` with your current kubeconfig, and everything it does you can also do with `kubectl` or the dashboard.

## Download a release

The CLI is published on [GitHub releases](https://github.com/kuberik/kuberik/releases) as an archive per OS and architecture, with a `checksums.txt` for the release. Download the archive for your machine and the checksums:

```bash {filename="Terminal"}
VERSION=0.10.0-rc.14
OS=$(uname -s | tr '[:upper:]' '[:lower:]')
ARCH=$(uname -m | sed -e 's/x86_64/amd64/' -e 's/aarch64/arm64/')
curl -fsSLO "https://github.com/kuberik/kuberik/releases/download/v${VERSION}/kuberik_${VERSION}_${OS}_${ARCH}.tar.gz"
curl -fsSLO "https://github.com/kuberik/kuberik/releases/download/v${VERSION}/checksums.txt"
```

These pages describe Kuberik 0.10.0, which is a release candidate for now: `VERSION=0.10.0-rc.14` downloads the CLI that matches [chart 0.10.0-rc.14](/docs/installation/helm/). Archives are built for `linux` (`amd64`, `arm64`, `arm`), `darwin` (`amd64`, `arm64`) and `windows` (`amd64`, a `.zip` with `kuberik.exe`).

## Verify the checksum

Check the archive against `checksums.txt` before you unpack it:

```bash {filename="Terminal"}
sha256sum --ignore-missing -c checksums.txt          # Linux
shasum -a 256 --ignore-missing -c checksums.txt      # macOS
```

The archive's line ends in `OK`. Any other result means the download is incomplete or altered: delete it and download again.

## Put it on your PATH

Unpack the binary and install it:

```bash {filename="Terminal"}
tar -xzf "kuberik_${VERSION}_${OS}_${ARCH}.tar.gz" kuberik
sudo install kuberik /usr/local/bin/
kuberik version
```

`kuberik version` prints the version you downloaded, here `kuberik 0.10.0-rc.14`.

### Run it from a container

The same CLI is published as the image `ghcr.io/kuberik/kuberik-cli`, tagged with the release tag (`v0.10.0-rc.14`), with `kubectl` included. Its entrypoint is `kuberik`, so `docker run ghcr.io/kuberik/kuberik-cli:v0.10.0-rc.14 version` runs a command; give it a kubeconfig through `KUBECONFIG` to reach a cluster.

### Install it in GitHub Actions

The `kuberik/kuberik/action` step downloads the release archive, checks it against `checksums.txt` and puts `kuberik` on the runner's `PATH`:

```yaml {filename=".github/workflows/deploy.yaml"}
- uses: kuberik/kuberik/action@v0.10.0-rc.14
  with:
    version: 0.10.0-rc.14
- run: kuberik approve hello-world 1.4.0 -n hello-world
```

### Turn on shell completion

```bash {filename="Terminal"}
source <(kuberik completion bash)                     # Bash
kuberik completion zsh > "${fpath[1]}/_kuberik"       # Zsh
kuberik completion fish | source                      # Fish
```

## Command reference

Every command takes these global flags:

| Flag | Description |
|---|---|
| `--kubeconfig` *string* | Path to the kubeconfig file. Default: `$KUBECONFIG`, else `~/.kube/config`. |
| `--context` *string* | Kube context to use. Default: the kubeconfig's current context. |
| `-n`, `--namespace` *string* | Kubernetes namespace. Default: `default`. |
| `-v`, `--version` | Print the CLI version. |

`kuberik <command> --help` prints the full help of a command, with its examples.

### kuberik init app

Write every file that deploys one app, ready to commit: a Namespace, a [ReleaseSource](/docs/releases/publish/), a [Rollout](/docs/concepts/rollouts/) with a HealthCheck, and a GitRepository with the [Flux](/docs/integrations/fluxcd/) object the Rollout drives. Nothing is applied to a cluster.

```bash {filename="Terminal"}
kuberik init app hello-world --image ghcr.io/acme/hello-world
kuberik init app hello-world --image ghcr.io/acme/hello-world --env staging,production
kuberik init app hello-world --image ghcr.io/acme/hello-world:1.4.0 --helm ./charts/hello-world
```

Usage: `kuberik init app NAME --image REF [flags]`

| Flag | Description |
|---|---|
| `--image` *string* | Image CI pushes, for example `ghcr.io/acme/hello-world`. Required. |
| `--kustomize` *string* | Deploy the kustomize directory at this path in the Git repository, through a Flux Kustomization whose substitute variable the Rollout sets. Default: `./deploy`, or `./deploy/{env}` with `--env`. |
| `--helm` *string* | Deploy the Helm chart at this path in the Git repository, through a HelmRelease whose value the Rollout sets. |
| `--var` *string* | Kustomization substitute variable the Rollout sets. Default: `APP_VERSION`. |
| `--values-path` *string* | HelmRelease value the Rollout sets. Default: `image.tag`. |
| `--tags` *string* | Tag scheme CI publishes: `main` (`main-<sha>-<timestamp>`) or `semver`. Default: from the `--image` tag, else `main`. |
| `--env` *strings* | Environments, earliest first, each `tier[:site[:wave]]`, for example `staging,production` or `production:us-east-1:2`. Shared objects go into a kustomize component and each environment gets an overlay; `{env}` in a path is replaced by the tier. |
| `--one-cluster` | Run every environment on one cluster, each in its own namespace. |
| `--git-url` *string* | Git repository Flux reads the manifests from. Default: derived from a `ghcr.io` image. |
| `--repo` *string* | GitHub `owner/repo` the [Environments](/docs/concepts/environments/) report deployments to. Default: from `--git-url`. |
| `--branch` *string* | Branch Flux reads. Default: the default branch of the Git repository in the current directory, else `main`. |
| `--dir` *string* | Directory to write the files to. Default: `kuberik`. |
| `--force` | Overwrite files that already exist; without it, existing files are kept. |

### kuberik init

Print a starter manifest for one resource to stdout.

```bash {filename="Terminal"}
kuberik init rollout --name hello-world > rollout.yaml
kuberik init schedule --name business-hours > schedule.yaml
```

Usage: `kuberik init KIND [flags]`, where `KIND` is `rollout`, `gate`, `schedule` or `healthcheck`.

| Flag | Description |
|---|---|
| `--name` *string* | `metadata.name` of the manifest. Default: `my-app`. |
| `--rollout` *string* | Rollout the gate or schedule references. Default: `--name`. |
| `--bake-time` *string* | Bake duration of a Rollout. Default: `10m`. |

### kuberik check

Check one or more clusters and how they connect. Every check is read-only: per cluster it looks at Flux, the Kuberik CRDs and controllers, the approval admission policies, each ReleaseSource's latest release, each Rollout's Flux object and each Environment's GitHub token; across clusters it checks the hub and spokes reach each other. Here `--context` takes a comma-separated list; without it, `check` checks every kube context that has Kuberik installed.

```bash {filename="Terminal"}
kuberik check
kuberik check --context prod-eu,staging-eu
```

Usage: `kuberik check [flags]`. It takes only the global flags.

### kuberik approve and kuberik reject

`approve` passes a build through every approval gate of a Rollout: it creates the `RolloutApproval` named `<rollout>-<version>`, the same object the dashboard creates, and records you in the `approval.kuberik.com/by` annotation. `reject` deletes that approval before the build deploys and lists any other approval that still covers the build. Both need rights on `rolloutapprovals.kuberik.com`, which the `kuberik-rollout-approver` ClusterRole grants. [Approvals](/docs/gates/approvals/) covers the gates.

```bash {filename="Terminal"}
kuberik approve hello-world 1.4.0 -n hello-world
kuberik reject hello-world 1.4.0 -n hello-world
```

Usage: `kuberik approve ROLLOUT VERSION`, `kuberik reject ROLLOUT VERSION`

### kuberik suspend and kuberik resume

`suspend` pauses a Rollout by setting the `rollout.kuberik.com/suspended` annotation: gates and health checks are still evaluated, but no new release is deployed. `resume` removes the annotation.

```bash {filename="Terminal"}
kuberik suspend hello-world -n hello-world
kuberik resume hello-world -n hello-world
```

Usage: `kuberik suspend ROLLOUT`, `kuberik resume ROLLOUT`

### kuberik get

List Kuberik resources: `rollouts`, `gates` or `healthchecks`.

```bash {filename="Terminal"}
kuberik get rollouts -n hello-world
kuberik get gates -A
```

Usage: `kuberik get rollouts|gates|healthchecks [flags]`

| Flag | Description |
|---|---|
| `-A`, `--all-namespaces` | List resources across all namespaces. |

### kuberik tree

Print a Rollout with every RolloutGate and HealthCheck that references it, marking the ones that hold it.

```bash {filename="Terminal"}
kuberik tree hello-world -n hello-world
```

Usage: `kuberik tree ROLLOUT`

### kuberik describe

Describe a Kuberik resource by its short kind name: `rollout`, `gate`, `healthcheck` or `schedule`. Same as `kubectl describe <kind>.kuberik.com <name>`.

```bash {filename="Terminal"}
kuberik describe rollout hello-world -n hello-world
```

Usage: `kuberik describe KIND NAME`

### kuberik events

Show Kubernetes events for Rollouts, RolloutGates, HealthChecks and RolloutSchedules: gate decisions, bake failures and errors patching the Flux object.

```bash {filename="Terminal"}
kuberik events -n hello-world
kuberik events -A -w
```

Usage: `kuberik events [flags]`

| Flag | Description |
|---|---|
| `-A`, `--all-namespaces` | List events across all namespaces. |
| `-w`, `--watch` | Stream new events as they arrive. |

### kuberik logs

Print the rollout-controller's logs from `kuberik-system`.

```bash {filename="Terminal"}
kuberik logs --tail 500 -f
```

Usage: `kuberik logs [flags]`

| Flag | Description |
|---|---|
| `-f`, `--follow` | Stream logs as they are written. |
| `--tail` *int* | Number of recent lines to show before streaming. Default: `100`. |
| `-c`, `--container` *string* | Container name, if the pod has several. |

### kuberik install, bootstrap and uninstall

`install` runs `helm upgrade --install` of the Kuberik chart (`oci://ghcr.io/kuberik/charts/kuberik`) into `kuberik-system`, at the chart version that matches the CLI: `kuberik` 0.10.0-rc.14 installs chart 0.10.0-rc.14. Run it again to upgrade. With no `--all`, `--set` or `-f`, Helm keeps the values of your last install; with any of them, it starts from the chart defaults, so pass every value again. It needs `helm` 3.8 or newer on your `PATH` and uses the global `--kubeconfig` and `--context`. `bootstrap` installs Flux first, then runs `install`. `uninstall` runs `helm uninstall`; the chart keeps its CRDs, so your Rollouts stay until you delete the CRDs yourself. For values beyond `--set` and `-f`, or a production setup, see [Install with Helm](/docs/installation/helm/).

Usage: `kuberik install [--all] [--version V] [--set K=V] [-f FILE]`, `kuberik bootstrap [--all] [--flux=false] [--version V]`, `kuberik uninstall`

| Flag | Description |
|---|---|
| `--all` | Turn on the integration controllers (Datadog, OpenKruise, environment) as well as the core ones. |
| `--version` *string* | Chart version to install. Default: the CLI's own version; required for a CLI built from source. |
| `--set` *key=value* | Set a chart value; repeatable. Wins over `--all`. |
| `-f`, `--values` *file* | Chart values file; repeatable. |
| `--flux` | `bootstrap` only: install Flux first. Set `--flux=false` if the cluster already has it. Default: `true`. |

### kuberik completion and kuberik version

`completion` prints a completion script for `bash`, `zsh`, `fish` or `powershell`. `version` prints the CLI version.
