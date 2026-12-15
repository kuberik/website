---
title: "API Reference"
description: "Every field of the Rollout, Environment, OpenKruise and Release resources."
type_: reference
weight: 1
---

Every field of the Rollout, Environment, OpenKruise and Release resources, grouped by API.

## Release sources

A Rollout names its source with `spec.releaseSourceRef: {kind, name}`, where `kind` is [`OCIReleaseSource`](#ocireleasesource) (the default) or [`HTTPReleaseSource`](#httpreleasesource), in the Rollout's namespace. [`ReleaseSource`](#releasesource) is deprecated; [rename it](/docs/installation/upgrade/#rename-releasesource-to-ocireleasesource).

Every source kind publishes the same contract, which the rollout-controller and the dashboard read without knowing the kind:

| Part | Meaning |
|---|---|
| `status.conditions` `Ready` | The catalogue can be read. `Stale` keeps it True for three intervals after a failed sync. |
| `status.newest` | The newest release: `tag`, `created`, `revision`. |
| `status.count` | Releases in the catalogue. |
| `status.backfillComplete` | The first listing reaches back to the retention window. A Rollout reads a new source only once this is true. |
| `status.artifact` | OCI artifact metadata of the newest release; empty on an `HTTPReleaseSource`. |
| [ReleaseSlices](#releaseslice) | The catalogue, owned by the source. |

Each slice carries the labels `kuberik.com/release-source: <name>` and `kuberik.com/release-source-kind: <kind>`; slices of the deprecated `ReleaseSource` have no kind label. Slices are named `<name>-o00000` for an `OCIReleaseSource`, `<name>-h00000` for an `HTTPReleaseSource` and `<name>-00000` for a `ReleaseSource`, so sources of different kinds may share a name. `OCIReleaseSource` and `HTTPReleaseSource` names are at most 63 characters.

