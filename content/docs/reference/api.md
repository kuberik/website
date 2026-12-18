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



## Rollout API

  
    


### ApprovalPolicy     {#approvalpolicy}




ApprovalPolicy is the Schema for the approvalpolicies API

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="approvalpolicy-metadata"><td><code>metadata</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#objectmeta-v1-meta"><code>ObjectMeta</code></a>
</td>
<td>metadata is a standard object metadata</td>
</tr>
<tr id="approvalpolicy-spec"><td><code>spec</code>
      
<br/>
<a href="#approvalpolicyspec"><code>ApprovalPolicySpec</code></a>
</td>
<td>spec defines the desired state of ApprovalPolicy</td>
</tr>
<tr id="approvalpolicy-status"><td><code>status</code>
      
<br/>
<a href="#approvalpolicystatus"><code>ApprovalPolicyStatus</code></a>
</td>
<td>status defines the observed state of ApprovalPolicy</td>
</tr>
</tbody>
</table>


### ClusterApprovalPolicy     {#clusterapprovalpolicy}




ClusterApprovalPolicy is the Schema for the clusterapprovalpolicies API

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="clusterapprovalpolicy-metadata"><td><code>metadata</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#objectmeta-v1-meta"><code>ObjectMeta</code></a>
</td>
<td>metadata is a standard object metadata</td>
</tr>
<tr id="clusterapprovalpolicy-spec"><td><code>spec</code>
      
<br/>
<a href="#clusterapprovalpolicyspec"><code>ClusterApprovalPolicySpec</code></a>
</td>
<td>spec defines the desired state of ClusterApprovalPolicy</td>
</tr>
<tr id="clusterapprovalpolicy-status"><td><code>status</code>
      
<br/>
<a href="#clusterapprovalpolicystatus"><code>ClusterApprovalPolicyStatus</code></a>
</td>
<td>status defines the observed state of ClusterApprovalPolicy</td>
</tr>
</tbody>
</table>


### ClusterRolloutSchedule     {#clusterrolloutschedule}




ClusterRolloutSchedule is the Schema for the clusterrolloutschedules API.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="clusterrolloutschedule-metadata"><td><code>metadata</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#objectmeta-v1-meta"><code>ObjectMeta</code></a>
</td>
<td></td>
</tr>
<tr id="clusterrolloutschedule-spec"><td><code>spec</code>
      
<br/>
<a href="#clusterrolloutschedulespec"><code>ClusterRolloutScheduleSpec</code></a>
</td>
<td></td>
</tr>
<tr id="clusterrolloutschedule-status"><td><code>status</code>
      
<br/>
<a href="#clusterrolloutschedulestatus"><code>ClusterRolloutScheduleStatus</code></a>
</td>
<td></td>
</tr>
</tbody>
</table>


### HealthCheck     {#healthcheck}




HealthCheck is the Schema for the healthchecks API.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="healthcheck-metadata"><td><code>metadata</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#objectmeta-v1-meta"><code>ObjectMeta</code></a>
</td>
<td></td>
</tr>
<tr id="healthcheck-spec"><td><code>spec</code>
      
<br/>
<a href="#healthcheckspec"><code>HealthCheckSpec</code></a>
</td>
<td></td>
</tr>
<tr id="healthcheck-status"><td><code>status</code>
      
<br/>
<a href="#healthcheckstatus"><code>HealthCheckStatus</code></a>
</td>
<td></td>
</tr>
</tbody>
</table>


### Rollout     {#rollout}




Rollout is the Schema for the rollouts API.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rollout-metadata"><td><code>metadata</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#objectmeta-v1-meta"><code>ObjectMeta</code></a>
</td>
<td></td>
</tr>
<tr id="rollout-spec"><td><code>spec</code>
      
<br/>
<a href="#rolloutspec"><code>RolloutSpec</code></a>
</td>
<td></td>
</tr>
<tr id="rollout-status"><td><code>status</code>
      
<br/>
<a href="#rolloutstatus"><code>RolloutStatus</code></a>
</td>
<td></td>
</tr>
</tbody>
</table>


### RolloutApproval     {#rolloutapproval}




RolloutApproval is the Schema for the rolloutapprovals API

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rolloutapproval-metadata"><td><code>metadata</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#objectmeta-v1-meta"><code>ObjectMeta</code></a>
</td>
<td>metadata is a standard object metadata</td>
</tr>
<tr id="rolloutapproval-spec"><td><code>spec</code>
      
<br/>
<a href="#rolloutapprovalspec"><code>RolloutApprovalSpec</code></a>
</td>
<td>spec defines the desired state of RolloutApproval</td>
</tr>
</tbody>
</table>


### RolloutDependency     {#rolloutdependency}




RolloutDependency is the Schema for the rolloutdependencies API

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rolloutdependency-metadata"><td><code>metadata</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#objectmeta-v1-meta"><code>ObjectMeta</code></a>
</td>
<td>metadata is a standard object metadata</td>
</tr>
<tr id="rolloutdependency-spec"><td><code>spec</code>
      
<br/>
<a href="#rolloutdependencyspec"><code>RolloutDependencySpec</code></a>
</td>
<td>spec defines the desired state of RolloutDependency</td>
</tr>
<tr id="rolloutdependency-status"><td><code>status</code>
      
<br/>
<a href="#rolloutdependencystatus"><code>RolloutDependencyStatus</code></a>
</td>
<td>status defines the observed state of RolloutDependency</td>
</tr>
</tbody>
</table>


### RolloutGate     {#rolloutgate}




RolloutGate is the Schema for the rolloutgates API.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rolloutgate-metadata"><td><code>metadata</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#objectmeta-v1-meta"><code>ObjectMeta</code></a>
</td>
<td></td>
</tr>
<tr id="rolloutgate-spec"><td><code>spec</code>
      
<br/>
<a href="#rolloutgatespec"><code>RolloutGateSpec</code></a>
</td>
<td></td>
</tr>
<tr id="rolloutgate-status"><td><code>status</code>
      
<br/>
<a href="#rolloutgatestatus"><code>RolloutGateStatus</code></a>
</td>
<td></td>
</tr>
</tbody>
</table>


### RolloutSchedule     {#rolloutschedule}




RolloutSchedule is the Schema for the rolloutschedules API.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rolloutschedule-metadata"><td><code>metadata</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#objectmeta-v1-meta"><code>ObjectMeta</code></a>
</td>
<td></td>
</tr>
<tr id="rolloutschedule-spec"><td><code>spec</code>
      
<br/>
<a href="#rolloutschedulespec"><code>RolloutScheduleSpec</code></a>
</td>
<td></td>
</tr>
<tr id="rolloutschedule-status"><td><code>status</code>
      
<br/>
<a href="#rolloutschedulestatus"><code>RolloutScheduleStatus</code></a>
</td>
<td></td>
</tr>
</tbody>
</table>

### Definitions

    


#### ApprovalPolicySpec     {#approvalpolicyspec}



**Appears in:**

- [ApprovalPolicy](#approvalpolicy)


ApprovalPolicySpec defines the desired state of ApprovalPolicy

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="approvalpolicyspec-rolloutselector"><td><code>rolloutSelector</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#labelselector-v1-meta"><code>LabelSelector</code></a>
</td>
<td>RolloutSelector selects the Rollouts this policy applies to.
An empty selector matches every Rollout.</td>
</tr>
</tbody>
</table>


#### ApprovalPolicyStatus     {#approvalpolicystatus}



**Appears in:**

- [ApprovalPolicy](#approvalpolicy)


ApprovalPolicyStatus defines the observed state of ApprovalPolicy.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="approvalpolicystatus-rollouts"><td><code>rollouts</code>
      
<br/>
<code>[]string</code>
</td>
<td>Rollouts lists the matched Rollouts, sorted.</td>
</tr>
<tr id="approvalpolicystatus-conditions"><td><code>conditions</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#condition-v1-meta"><code>[]Condition</code></a>
</td>
<td>conditions represent the current state of the ApprovalPolicy resource.
Each condition has a unique type and reflects the status of a specific aspect of the resource.<br/><br/>Standard condition types include:
- "Available": the resource is fully functional
- "Progressing": the resource is being created or updated
- "Degraded": the resource failed to reach or maintain its desired state<br/><br/>The status of each condition is one of True, False, or Unknown.</td>
</tr>
</tbody>
</table>


#### ApprovalRecord     {#approvalrecord}



**Appears in:**

- [DeploymentHistoryEntry](#deploymenthistoryentry)


ApprovalRecord is a copy of the RolloutApproval that allowed a deployment,
taken when the history entry was written.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="approvalrecord-name"><td><code>name</code>
      
<br/>
<code>string</code>
</td>
<td>Name of the RolloutApproval, in the Rollout's namespace.</td>
</tr>
<tr id="approvalrecord-by"><td><code>by</code>
      
<br/>
<code>string</code>
</td>
<td>By is the approval.kuberik.com/by annotation at deploy time, if set.</td>
</tr>
</tbody>
</table>


#### AutoRollbackSpec     {#autorollbackspec}



**Appears in:**

- [RolloutSpec](#rolloutspec)


AutoRollbackSpec configures automatic rollback.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="autorollbackspec-minseverity"><td><code>minSeverity</code>
      
<br/>
<a href="#rollbackseverity"><code>RollbackSeverity</code></a>
</td>
<td>MinSeverity is the lowest failure severity that rolls this Rollout back
to the last good build: Critical rolls back on Critical failures, Warning
on Warning and Critical ones. Failures carry their severity from the
kuberik.com/severity annotation or the provider (see
HealthCheckFailure.severity); unmarked is Critical.</td>
</tr>
</tbody>
</table>


#### AutoRollbackStatus     {#autorollbackstatus}



**Appears in:**

- [RolloutStatus](#rolloutstatus)


AutoRollbackStatus is where an automatic rollback would go for the newest deploy.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="autorollbackstatus-for"><td><code>for</code>
      
<br/>
<code>string</code>
</td>
<td>For is the tag of history[0], the build this evaluation is for.</td>
</tr>
<tr id="autorollbackstatus-rollbackselection"><td><code>RollbackSelection</code>
      
<br/>
<a href="#rollbackselection"><code>RollbackSelection</code></a>
</td>
<td>(Members of <code>RollbackSelection</code> are embedded into this type.)
   </td>
</tr>
<tr id="autorollbackstatus-evaluatedtime"><td><code>evaluatedTime</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>EvaluatedTime is when the evaluation last changed.</td>
</tr>
</tbody>
</table>


#### BlockedRelease     {#blockedrelease}



**Appears in:**

- [RolloutDependencyStatus](#rolloutdependencystatus)


BlockedRelease describes a consumer release candidate held back by this
dependency, and why.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="blockedrelease-tag"><td><code>tag</code>
      
<br/>
<code>string</code>
</td>
<td>Tag is the image tag of the blocked release candidate.</td>
</tr>
<tr id="blockedrelease-requiredversion"><td><code>requiredVersion</code>
      
<br/>
<code>string</code>
</td>
<td>RequiredVersion is the version constraint the candidate places on the
provider's contract, verbatim from its requires annotation.</td>
</tr>
<tr id="blockedrelease-reason"><td><code>reason</code>
      
<br/>
<code>string</code>
</td>
<td>Reason is a short, machine-readable reason the candidate is blocked:
MetadataUnresolved (the release's manifest could not be read),
ProviderVersionUnknown (the provider has no succeeded release with a
readable contract version), InvalidVersion (the constraint or a version
does not parse), ConstraintNotSatisfied (the provider's newest succeeded
release does not satisfy the constraint), RunningVersionNotSatisfied (the
provider's running release, still baking or failed, does not satisfy it)
or RunningVersionUnknown (that running release has no readable contract
version).</td>
</tr>
</tbody>
</table>


#### ClusterApprovalPolicySpec     {#clusterapprovalpolicyspec}



**Appears in:**

- [ClusterApprovalPolicy](#clusterapprovalpolicy)


ClusterApprovalPolicySpec defines the desired state of ClusterApprovalPolicy

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="clusterapprovalpolicyspec-rolloutselector"><td><code>rolloutSelector</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#labelselector-v1-meta"><code>LabelSelector</code></a>
</td>
<td>RolloutSelector selects the Rollouts this policy applies to.
An empty selector matches every Rollout.</td>
</tr>
<tr id="clusterapprovalpolicyspec-namespaceselector"><td><code>namespaceSelector</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#labelselector-v1-meta"><code>LabelSelector</code></a>
</td>
<td>NamespaceSelector restricts the policy to Rollouts in matching namespaces.
A nil selector matches every namespace.</td>
</tr>
</tbody>
</table>


#### ClusterApprovalPolicyStatus     {#clusterapprovalpolicystatus}



**Appears in:**

- [ClusterApprovalPolicy](#clusterapprovalpolicy)


ClusterApprovalPolicyStatus defines the observed state of ClusterApprovalPolicy.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="clusterapprovalpolicystatus-rollouts"><td><code>rollouts</code>
      
<br/>
<code>[]string</code>
</td>
<td>Rollouts lists the matched Rollouts, sorted, as <code>&lt;namespace&gt;/&lt;name&gt;</code>.</td>
</tr>
<tr id="clusterapprovalpolicystatus-conditions"><td><code>conditions</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#condition-v1-meta"><code>[]Condition</code></a>
</td>
<td>conditions represent the current state of the ClusterApprovalPolicy resource.
Each condition has a unique type and reflects the status of a specific aspect of the resource.<br/><br/>Standard condition types include:
- "Available": the resource is fully functional
- "Progressing": the resource is being created or updated
- "Degraded": the resource failed to reach or maintain its desired state<br/><br/>The status of each condition is one of True, False, or Unknown.</td>
</tr>
</tbody>
</table>


#### ClusterRolloutScheduleSpec     {#clusterrolloutschedulespec}



**Appears in:**

- [ClusterRolloutSchedule](#clusterrolloutschedule)


ClusterRolloutScheduleSpec defines the desired state of ClusterRolloutSchedule.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="clusterrolloutschedulespec-rolloutselector"><td><code>rolloutSelector</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#labelselector-v1-meta"><code>LabelSelector</code></a>
</td>
<td>RolloutSelector is a label selector to match Rollouts across namespaces.</td>
</tr>
<tr id="clusterrolloutschedulespec-namespaceselector"><td><code>namespaceSelector</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#labelselector-v1-meta"><code>LabelSelector</code></a>
</td>
<td>NamespaceSelector is a label selector to match namespaces.
If empty, applies to all namespaces.</td>
</tr>
<tr id="clusterrolloutschedulespec-rules"><td><code>rules</code>
      
<br/>
<a href="#schedulerule"><code>[]ScheduleRule</code></a>
</td>
<td>Rules is a list of schedule rules.
The schedule is active if ANY rule matches the current time/date.</td>
</tr>
<tr id="clusterrolloutschedulespec-timezone"><td><code>timezone</code>
      
<br/>
<code>string</code>
</td>
<td>Timezone is the IANA timezone for the schedule (e.g., "America/New_York").
Defaults to "UTC" if not specified.</td>
</tr>
<tr id="clusterrolloutschedulespec-action"><td><code>action</code>
      
<br/>
<a href="#rolloutscheduleaction"><code>RolloutScheduleAction</code></a>
</td>
<td>Action defines what to do when the schedule is active.
- "Allow": Gate passes when active, blocks when inactive
- "Deny": Gate blocks when active, passes when inactive</td>
</tr>
</tbody>
</table>


#### ClusterRolloutScheduleStatus     {#clusterrolloutschedulestatus}



**Appears in:**

- [ClusterRolloutSchedule](#clusterrolloutschedule)


ClusterRolloutScheduleStatus defines the observed state of ClusterRolloutSchedule.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="clusterrolloutschedulestatus-active"><td><code>active</code>
      
<br/>
<code>bool</code>
</td>
<td>Active indicates if the schedule is currently active (any rule matches).</td>
</tr>
<tr id="clusterrolloutschedulestatus-activerules"><td><code>activeRules</code>
      
<br/>
<code>[]string</code>
</td>
<td>ActiveRules is a list of rule names that are currently active.</td>
</tr>
<tr id="clusterrolloutschedulestatus-nexttransition"><td><code>nextTransition</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>NextTransition is the timestamp when the active state will next change.</td>
</tr>
<tr id="clusterrolloutschedulestatus-managedgates"><td><code>managedGates</code>
      
<br/>
<code>[]string</code>
</td>
<td>ManagedGates is a list of RolloutGate names being managed by this schedule.
Format: "namespace/name"</td>
</tr>
<tr id="clusterrolloutschedulestatus-matchingrollouts"><td><code>matchingRollouts</code>
      
<br/>
<code>int</code>
</td>
<td>MatchingRollouts is the count of rollouts currently matched by the selectors.</td>
</tr>
<tr id="clusterrolloutschedulestatus-conditions"><td><code>conditions</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#condition-v1-meta"><code>[]Condition</code></a>
</td>
<td>Conditions represents the current state of the schedule.</td>
</tr>
</tbody>
</table>


#### DateRange     {#daterange}



**Appears in:**

- [ScheduleRule](#schedulerule)


DateRange represents a date range.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="daterange-start"><td><code>start</code>
      
<br/>
<code>string</code>
</td>
<td>Start date in YYYY-MM-DD format</td>
</tr>
<tr id="daterange-end"><td><code>end</code>
      
<br/>
<code>string</code>
</td>
<td>End date in YYYY-MM-DD format</td>
</tr>
</tbody>
</table>


#### DayOfWeek     {#dayofweek}


(Alias of `string`)

**Appears in:**

- [ScheduleRule](#schedulerule)


DayOfWeek represents a day of the week.




#### DependencyBreak     {#dependencybreak}



**Appears in:**

- [RollbackSelection](#rollbackselection)

- [SkippedRollbackTarget](#skippedrollbacktarget)


DependencyBreak is one dependency a rollback target would break.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="dependencybreak-kind"><td><code>kind</code>
      
<br/>
<code>string</code>
</td>
<td>Kind is ConsumerRequires (the target does not serve what a running consumer
needs) or TargetRequires (the target needs a contract version its provider
does not serve now).</td>
</tr>
<tr id="dependencybreak-rollout"><td><code>rollout</code>
      
<br/>
<code>string</code>
</td>
<td>Rollout and Namespace name the other side: the consumer (ConsumerRequires)
or the provider (TargetRequires).</td>
</tr>
<tr id="dependencybreak-namespace"><td><code>namespace</code>
      
<br/>
<code>string</code>
</td>
<td></td>
</tr>
<tr id="dependencybreak-dependency"><td><code>dependency</code>
      
<br/>
<code>string</code>
</td>
<td>Dependency is the RolloutDependency; it lives in the consumer's namespace.</td>
</tr>
<tr id="dependencybreak-contract"><td><code>contract</code>
      
<br/>
<code>string</code>
</td>
<td>Contract is the contract name the dependency gates on.</td>
</tr>
<tr id="dependencybreak-requires"><td><code>requires</code>
      
<br/>
<code>string</code>
</td>
<td>Requires is the constraint, verbatim. Empty when it could not be read.</td>
</tr>
<tr id="dependencybreak-version"><td><code>version</code>
      
<br/>
<code>string</code>
</td>
<td>Version is, for ConsumerRequires, the consumer's running build (its OCI
version, else its tag); for TargetRequires, the contract version the
provider serves now (empty when unknown).</td>
</tr>
<tr id="dependencybreak-reason"><td><code>reason</code>
      
<br/>
<code>string</code>
</td>
<td>Reason is ConstraintNotSatisfied, RequirementUnreadable, InvalidVersion or
ProviderVersionUnknown.</td>
</tr>
<tr id="dependencybreak-deploykind"><td><code>deployKind</code>
      
<br/>
<a href="#deploykind"><code>DeployKind</code></a>
</td>
<td>DeployKind is how the consumer's running build was deployed (ConsumerRequires
only), so a build deployed by hand can be said so.</td>
</tr>
<tr id="dependencybreak-allowed"><td><code>allowed</code>
      
<br/>
<code>bool</code>
</td>
<td>Allowed is true when the edge allows rolling back under this consumer
(providerRollback is Allow or unset), so this break does not stop the rollback.
Only an unreadable requirement of a target is ever Allowed for TargetRequires.</td>
</tr>
</tbody>
</table>


#### DeployKind     {#deploykind}


(Alias of `string`)

**Appears in:**

- [DependencyBreak](#dependencybreak)

- [DeploymentHistoryEntry](#deploymenthistoryentry)


DeployKind says what caused a deploy, so automation can tell its own deploys
from a person's.




#### DeploymentHistoryEntry     {#deploymenthistoryentry}



**Appears in:**

- [RolloutStatus](#rolloutstatus)


DeploymentHistoryEntry represents a single entry in the deployment history.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="deploymenthistoryentry-id"><td><code>id</code>
      
<br/>
<code>int64</code>
</td>
<td>ID is a unique auto-incrementing identifier for this history entry.</td>
</tr>
<tr id="deploymenthistoryentry-version"><td><code>version</code>
      
<br/>
<a href="#versioninfo"><code>VersionInfo</code></a>
</td>
<td>Version is the version information that was deployed.</td>
</tr>
<tr id="deploymenthistoryentry-timestamp"><td><code>timestamp</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>Timestamp is the time when the deployment occurred.</td>
</tr>
<tr id="deploymenthistoryentry-message"><td><code>message</code>
      
<br/>
<code>string</code>
</td>
<td>Message provides a descriptive message about this deployment entry
This field contains human-readable information about the deployment context.
For automatic deployments, it includes information about gate bypass and failed bake unblock.
For manual deployments (when wantedVersion is specified), it can contain a custom message
provided via the "rollout.kuberik.com/deploy-message" annotation, or defaults to "Manual deployment".</td>
</tr>
<tr id="deploymenthistoryentry-triggeredby"><td><code>triggeredBy</code>
      
<br/>
<a href="#triggeredbyinfo"><code>TriggeredByInfo</code></a>
</td>
<td>TriggeredBy indicates what triggered this deployment.
Kind can be "User" for manual deployments triggered by a user, or "System" for automatic deployments.
Name contains the name of the user or system that triggered the deployment.
For user-triggered deployments, this is extracted from the "rollout.kuberik.com/deploy-user" annotation.
For system-triggered deployments, this is typically "rollout-controller".</td>
</tr>
<tr id="deploymenthistoryentry-bakestatus"><td><code>bakeStatus</code>
      
<br/>
<code>string</code>
</td>
<td>BakeStatus tracks the bake state for this deployment (e.g., None, InProgress, Succeeded, Failed, Cancelled)
The bake process ensures that the deployment is stable and healthy before marking as successful.</td>
</tr>
<tr id="deploymenthistoryentry-bakestatusmessage"><td><code>bakeStatusMessage</code>
      
<br/>
<code>string</code>
</td>
<td>BakeStatusMessage provides details about the bake state for this deployment
This field contains human-readable information about why the bake status is what it is.</td>
</tr>
<tr id="deploymenthistoryentry-bakestarttime"><td><code>bakeStartTime</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>BakeStartTime is the time when the bake period started for this deployment
This is when the rollout controller began monitoring the deployment for stability.</td>
</tr>
<tr id="deploymenthistoryentry-bakeholdstarttime"><td><code>bakeHoldStartTime</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>BakeHoldStartTime is when the bake clock was stopped because a selected
health check was not Healthy. It is nil while the bake clock is running.</td>
</tr>
<tr id="deploymenthistoryentry-bakeheldduration"><td><code>bakeHeldDuration</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#duration-v1-meta"><code>Duration</code></a>
</td>
<td>BakeHeldDuration is the total time the bake clock was stopped, excluding
the hold in progress (see BakeHoldStartTime). Held time does not count
toward the bake time.</td>
</tr>
<tr id="deploymenthistoryentry-bakeendtime"><td><code>bakeEndTime</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>BakeEndTime is the time when the bake period ended for this deployment
This is when the bake process completed (either successfully or with failure).</td>
</tr>
<tr id="deploymenthistoryentry-failedhealthchecks"><td><code>failedHealthChecks</code>
      
<br/>
<a href="#failedhealthcheck"><code>[]FailedHealthCheck</code></a>
</td>
<td>FailedHealthChecks contains all health checks that failed during bake.
This field is populated when bake fails due to health check errors.</td>
</tr>
<tr id="deploymenthistoryentry-lastretrytimestamp"><td><code>lastRetryTimestamp</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>LastRetryTimestamp is the time when a retry was most recently requested for this deployment.
When set, downstream controllers (health checks, kruise rollout step gates) use this as a
cutoff: stale failure conditions with LastTransitionTime older than LastRetryTimestamp are
ignored as they reflect the pre-retry state.</td>
</tr>
<tr id="deploymenthistoryentry-approval"><td><code>approval</code>
      
<br/>
<a href="#approvalrecord"><code>ApprovalRecord</code></a>
</td>
<td>Approval names the RolloutApproval that let this build through an
approval gate. Nil when no approval gate applied, or when gates were bypassed.</td>
</tr>
<tr id="deploymenthistoryentry-deploykind"><td><code>deployKind</code>
      
<br/>
<a href="#deploykind"><code>DeployKind</code></a>
</td>
<td>DeployKind is what caused this deploy. Entries written before it existed
have none and are never rolled back to or from automatically.</td>
</tr>
<tr id="deploymenthistoryentry-rollbackof"><td><code>rollbackOf</code>
      
<br/>
<code>int64</code>
</td>
<td>RollbackOf is the ID of the history entry this deploy rolled back.</td>
</tr>
<tr id="deploymenthistoryentry-autorollback"><td><code>autoRollback</code>
      
<br/>
<a href="#rollbackselection"><code>RollbackSelection</code></a>
</td>
<td>AutoRollback records how the target of an automatic rollback was chosen
against the dependencies (on the rollback entry), or what stopped a rollback
(on the failed entry).</td>
</tr>
</tbody>
</table>


#### FailedHealthCheck     {#failedhealthcheck}



**Appears in:**

- [DeploymentHistoryEntry](#deploymenthistoryentry)


FailedHealthCheck represents a health check that failed during bake.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="failedhealthcheck-name"><td><code>name</code>
      
<br/>
<code>string</code>
</td>
<td>Name is the name of the health check.</td>
</tr>
<tr id="failedhealthcheck-namespace"><td><code>namespace</code>
      
<br/>
<code>string</code>
</td>
<td>Namespace is the namespace of the health check.</td>
</tr>
<tr id="failedhealthcheck-message"><td><code>message</code>
      
<br/>
<code>string</code>
</td>
<td>Message is the error message from the health check.</td>
</tr>
<tr id="failedhealthcheck-observations"><td><code>observations</code>
      
<br/>
<a href="#healthcheckobservation"><code>[]HealthCheckObservation</code></a>
</td>
<td>Observations is a snapshot of the health check's status.observations taken
when the failure was recorded. It is not updated afterwards, so the figure
survives the health check recovering.</td>
</tr>
<tr id="failedhealthcheck-class"><td><code>class</code>
      
<br/>
<code>string</code>
</td>
<td>Class is the health check's spec.class.</td>
</tr>
<tr id="failedhealthcheck-failures"><td><code>failures</code>
      
<br/>
<a href="#failureverdict"><code>[]FailureVerdict</code></a>
</td>
<td>Failures lists what failed in this check, each with the decision it led to.</td>
</tr>
</tbody>
</table>


#### FailureKind     {#failurekind}


(Alias of `string`)

**Appears in:**

- [FailureVerdict](#failureverdict)

- [HealthCheckFailure](#healthcheckfailure)


FailureKind classifies why a health check failed. It is a display hint only:
it never decides whether a Rollout rolls back (severity does).




#### FailureSeverity     {#failureseverity}


(Alias of `string`)

**Appears in:**

- [FailureVerdict](#failureverdict)

- [HealthCheckFailure](#healthcheckfailure)


FailureSeverity is how severe a failure is. A Rollout's
spec.autoRollback.severity is the lowest severity that rolls it back.




#### FailureVerdict     {#failureverdict}



**Appears in:**

- [FailedHealthCheck](#failedhealthcheck)


FailureVerdict is one failure of a health check and whether it rolls back.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="failureverdict-source"><td><code>source</code>
      
<br/>
<code>string</code>
</td>
<td>Source names what failed.</td>
</tr>
<tr id="failureverdict-kind"><td><code>kind</code>
      
<br/>
<a href="#failurekind"><code>FailureKind</code></a>
</td>
<td>Kind classifies the failure. Display only.</td>
</tr>
<tr id="failureverdict-severity"><td><code>severity</code>
      
<br/>
<a href="#failureseverity"><code>FailureSeverity</code></a>
</td>
<td>Severity is the failure's resolved severity: the source object's
kuberik.com/severity annotation, else the HealthCheck's, else Critical.</td>
</tr>
<tr id="failureverdict-reason"><td><code>reason</code>
      
<br/>
<code>string</code>
</td>
<td>Reason is the machine reason.</td>
</tr>
<tr id="failureverdict-message"><td><code>message</code>
      
<br/>
<code>string</code>
</td>
<td>Message is one line of detail.</td>
</tr>
<tr id="failureverdict-rollsback"><td><code>rollsBack</code>
      
<br/>
<code>bool</code>
</td>
<td>RollsBack is true when this failure triggers an automatic rollback.</td>
</tr>
<tr id="failureverdict-why"><td><code>why</code>
      
<br/>
<code>string</code>
</td>
<td>Why is the rule that decided: AtOrAboveThreshold (severity reaches the
Rollout's autoRollback.severity), BelowThreshold, CheckErrorNever (a check
that fails to run never rolls back) or PredatesDeploy (first seen before this
deploy started, so not attributed to it).</td>
</tr>
</tbody>
</table>


#### GateDirection     {#gatedirection}


(Alias of `string`)

**Appears in:**

- [RolloutGateSpec](#rolloutgatespec)


GateDirection is a kind of move a RolloutGate can decide.




#### HealthCheckFailure     {#healthcheckfailure}



**Appears in:**

- [HealthCheckStatus](#healthcheckstatus)


HealthCheckFailure is one thing that failed, with its kind. Like
lastErrorTime it is a witness: it stays after the source recovers and is
cleared only by the reset at the next deploy or retry.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="healthcheckfailure-source"><td><code>source</code>
      
<br/>
<code>string</code>
</td>
<td>Source names what failed, e.g. "RolloutTest ns/name" or "Kustomization ns/name".</td>
</tr>
<tr id="healthcheckfailure-kind"><td><code>kind</code>
      
<br/>
<a href="#failurekind"><code>FailureKind</code></a>
</td>
<td>Kind classifies the failure. Display only; it does not decide rollbacks.</td>
</tr>
<tr id="healthcheckfailure-severity"><td><code>severity</code>
      
<br/>
<a href="#failureseverity"><code>FailureSeverity</code></a>
</td>
<td>Severity is how severe this failure is: Critical or Warning. Providers that
are not the kustomization check fill it from their own signal: the
Prometheus alert's "severity" label (warning = Warning; critical, missing
or anything else = Critical), Datadog monitor priority and incident
severity (P1/P2 and SEV-1/SEV-2 = Critical, P3-P5 and SEV-3-SEV-5 =
Warning, unset = Critical). A kuberik.com/severity annotation on the
HealthCheck overrides the provider's value. Empty means unmarked: the
HealthCheck's annotation applies, else Critical.</td>
</tr>
<tr id="healthcheckfailure-reason"><td><code>reason</code>
      
<br/>
<code>string</code>
</td>
<td>Reason is the machine reason (RolloutTestFailed, JobFailed,
ProgressDeadlineExceeded, BuildFailed, ...).</td>
</tr>
<tr id="healthcheckfailure-message"><td><code>message</code>
      
<br/>
<code>string</code>
</td>
<td>Message is one line of detail.</td>
</tr>
<tr id="healthcheckfailure-firstseentime"><td><code>firstSeenTime</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>FirstSeenTime is when this source and kind were first recorded as failing.</td>
</tr>
</tbody>
</table>


#### HealthCheckObservation     {#healthcheckobservation}



**Appears in:**

- [FailedHealthCheck](#failedhealthcheck)

- [HealthCheckStatus](#healthcheckstatus)


HealthCheckObservation is one typed fact a health check evaluated.
Numeric fields are decimal strings (e.g. "8.2", "0.082") so no precision is lost
and the CRD stays float-free.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="healthcheckobservation-name"><td><code>name</code>
      
<br/>
<code>string</code>
</td>
<td>Name of the observed quantity, shown as the label ("error rate", "p99 latency").</td>
</tr>
<tr id="healthcheckobservation-kind"><td><code>kind</code>
      
<br/>
<a href="#healthcheckobservationkind"><code>HealthCheckObservationKind</code></a>
</td>
<td>Kind picks the drawing: Threshold (value vs limit), Ratio (value of total),
Count (value), State (no number; label only).</td>
</tr>
<tr id="healthcheckobservation-value"><td><code>value</code>
      
<br/>
<code>string</code>
</td>
<td>Value is the observed number, as a decimal string.</td>
</tr>
<tr id="healthcheckobservation-limit"><td><code>limit</code>
      
<br/>
<code>string</code>
</td>
<td>Limit is the boundary for a Threshold observation, as a decimal string.</td>
</tr>
<tr id="healthcheckobservation-total"><td><code>total</code>
      
<br/>
<code>string</code>
</td>
<td>Total is the denominator for a Ratio observation, as a decimal string.</td>
</tr>
<tr id="healthcheckobservation-direction"><td><code>direction</code>
      
<br/>
<a href="#healthcheckobservationdirection"><code>HealthCheckObservationDirection</code></a>
</td>
<td>Direction, for Threshold: Above is bad when value &gt; limit; Below is bad when value &lt; limit.</td>
</tr>
<tr id="healthcheckobservation-unit"><td><code>unit</code>
      
<br/>
<code>string</code>
</td>
<td>Unit of the numbers: Percent (a ratio 0..1), Milliseconds, Seconds, Count, or free text.</td>
</tr>
<tr id="healthcheckobservation-window"><td><code>window</code>
      
<br/>
<code>string</code>
</td>
<td>Window the observation covers, e.g. "5m".</td>
</tr>
<tr id="healthcheckobservation-message"><td><code>message</code>
      
<br/>
<code>string</code>
</td>
<td>Message says what this observation is about when Name alone does not: the
failing resource's status message, the alert's identifying labels, the
monitor's alerting groups. One line of plain text. Consumers show it
verbatim and never parse it.</td>
</tr>
<tr id="healthcheckobservation-healthy"><td><code>healthy</code>
      
<br/>
<code>bool</code>
</td>
<td>Healthy says whether this observation alone is within bounds, so a consumer
can mark the offending one when several are listed.</td>
</tr>
<tr id="healthcheckobservation-observedtime"><td><code>observedTime</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>ObservedTime is when the provider last evaluated this observation.</td>
</tr>
</tbody>
</table>


#### HealthCheckObservationDirection     {#healthcheckobservationdirection}


(Alias of `string`)

**Appears in:**

- [HealthCheckObservation](#healthcheckobservation)


HealthCheckObservationDirection says which side of a Threshold limit is bad.




#### HealthCheckObservationKind     {#healthcheckobservationkind}


(Alias of `string`)

**Appears in:**

- [HealthCheckObservation](#healthcheckobservation)


HealthCheckObservationKind selects how an observation is drawn.




#### HealthCheckSelectorConfig     {#healthcheckselectorconfig}



**Appears in:**

- [RolloutSpec](#rolloutspec)


HealthCheckSelectorConfig defines how to select HealthChecks for a rollout.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="healthcheckselectorconfig-selector"><td><code>selector</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#labelselector-v1-meta"><code>LabelSelector</code></a>
</td>
<td>Selector specifies the label selector for matching HealthChecks</td>
</tr>
<tr id="healthcheckselectorconfig-namespaceselector"><td><code>namespaceSelector</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#labelselector-v1-meta"><code>LabelSelector</code></a>
</td>
<td>NamespaceSelector specifies the namespace selector for matching HealthChecks
If not specified, only HealthChecks in the same namespace as the Rollout will be considered</td>
</tr>
</tbody>
</table>


#### HealthCheckSpec     {#healthcheckspec}



**Appears in:**

- [HealthCheck](#healthcheck)


HealthCheckSpec defines the desired state of HealthCheck.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="healthcheckspec-class"><td><code>class</code>
      
<br/>
<code>string</code>
</td>
<td>Class specifies the type of health check (e.g., 'kustomization')</td>
</tr>
</tbody>
</table>


#### HealthCheckStatus     {#healthcheckstatus}



**Appears in:**

- [HealthCheck](#healthcheck)


HealthCheckStatus defines the observed state of HealthCheck.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="healthcheckstatus-status"><td><code>status</code>
      
<br/>
<a href="#healthstatus"><code>HealthStatus</code></a>
</td>
<td>Status indicates the health state of the check (e.g., 'Healthy', 'Unhealthy', 'Pending')</td>
</tr>
<tr id="healthcheckstatus-lasterrortime"><td><code>lastErrorTime</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>LastErrorTime is the timestamp of the most recent error state</td>
</tr>
<tr id="healthcheckstatus-message"><td><code>message</code>
      
<br/>
<code>string</code>
</td>
<td>Message provides additional details about the health status</td>
</tr>
<tr id="healthcheckstatus-lastchangetime"><td><code>lastChangeTime</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>LastChangeTime is the timestamp when the health status last changed</td>
</tr>
<tr id="healthcheckstatus-observations"><td><code>observations</code>
      
<br/>
<a href="#healthcheckobservation"><code>[]HealthCheckObservation</code></a>
</td>
<td>Observations are the facts the check last evaluated, most important first.
Consumers (the dashboard) draw the first one as the headline figure; Message
stays the human sentence. Providers may leave this empty.</td>
</tr>
<tr id="healthcheckstatus-failures"><td><code>failures</code>
      
<br/>
<a href="#healthcheckfailure"><code>[]HealthCheckFailure</code></a>
</td>
<td>Failures is the witness of what failed, by source and kind. Entries are
added when a source fails and kept after it recovers; the reset at a new
deploy or retry clears them together with lastErrorTime.</td>
</tr>
<tr id="healthcheckstatus-failuresdeferred"><td><code>failuresDeferred</code>
      
<br/>
<code>bool</code>
</td>
<td>FailuresDeferred says the check is Unhealthy for a reason other sources
report (for example a Kruise Rollout left to its RolloutTests), so an empty
failures list does not yet mean the failure is unclassified. A Rollout with
automatic rollback enabled waits up to 2 minutes, from when it starts
waiting, for those sources to report before it treats the failure as
unclassified. Like failures it is a witness: set by the check, cleared only
by the reset at a new deploy or retry.</td>
</tr>
</tbody>
</table>


#### HealthStatus     {#healthstatus}


(Alias of `string`)

**Appears in:**

- [HealthCheckStatus](#healthcheckstatus)






#### ProviderRollbackPolicy     {#providerrollbackpolicy}


(Alias of `string`)

**Appears in:**

- [RolloutDependencySpec](#rolloutdependencyspec)


ProviderRollbackPolicy says what an automatic rollback of a provider may do
to a consumer that depends on it.




#### ProviderRolloutReference     {#providerrolloutreference}



**Appears in:**

- [RolloutDependencySpec](#rolloutdependencyspec)


ProviderRolloutReference identifies the Rollout that provides a contract.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="providerrolloutreference-name"><td><code>name</code>
      
<br/>
<code>string</code>
</td>
<td>Name is the name of the providing Rollout.</td>
</tr>
<tr id="providerrolloutreference-namespace"><td><code>namespace</code>
      
<br/>
<code>string</code>
</td>
<td>Namespace is the namespace of the providing Rollout.
Defaults to the namespace of the RolloutDependency.</td>
</tr>
</tbody>
</table>


#### ReleaseCandidate     {#releasecandidate}



**Appears in:**

- [RolloutStatus](#rolloutstatus)


ReleaseCandidate is a release the Rollout could deploy next. It is
deliberately lean: full release metadata (digest, revision, version,
requires) lives in the ReleaseSlice catalogue and in history entries.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="releasecandidate-tag"><td><code>tag</code>
      
<br/>
<code>string</code>
</td>
<td>Tag is the release tag.</td>
</tr>
<tr id="releasecandidate-created"><td><code>created</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>Created is the release creation time.</td>
</tr>
<tr id="releasecandidate-firstseen"><td><code>firstSeen</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>FirstSeen is when the catalogue first admitted this release.</td>
</tr>
<tr id="releasecandidate-gated"><td><code>gated</code>
      
<br/>
<code>bool</code>
</td>
<td>Gated is true when the release passes every gate.</td>
</tr>
<tr id="releasecandidate-blockedby"><td><code>blockedBy</code>
      
<br/>
<code>[]string</code>
</td>
<td>BlockedBy lists the gates that do not let this release through.</td>
</tr>
<tr id="releasecandidate-failedbake"><td><code>failedBake</code>
      
<br/>
<code>bool</code>
</td>
<td>FailedBake is true when this Rollout's newest deploy of the release failed
its bake. Automatic selection skips it until someone names the build
(spec.wantedVersion, force-deploy or bypass-gates).</td>
</tr>
</tbody>
</table>


#### ReleaseSourceReference     {#releasesourcereference}



**Appears in:**

- [RolloutSpec](#rolloutspec)


ReleaseSourceReference names a release source in the Rollout's namespace.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="releasesourcereference-kind"><td><code>kind</code>
      
<br/>
<code>string</code>
</td>
<td>Kind of the source. Defaults to OCIReleaseSource, only so that Rollouts
written before this field existed keep working; the default is removed
together with the deprecated ReleaseSource kind.</td>
</tr>
<tr id="releasesourcereference-name"><td><code>name</code>
      
<br/>
<code>string</code>
</td>
<td>Name of the source.</td>
</tr>
</tbody>
</table>


#### ReleaseSourceStatusRef     {#releasesourcestatusref}



**Appears in:**

- [RolloutStatus](#rolloutstatus)


ReleaseSourceStatusRef is a Rollout's view of its release source.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="releasesourcestatusref-kind"><td><code>kind</code>
      
<br/>
<code>string</code>
</td>
<td>Kind of the source the releases were read from: the kind actually
resolved. It is ReleaseSource while a Rollout naming an OCIReleaseSource
still reads the deprecated kind of the same name.</td>
</tr>
<tr id="releasesourcestatusref-name"><td><code>name</code>
      
<br/>
<code>string</code>
</td>
<td>Name of the source.</td>
</tr>
<tr id="releasesourcestatusref-ready"><td><code>ready</code>
      
<br/>
<code>bool</code>
</td>
<td>Ready mirrors the source's Ready condition.</td>
</tr>
<tr id="releasesourcestatusref-count"><td><code>count</code>
      
<br/>
<code>int32</code>
</td>
<td>Count is the number of releases in the catalogue.</td>
</tr>
<tr id="releasesourcestatusref-newest"><td><code>newest</code>
      
<br/>
<code>string</code>
</td>
<td>Newest is the tag of the newest release in the catalogue.</td>
</tr>
<tr id="releasesourcestatusref-observedat"><td><code>observedAt</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>ObservedAt is when name, ready, count or newest last changed.</td>
</tr>
</tbody>
</table>


#### RollbackSelection     {#rollbackselection}



**Appears in:**

- [AutoRollbackStatus](#autorollbackstatus)

- [DeploymentHistoryEntry](#deploymenthistoryentry)


RollbackSelection is how an automatic rollback target was chosen against the
dependencies.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rollbackselection-usualtarget"><td><code>usualTarget</code>
      
<br/>
<code>string</code>
</td>
<td>UsualTarget is the newest earlier good build before dependency checks (tag).
Empty when there is none.</td>
</tr>
<tr id="rollbackselection-target"><td><code>target</code>
      
<br/>
<code>string</code>
</td>
<td>Target is the build chosen (tag): the newest earlier good build that breaks no
blocking dependency. Empty when there is none.</td>
</tr>
<tr id="rollbackselection-skipped"><td><code>skipped</code>
      
<br/>
<a href="#skippedrollbacktarget"><code>[]SkippedRollbackTarget</code></a>
</td>
<td>Skipped lists the earlier good builds passed over, newest first.</td>
</tr>
<tr id="rollbackselection-blockedby"><td><code>blockedBy</code>
      
<br/>
<a href="#dependencybreak"><code>[]DependencyBreak</code></a>
</td>
<td>BlockedBy is, when Target is empty, what the usual target would break.</td>
</tr>
<tr id="rollbackselection-allowed"><td><code>allowed</code>
      
<br/>
<a href="#dependencybreak"><code>[]DependencyBreak</code></a>
</td>
<td>Allowed lists running consumers that Target breaks but whose edge allows it.</td>
</tr>
</tbody>
</table>


#### RollbackSeverity     {#rollbackseverity}


(Alias of `string`)

**Appears in:**

- [AutoRollbackSpec](#autorollbackspec)


RollbackSeverity is the lowest failure severity that rolls a Rollout back.
It takes the same values as a failure's severity.




#### RolloutApprovalSpec     {#rolloutapprovalspec}



**Appears in:**

- [RolloutApproval](#rolloutapproval)


RolloutApprovalSpec defines the desired state of RolloutApproval

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rolloutapprovalspec-rolloutref"><td><code>rolloutRef</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#localobjectreference-v1-core"><code>LocalObjectReference</code></a>
</td>
<td>RolloutRef names the Rollout, in this object's namespace, that the approval is for.</td>
</tr>
<tr id="rolloutapprovalspec-version"><td><code>version</code>
      
<br/>
<code>string</code>
</td>
<td>Version is the tag of the release candidate being approved. It is matched
against releaseCandidates[].tag. It may name a version that does not exist yet.</td>
</tr>
</tbody>
</table>


#### RolloutDependencySpec     {#rolloutdependencyspec}



**Appears in:**

- [RolloutDependency](#rolloutdependency)


RolloutDependencySpec defines the desired state of RolloutDependency.<br/><br/>A RolloutDependency gates a consumer Rollout on the deployed contract version
of a provider Rollout. Each release candidate of the consumer declares what it
requires of the contract via a <code>com.kuberik.rollout.requires.&lt;contract&gt;</code> OCI
annotation. A candidate is admitted only once the provider has successfully
deployed a release whose own contract version
(org.opencontainers.image.version) satisfies that constraint. The result is a
topological rollout: providers advance before the consumers that depend on
them.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rolloutdependencyspec-rolloutref"><td><code>rolloutRef</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#localobjectreference-v1-core"><code>LocalObjectReference</code></a>
</td>
<td>RolloutRef references the consumer Rollout that this dependency gates.
The Rollout must live in the same namespace as this RolloutDependency.<br/><br/>The name is validated here because corev1.LocalObjectReference defaults it
to the empty string, which would otherwise be admitted and then fail every
lookup.</td>
</tr>
<tr id="rolloutdependencyspec-providerref"><td><code>providerRef</code>
      
<br/>
<a href="#providerrolloutreference"><code>ProviderRolloutReference</code></a>
</td>
<td>ProviderRef references the Rollout that provides the contract.</td>
</tr>
<tr id="rolloutdependencyspec-contract"><td><code>contract</code>
      
<br/>
<code>string</code>
</td>
<td>Contract is the contract name matched against the consumer's
<code>com.kuberik.rollout.requires.&lt;contract&gt;</code> annotations.
Defaults to the name of the provider Rollout.</td>
</tr>
<tr id="rolloutdependencyspec-providerrollback"><td><code>providerRollback</code>
      
<br/>
<a href="#providerrollbackpolicy"><code>ProviderRollbackPolicy</code></a>
</td>
<td>ProviderRollback says what an automatic rollback of the provider may do
to this consumer. Allow (the default) rolls the provider back even when the
consumer's running build requires more of the contract than the target
serves. Block never rolls the provider back below what that build requires.</td>
</tr>
</tbody>
</table>


#### RolloutDependencyStatus     {#rolloutdependencystatus}



**Appears in:**

- [RolloutDependency](#rolloutdependency)


RolloutDependencyStatus defines the observed state of RolloutDependency.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rolloutdependencystatus-conditions"><td><code>conditions</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#condition-v1-meta"><code>[]Condition</code></a>
</td>
<td>conditions represent the current state of the RolloutDependency resource.<br/><br/>Condition types:
- "Ready": the dependency was evaluated and its gate is in sync
- "Satisfied": no release the consumer could deploy next is held back by
  this dependency</td>
</tr>
<tr id="rolloutdependencystatus-providedversion"><td><code>providedVersion</code>
      
<br/>
<code>string</code>
</td>
<td>ProvidedVersion is the contract version currently deployed by the provider
Rollout, taken from the OCI version annotation of its deployed release with
the numeric per-build ordinal stripped. A real pre-release identifier
("2.0.0-alpha.1") is preserved, because it means the triple has not
shipped.</td>
</tr>
<tr id="rolloutdependencystatus-providedtag"><td><code>providedTag</code>
      
<br/>
<code>string</code>
</td>
<td>ProvidedTag is the image tag of the provider release that ProvidedVersion
was read from.</td>
</tr>
<tr id="rolloutdependencystatus-admittedversions"><td><code>admittedVersions</code>
      
<br/>
<code>[]string</code>
</td>
<td>AdmittedVersions lists the consumer release candidate tags admitted by this
dependency. This is the allow list published to the managed RolloutGate.
Named for symmetry with RolloutGate.allowedVersions, which also holds tags.
Capped at the newest entries; see maxPublishedReleases.</td>
</tr>
<tr id="rolloutdependencystatus-blockedreleases"><td><code>blockedReleases</code>
      
<br/>
<a href="#blockedrelease"><code>[]BlockedRelease</code></a>
</td>
<td>BlockedReleases lists the consumer release candidates held back by this
dependency, with the constraint each places on the contract.
Capped at the newest entries; see maxPublishedReleases.</td>
</tr>
<tr id="rolloutdependencystatus-gatename"><td><code>gateName</code>
      
<br/>
<code>string</code>
</td>
<td>GateName is the name of the RolloutGate managed by this dependency.</td>
</tr>
</tbody>
</table>


#### RolloutGateSpec     {#rolloutgatespec}



**Appears in:**

- [RolloutGate](#rolloutgate)


RolloutGateSpec defines the desired state of RolloutGate.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rolloutgatespec-rolloutref"><td><code>rolloutRef</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#localobjectreference-v1-core"><code>LocalObjectReference</code></a>
</td>
<td></td>
</tr>
<tr id="rolloutgatespec-passing"><td><code>passing</code>
      
<br/>
<code>bool</code>
</td>
<td>Passing is true if the RolloutGate is passing.</td>
</tr>
<tr id="rolloutgatespec-allowedversions"><td><code>allowedVersions</code>
      
<br/>
<code>[]string</code>
</td>
<td>AllowedVersions is a list of versions that Rollout can be updated to.</td>
</tr>
<tr id="rolloutgatespec-appliesto"><td><code>appliesTo</code>
      
<br/>
<a href="#gatedirection"><code>[]GateDirection</code></a>
</td>
<td>AppliesTo says which moves the gate decides: Deploy (moving forward to a
new release, the only direction before this field existed) and/or Rollback
(an automatic rollback to an earlier build). Unset means Deploy only, so
existing gates are unchanged. A gate that does not list Deploy is ignored
when the Rollout picks its next release.</td>
</tr>
</tbody>
</table>


#### RolloutGateStatus     {#rolloutgatestatus}



**Appears in:**

- [RolloutGate](#rolloutgate)


RolloutGateStatus defines the observed state of RolloutGate.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rolloutgatestatus-lasthandledrefresh"><td><code>lastHandledRefresh</code>
      
<br/>
<code>string</code>
</td>
<td>LastHandledRefresh is the refresh request the gate's controller last
answered: the value of the kuberik.com/refresh-requested annotation it had
re-evaluated the gate for. Before an automatic rollback the Rollout asks every
gate that carries the kuberik.com/gate-controller label and applies to
Rollback to refresh, and waits until this field echoes the request.</td>
</tr>
</tbody>
</table>


#### RolloutGateStatusSummary     {#rolloutgatestatussummary}



**Appears in:**

- [RolloutStatus](#rolloutstatus)


RolloutGateStatusSummary summarizes the status of a gate relevant to this rollout.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rolloutgatestatussummary-name"><td><code>name</code>
      
<br/>
<code>string</code>
</td>
<td>Name is the name of the gate.</td>
</tr>
<tr id="rolloutgatestatussummary-passing"><td><code>passing</code>
      
<br/>
<code>bool</code>
</td>
<td>Passing is true if the gate is passing, false if it is blocking.</td>
</tr>
<tr id="rolloutgatestatussummary-allowedversions"><td><code>allowedVersions</code>
      
<br/>
<code>[]string</code>
</td>
<td>AllowedVersions is a list of versions that are allowed by the gate.</td>
</tr>
<tr id="rolloutgatestatussummary-message"><td><code>message</code>
      
<br/>
<code>string</code>
</td>
<td>Message is a message describing the status of the gate.</td>
</tr>
<tr id="rolloutgatestatussummary-bypassgates"><td><code>bypassGates</code>
      
<br/>
<code>bool</code>
</td>
<td>BypassGates indicates whether this gate was bypassed for the current deployment.
With the rollout.kuberik.com/bypass-gates-only annotation, only the listed
gates are marked.</td>
</tr>
</tbody>
</table>


#### RolloutScheduleAction     {#rolloutscheduleaction}


(Alias of `string`)

**Appears in:**

- [ClusterRolloutScheduleSpec](#clusterrolloutschedulespec)

- [RolloutScheduleSpec](#rolloutschedulespec)


RolloutScheduleAction defines the action to take when the schedule is active.




#### RolloutScheduleSpec     {#rolloutschedulespec}



**Appears in:**

- [RolloutSchedule](#rolloutschedule)


RolloutScheduleSpec defines the desired state of RolloutSchedule.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rolloutschedulespec-rolloutselector"><td><code>rolloutSelector</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#labelselector-v1-meta"><code>LabelSelector</code></a>
</td>
<td>RolloutSelector is a label selector to match Rollouts in the same namespace.</td>
</tr>
<tr id="rolloutschedulespec-rules"><td><code>rules</code>
      
<br/>
<a href="#schedulerule"><code>[]ScheduleRule</code></a>
</td>
<td>Rules is a list of schedule rules.
The schedule is active if ANY rule matches the current time/date.</td>
</tr>
<tr id="rolloutschedulespec-timezone"><td><code>timezone</code>
      
<br/>
<code>string</code>
</td>
<td>Timezone is the IANA timezone for the schedule (e.g., "America/New_York").
Defaults to "UTC" if not specified.</td>
</tr>
<tr id="rolloutschedulespec-action"><td><code>action</code>
      
<br/>
<a href="#rolloutscheduleaction"><code>RolloutScheduleAction</code></a>
</td>
<td>Action defines what to do when the schedule is active.
- "Allow": Gate passes when active, blocks when inactive
- "Deny": Gate blocks when active, passes when inactive</td>
</tr>
</tbody>
</table>


#### RolloutScheduleStatus     {#rolloutschedulestatus}



**Appears in:**

- [RolloutSchedule](#rolloutschedule)


RolloutScheduleStatus defines the observed state of RolloutSchedule.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rolloutschedulestatus-active"><td><code>active</code>
      
<br/>
<code>bool</code>
</td>
<td>Active indicates if the schedule is currently active (any rule matches).</td>
</tr>
<tr id="rolloutschedulestatus-activerules"><td><code>activeRules</code>
      
<br/>
<code>[]string</code>
</td>
<td>ActiveRules is a list of rule names that are currently active.</td>
</tr>
<tr id="rolloutschedulestatus-nexttransition"><td><code>nextTransition</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>NextTransition is the timestamp when the active state will next change.</td>
</tr>
<tr id="rolloutschedulestatus-managedgates"><td><code>managedGates</code>
      
<br/>
<code>[]string</code>
</td>
<td>ManagedGates is a list of RolloutGate names being managed by this schedule.</td>
</tr>
<tr id="rolloutschedulestatus-matchingrollouts"><td><code>matchingRollouts</code>
      
<br/>
<code>int</code>
</td>
<td>MatchingRollouts is the count of rollouts currently matched by the selector.</td>
</tr>
<tr id="rolloutschedulestatus-conditions"><td><code>conditions</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#condition-v1-meta"><code>[]Condition</code></a>
</td>
<td>Conditions represents the current state of the schedule.</td>
</tr>
</tbody>
</table>


#### RolloutSpec     {#rolloutspec}



**Appears in:**

- [Rollout](#rollout)


RolloutSpec defines the desired state of Rollout.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rolloutspec-releasesourceref"><td><code>releaseSourceRef</code>
      
<br/>
<a href="#releasesourcereference"><code>ReleaseSourceReference</code></a>
</td>
<td>ReleaseSourceRef names a release source (OCIReleaseSource or
HTTPReleaseSource, kuberik.com, served by release-controller) in the same
namespace that provides this Rollout's releases. When set (and the
release-controller CRDs are installed) the Rollout reads its releases from the
source's ReleaseSlice catalogue. This is the only release path: a Rollout
without it gets no releases and reports ReleasesUpdated=False and Ready=False
with reason ReleaseSourceRequired.</td>
</tr>
<tr id="rolloutspec-releasesimagepolicy"><td><code>releasesImagePolicy</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#localobjectreference-v1-core"><code>LocalObjectReference</code></a>
</td>
<td>Deprecated: ignored; removed in a later version. Releases come from
releaseSourceRef; to migrate an existing Flux ImagePolicy, create an
OCIReleaseSource with spec.imagePolicyRef. A Rollout that sets it reports
ReleasesImagePolicyIgnored=True.
A value type, so Go clients always send "releasesImagePolicy: {}".</td>
</tr>
<tr id="rolloutspec-wantedversion"><td><code>wantedVersion</code>
      
<br/>
<code>string</code>
</td>
<td>WantedVersion specifies a specific version to deploy, overriding the automatic version selection</td>
</tr>
<tr id="rolloutspec-versionhistorylimit"><td><code>versionHistoryLimit</code>
      
<br/>
<code>int32</code>
</td>
<td>VersionHistoryLimit defines the maximum number of entries to keep in the deployment history</td>
</tr>
<tr id="rolloutspec-availablereleasesretentiondays"><td><code>availableReleasesRetentionDays</code>
      
<br/>
<code>int32</code>
</td>
<td>Deprecated: ignored; retention is spec.retention of the release source. Removed in a later version.
AvailableReleasesRetentionDays defines how many days of available releases to keep based on creation timestamp
When history is full, releases older than this retention period may be removed.
Defaults to 7 days if not specified.</td>
</tr>
<tr id="rolloutspec-availablereleasesmincount"><td><code>availableReleasesMinCount</code>
      
<br/>
<code>int32</code>
</td>
<td>Deprecated: ignored; retention is spec.retention of the release source. Removed in a later version.
AvailableReleasesMinCount defines the minimum number of available releases to always keep
When history is full, at least this many releases will be retained regardless of other criteria.
Defaults to 30 if not specified.</td>
</tr>
<tr id="rolloutspec-baketime"><td><code>bakeTime</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#duration-v1-meta"><code>Duration</code></a>
</td>
<td>BakeTime specifies how long to wait after bake starts before marking as successful
If no errors happen within the bake time, the rollout is baked successfully.
If not specified, no bake time is enforced.</td>
</tr>
<tr id="rolloutspec-deploytimeout"><td><code>deployTimeout</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#duration-v1-meta"><code>Duration</code></a>
</td>
<td>DeployTimeout specifies the maximum time to wait for bake to start before marking as failed
If bake doesn't start within deployTimeout (i.e., health checks don't become healthy),
the rollout should be marked as failed.
If not specified, the rollout will wait indefinitely for bake to start.</td>
</tr>
<tr id="rolloutspec-healthcheckselector"><td><code>healthCheckSelector</code>
      
<br/>
<a href="#healthcheckselectorconfig"><code>HealthCheckSelectorConfig</code></a>
</td>
<td>HealthCheckSelector specifies how to select HealthChecks for this rollout</td>
</tr>
<tr id="rolloutspec-autorollback"><td><code>autoRollback</code>
      
<br/>
<a href="#autorollbackspec"><code>AutoRollbackSpec</code></a>
</td>
<td>AutoRollback turns on rolling back to the last good build when a build
fails its bake with a failure at or above autoRollback.minSeverity.
Present means on (`autoRollback: {}` rolls back on Critical failures);
absent means off.</td>
</tr>
</tbody>
</table>


#### RolloutStatus     {#rolloutstatus}



**Appears in:**

- [Rollout](#rollout)


RolloutStatus defines the observed state of Rollout.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rolloutstatus-conditions"><td><code>conditions</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#condition-v1-meta"><code>[]Condition</code></a>
</td>
<td>Conditions represents the current state of the rollout process.</td>
</tr>
<tr id="rolloutstatus-history"><td><code>history</code>
      
<br/>
<a href="#deploymenthistoryentry"><code>[]DeploymentHistoryEntry</code></a>
</td>
<td>History tracks the deployment history of this Rollout.
Each entry contains the version deployed and the timestamp of the deployment.</td>
</tr>
<tr id="rolloutstatus-autorollback"><td><code>autoRollback</code>
      
<br/>
<a href="#autorollbackstatus"><code>AutoRollbackStatus</code></a>
</td>
<td>AutoRollback is where an automatic rollback would go for the newest deploy,
written while it bakes (and after a failed bake that a dependency stopped from
rolling back). Cleared when automatic rollback is off or the build baked.</td>
</tr>
<tr id="rolloutstatus-availablereleases"><td><code>availableReleases</code>
      
<br/>
<a href="#versioninfo"><code>[]VersionInfo</code></a>
</td>
<td>Deprecated: ignored; no longer written (cleared on reconcile). Read
status.candidates and the ReleaseSlice catalogue instead. Removed in a later version.
AvailableReleases is a list of all releases available in the releases repository.</td>
</tr>
<tr id="rolloutstatus-releasecandidates"><td><code>releaseCandidates</code>
      
<br/>
<a href="#versioninfo"><code>[]VersionInfo</code></a>
</td>
<td>Deprecated: ignored; no longer written (cleared on reconcile). Read status.candidates instead.
Removed in a later version.
ReleaseCandidates is a list of releases that are candidates for the next deployment.
These are filtered from AvailableReleases based on deployment history and version ordering.</td>
</tr>
<tr id="rolloutstatus-gatedreleasecandidates"><td><code>gatedReleaseCandidates</code>
      
<br/>
<a href="#versioninfo"><code>[]VersionInfo</code></a>
</td>
<td>Deprecated: ignored; no longer written (cleared on reconcile). Read status.candidates
(gated field) instead. Removed in a later version.
GatedReleaseCandidates is a list of release candidates that have passed through all gates.
This shows which versions are actually available for deployment after gate evaluation.</td>
</tr>
<tr id="rolloutstatus-releasesource"><td><code>releaseSource</code>
      
<br/>
<a href="#releasesourcestatusref"><code>ReleaseSourceStatusRef</code></a>
</td>
<td>ReleaseSource summarises the ReleaseSource this Rollout reads (slices mode only).</td>
</tr>
<tr id="rolloutstatus-candidates"><td><code>candidates</code>
      
<br/>
<a href="#releasecandidate"><code>[]ReleaseCandidate</code></a>
</td>
<td>Candidates is the working set in slices mode: the K newest releases newer
than the deployed one, plus any release newer than the deployed one that a
gate's allowedVersions, the force-deploy or bypass-gates annotation, or
spec.wantedVersion names. Newest first.</td>
</tr>
<tr id="rolloutstatus-gates"><td><code>gates</code>
      
<br/>
<a href="#rolloutgatestatussummary"><code>[]RolloutGateStatusSummary</code></a>
</td>
<td>Gates summarizes the status of each gate relevant to this rollout.</td>
</tr>
<tr id="rolloutstatus-artifacttype"><td><code>artifactType</code>
      
<br/>
<code>string</code>
</td>
<td>ArtifactType is the media/artifact type of the image extracted from the manifest.
This includes OCI artifact types, container image types, and other media types.
This field is set once for the entire rollout based on the latest available release.</td>
</tr>
<tr id="rolloutstatus-source"><td><code>source</code>
      
<br/>
<code>string</code>
</td>
<td>Source is the source information extracted from OCI annotations.
This typically contains the repository URL or source code location.
This field is set once for the entire rollout based on the latest available release.</td>
</tr>
<tr id="rolloutstatus-title"><td><code>title</code>
      
<br/>
<code>string</code>
</td>
<td>Title is the title of the image extracted from OCI annotations.
This field is set once for the entire rollout based on the latest available release.</td>
</tr>
<tr id="rolloutstatus-description"><td><code>description</code>
      
<br/>
<code>string</code>
</td>
<td>Description is the description of the image extracted from OCI annotations.
This field is set once for the entire rollout based on the latest available release.</td>
</tr>
</tbody>
</table>


#### ScheduleRule     {#schedulerule}



**Appears in:**

- [ClusterRolloutScheduleSpec](#clusterrolloutschedulespec)

- [RolloutScheduleSpec](#rolloutschedulespec)


ScheduleRule defines a time-based rule.
The schedule is active if the current time/date matches this rule.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="schedulerule-name"><td><code>name</code>
      
<br/>
<code>string</code>
</td>
<td>Name is an optional identifier for this rule</td>
</tr>
<tr id="schedulerule-timerange"><td><code>timeRange</code>
      
<br/>
<a href="#timerange"><code>TimeRange</code></a>
</td>
<td>TimeRange restricts the rule to specific times of day</td>
</tr>
<tr id="schedulerule-daysofweek"><td><code>daysOfWeek</code>
      
<br/>
<a href="#dayofweek"><code>[]DayOfWeek</code></a>
</td>
<td>DaysOfWeek restricts the rule to specific days of the week</td>
</tr>
<tr id="schedulerule-daterange"><td><code>dateRange</code>
      
<br/>
<a href="#daterange"><code>DateRange</code></a>
</td>
<td>DateRange restricts the rule to specific date range</td>
</tr>
</tbody>
</table>


#### SkippedRollbackTarget     {#skippedrollbacktarget}



**Appears in:**

- [RollbackSelection](#rollbackselection)


SkippedRollbackTarget is an earlier good build an automatic rollback passed over.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="skippedrollbacktarget-tag"><td><code>tag</code>
      
<br/>
<code>string</code>
</td>
<td>Tag is the image tag of the skipped build.</td>
</tr>
<tr id="skippedrollbacktarget-version"><td><code>version</code>
      
<br/>
<code>string</code>
</td>
<td>Version is its OCI version, when it has one.</td>
</tr>
<tr id="skippedrollbacktarget-breaks"><td><code>breaks</code>
      
<br/>
<a href="#dependencybreak"><code>[]DependencyBreak</code></a>
</td>
<td>Breaks are the dependencies that stopped it (Allowed=false only).</td>
</tr>
</tbody>
</table>


#### TimeRange     {#timerange}



**Appears in:**

- [ScheduleRule](#schedulerule)


TimeRange represents a time range within a day.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="timerange-start"><td><code>start</code>
      
<br/>
<code>string</code>
</td>
<td>Start time in HH:MM format (24-hour)</td>
</tr>
<tr id="timerange-end"><td><code>end</code>
      
<br/>
<code>string</code>
</td>
<td>End time in HH:MM format (24-hour)</td>
</tr>
</tbody>
</table>


#### TriggeredByInfo     {#triggeredbyinfo}



**Appears in:**

- [DeploymentHistoryEntry](#deploymenthistoryentry)


TriggeredByInfo indicates what triggered a deployment.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="triggeredbyinfo-kind"><td><code>kind</code>
      
<br/>
<code>string</code>
</td>
<td>Kind indicates the type of trigger: "User" for manual deployments triggered by a user,
or "System" for automatic deployments triggered by the rollout controller.</td>
</tr>
<tr id="triggeredbyinfo-name"><td><code>name</code>
      
<br/>
<code>string</code>
</td>
<td>Name contains the name of the user or system that triggered the deployment.
For user-triggered deployments, this is extracted from the "rollout.kuberik.com/deploy-user" annotation.
For system-triggered deployments, this is typically "rollout-controller".</td>
</tr>
</tbody>
</table>


#### VersionInfo     {#versioninfo}



**Appears in:**

- [DeploymentHistoryEntry](#deploymenthistoryentry)

- [RolloutStatus](#rolloutstatus)


VersionInfo represents detailed information about a version.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="versioninfo-tag"><td><code>tag</code>
      
<br/>
<code>string</code>
</td>
<td>Tag is the image tag (e.g., "v1.2.3", "latest").</td>
</tr>
<tr id="versioninfo-digest"><td><code>digest</code>
      
<br/>
<code>string</code>
</td>
<td>Digest is the image digest if available from the ImagePolicy.</td>
</tr>
<tr id="versioninfo-version"><td><code>version</code>
      
<br/>
<code>string</code>
</td>
<td>Version is the semantic version extracted from OCI annotations if available.</td>
</tr>
<tr id="versioninfo-revision"><td><code>revision</code>
      
<br/>
<code>string</code>
</td>
<td>Revision is the revision information extracted from OCI annotations if available.</td>
</tr>
<tr id="versioninfo-created"><td><code>created</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>Created is the creation timestamp extracted from OCI annotations if available.</td>
</tr>
<tr id="versioninfo-requires"><td><code>requires</code>
      
<br/>
<code>map[string]string</code>
</td>
<td>Requires maps a contract name to what this release requires of that
contract, extracted from <code>com.kuberik.rollout.requires.&lt;contract&gt;</code> OCI
annotations. Values are version constraints as defined by
github.com/Masterminds/semver, applied verbatim — note that a bare version
is an exact match there, not a floor.
RolloutDependency uses these to gate this release on the deployed version of
the Rollout providing each contract.<br/><br/>Bounded because it is populated from image annotations, which are outside
this controller's trust boundary, and is stored on every release and every
history entry.</td>
</tr>
<tr id="versioninfo-metadataunresolved"><td><code>metadataUnresolved</code>
      
<br/>
<code>bool</code>
</td>
<td>MetadataUnresolved is true when this release's OCI manifest could not be
read, so Requires and the version fields say nothing about the image.
A RolloutDependency blocks such a release rather than reading the absent
annotations as "declares no requirement", which would open the gate
whenever the registry is unreachable.</td>
</tr>
<tr id="versioninfo-rollbackbarrier"><td><code>rollbackBarrier</code>
      
<br/>
<code>bool</code>
</td>
<td>RollbackBarrier is true when this release carries the OCI annotation
"com.kuberik.rollout.rollback-barrier: true" (release-controller publishes it
in the slice release's metadata). Automatic rollback never rolls back past a
barrier: a target is rejected when any release after it, up to and including
the failed one, is a barrier (for example a release that migrated a schema).</td>
</tr>
</tbody>
</table>

## Environment API

  
    


### Environment     {#environment}




Environment is the Schema for the environments API

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="environment-metadata"><td><code>metadata</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#objectmeta-v1-meta"><code>ObjectMeta</code></a>
</td>
<td>metadata is a standard object metadata</td>
</tr>
<tr id="environment-spec"><td><code>spec</code>
      
<br/>
<a href="#environmentspec"><code>EnvironmentSpec</code></a>
</td>
<td>spec defines the desired state of Environment</td>
</tr>
<tr id="environment-status"><td><code>status</code>
      
<br/>
<a href="#environmentstatus"><code>EnvironmentStatus</code></a>
</td>
<td>status defines the observed state of Environment</td>
</tr>
</tbody>
</table>


### EnvironmentStore     {#environmentstore}




EnvironmentStore holds the deployments of the Environments in its namespace
that refer to it with spec.backend.storeRef (backend type s3).

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="environmentstore-metadata"><td><code>metadata</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#objectmeta-v1-meta"><code>ObjectMeta</code></a>
</td>
<td>metadata is a standard object metadata</td>
</tr>
<tr id="environmentstore-spec"><td><code>spec</code>
      
<br/>
<a href="#environmentstorespec"><code>EnvironmentStoreSpec</code></a>
</td>
<td>spec defines where and with which credentials deployments are stored</td>
</tr>
</tbody>
</table>

### Definitions

    


#### BackendConfig     {#backendconfig}



**Appears in:**

- [EnvironmentSpec](#environmentspec)


BackendConfig contains backend-specific configuration.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="backendconfig-type"><td><code>type</code>
      
<br/>
<code>string</code>
</td>
<td>Type specifies the backend to use: "github" (GitHub Deployments API) or
"s3" (an S3 bucket shared by all clusters, see storeRef).</td>
</tr>
<tr id="backendconfig-project"><td><code>project</code>
      
<br/>
<code>string</code>
</td>
<td>Project is the project identifier, <code>&lt;owner&gt;/&lt;repo&gt;</code>. For github it is the
repository. For s3 it is the key prefix <code>&lt;owner&gt;/&lt;repo&gt;/</code> inside the
bucket; IAM policies scope access by it.</td>
</tr>
<tr id="backendconfig-secret"><td><code>secret</code>
      
<br/>
<code>string</code>
</td>
<td>Secret is the name of the Kubernetes Secret containing the backend
authentication token (github only; defaults to "github-token").</td>
</tr>
<tr id="backendconfig-storeref"><td><code>storeRef</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#localobjectreference-v1-core"><code>LocalObjectReference</code></a>
</td>
<td>StoreRef names the EnvironmentStore, in the Environment's namespace,
that holds the deployments and their credentials (s3 only).</td>
</tr>
</tbody>
</table>


#### EnvironmentInfo     {#environmentinfo}



**Appears in:**

- [EnvironmentStatus](#environmentstatus)


EnvironmentInfo represents information about an environment's deployment.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="environmentinfo-environment"><td><code>environment</code>
      
<br/>
<code>string</code>
</td>
<td>Environment is the canonical tier name (dev, test, staging, prod)</td>
</tr>
<tr id="environmentinfo-environmenturl"><td><code>environmentUrl</code>
      
<br/>
<code>string</code>
</td>
<td>EnvironmentURL is the URL of the actual deployed environment (e.g., dashboard URL)</td>
</tr>
<tr id="environmentinfo-history"><td><code>history</code>
      
<br/>
<a href="#deploymenthistoryentry"><code>[]DeploymentHistoryEntry</code></a>
</td>
<td>History contains deployment history entries for this environment</td>
</tr>
</tbody>
</table>


#### EnvironmentRelationship     {#environmentrelationship}



**Appears in:**

- [EnvironmentSpec](#environmentspec)


EnvironmentRelationship is the deprecated relationship to another environment.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="environmentrelationship-environment"><td><code>environment</code>
      
<br/>
<code>string</code>
</td>
<td>Environment is the environment name this environment related to.</td>
</tr>
<tr id="environmentrelationship-type"><td><code>type</code>
      
<br/>
<a href="#relationshiptype"><code>RelationshipType</code></a>
</td>
<td>Type is the relationship type.</td>
</tr>
</tbody>
</table>


#### EnvironmentSpec     {#environmentspec}



**Appears in:**

- [Environment](#environment)


EnvironmentSpec defines the desired state of Environment

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="environmentspec-rolloutref"><td><code>rolloutRef</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#localobjectreference-v1-core"><code>LocalObjectReference</code></a>
</td>
<td>RolloutRef is a reference to the Rollout that this Environment manages</td>
</tr>
<tr id="environmentspec-name"><td><code>name</code>
      
<br/>
<code>string</code>
</td>
<td>Name is the name of the GitHub deployment (the "kuberik" prefix will be automatically added for GitHub backend if not already present)</td>
</tr>
<tr id="environmentspec-environment"><td><code>environment</code>
      
<br/>
<code>string</code>
</td>
<td>Environment is the tier this Environment belongs to. Tiers have a fixed
order, earliest first: dev, test, staging, prod. Each tier accepts the
aliases listed below; aliases of one tier are the same environment for
wave grouping, upstream lookup and GitHub matching (the GitHub
environment name is kept as written here). An Environment is gated on
the nearest earlier tier that has registered sites for the same name.</td>
</tr>
<tr id="environmentspec-relationship"><td><code>relationship</code>
      
<br/>
<a href="#environmentrelationship"><code>EnvironmentRelationship</code></a>
</td>
<td>Relationship is DEPRECATED and ignored: environment order is fixed
(dev, test, staging, prod). It is still accepted so that existing
manifests keep applying; the Environment reports a Deprecated condition.
It will be removed in a later release.</td>
</tr>
<tr id="environmentspec-backend"><td><code>backend</code>
      
<br/>
<a href="#backendconfig"><code>BackendConfig</code></a>
</td>
<td>Backend contains backend-specific configuration</td>
</tr>
<tr id="environmentspec-site"><td><code>site</code>
      
<br/>
<code>string</code>
</td>
<td>Site identifies where this instance of the environment runs (e.g. a region
or cluster name such as "eu-west-1"). Members of the same environment that
run in different clusters are told apart by site. When empty, the
controller's default site is used (key "site" of the optional
kuberik-cluster-info ConfigMap in the controller namespace), and when that
is not set either, the site is "default". Only one Environment (across
clusters) may own a given deployment name, tier and site; a second one is
reported with WaveReady=False, reason DuplicateSite, and posts nothing.</td>
</tr>
<tr id="environmentspec-wave"><td><code>wave</code>
      
<br/>
<code>int32</code>
</td>
<td>Wave is the rollout wave of this site within its environment ("prod wave 1").
Waves of one environment roll out in order: wave N starts a version only
after every site of wave N-1 baked it. Defaults to 1.</td>
</tr>
<tr id="environmentspec-lockstep"><td><code>lockstep</code>
      
<br/>
<code>bool</code>
</td>
<td>Lockstep, when true, stops the wave-1 leader from selecting a new version
until every wave of this environment has baked the currently selected one.
The wave-1 leader's value governs; a disagreeing member surfaces a
LockstepMismatch condition.</td>
</tr>
<tr id="environmentspec-requeueinterval"><td><code>requeueInterval</code>
      
<br/>
<code>string</code>
</td>
<td>RequeueInterval specifies how often the controller should reconcile this Environment
If not specified, defaults to 1 minute. Must be a valid duration string (e.g., "1m", "30s", "5m").</td>
</tr>
</tbody>
</table>


#### EnvironmentStatus     {#environmentstatus}



**Appears in:**

- [Environment](#environment)


EnvironmentStatus defines the observed state of Environment.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="environmentstatus-laststatuschangetime"><td><code>lastStatusChangeTime</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>LastStatusChangeTime is the last time the status was updated (only updated when status changes)</td>
</tr>
<tr id="environmentstatus-currentversion"><td><code>currentVersion</code>
      
<br/>
<code>string</code>
</td>
<td>CurrentVersion is the current version being deployed</td>
</tr>
<tr id="environmentstatus-rolloutgateref"><td><code>rolloutGateRef</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#localobjectreference-v1-core"><code>LocalObjectReference</code></a>
</td>
<td>RolloutGateRef is a reference to the RolloutGate that was created/updated</td>
</tr>
<tr id="environmentstatus-environmentinfos"><td><code>environmentInfos</code>
      
<br/>
<a href="#environmentinfo"><code>[]EnvironmentInfo</code></a>
</td>
<td>EnvironmentInfos tracks deployment information for each environment.
Each environment has environment URL and relationships (not per version).</td>
</tr>
<tr id="environmentstatus-wave"><td><code>wave</code>
      
<br/>
<a href="#wavestatus"><code>WaveStatus</code></a>
</td>
<td>Wave is set for Environments with a site and describes their wave state.</td>
</tr>
<tr id="environmentstatus-conditions"><td><code>conditions</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#condition-v1-meta"><code>[]Condition</code></a>
</td>
<td>conditions represent the current state of the Environment resource.
Each condition has a unique type and reflects the status of a specific aspect of the resource.<br/><br/>Standard condition types include:
- "Available": the resource is fully functional
- "Progressing": the resource is being created or updated
- "Degraded": the resource failed to reach or maintain its desired state<br/><br/>The status of each condition is one of True, False, or Unknown.</td>
</tr>
</tbody>
</table>


#### EnvironmentStoreSpec     {#environmentstorespec}



**Appears in:**

- [EnvironmentStore](#environmentstore)


EnvironmentStoreSpec says where the Environments that refer to the store
keep their deployments, and with which credentials. Like a Flux Bucket, the
location is spec and the credentials (secretRef or serviceAccountName) are
resolved in the store's own namespace. Environments may only refer to a
store in their own namespace.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="environmentstorespec-s3"><td><code>s3</code>
      
<br/>
<a href="#s3storespec"><code>S3StoreSpec</code></a>
</td>
<td>S3 stores deployments in an S3 (or S3-compatible) bucket.</td>
</tr>
</tbody>
</table>


#### RelationshipType     {#relationshiptype}


(Alias of `string`)

**Appears in:**

- [EnvironmentRelationship](#environmentrelationship)


RelationshipType is the type of the deprecated spec.relationship.




#### S3StoreSpec     {#s3storespec}



**Appears in:**

- [EnvironmentStoreSpec](#environmentstorespec)


S3StoreSpec locates the bucket of the s3 backend and the credentials for it.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="s3storespec-bucket"><td><code>bucket</code>
      
<br/>
<code>string</code>
</td>
<td>Bucket holds the deployments. Every Environment of a deployment name, in
every cluster, must use the same bucket, endpoint and prefix.</td>
</tr>
<tr id="s3storespec-region"><td><code>region</code>
      
<br/>
<code>string</code>
</td>
<td>Region of the bucket.</td>
</tr>
<tr id="s3storespec-endpoint"><td><code>endpoint</code>
      
<br/>
<code>string</code>
</td>
<td>Endpoint of an S3-compatible service, e.g. "https://minio.example.com".
Uses path-style addressing. Empty means AWS S3.</td>
</tr>
<tr id="s3storespec-prefix"><td><code>prefix</code>
      
<br/>
<code>string</code>
</td>
<td>Prefix is prepended to every object key. Defaults to "environments".</td>
</tr>
<tr id="s3storespec-secretref"><td><code>secretRef</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#localobjectreference-v1-core"><code>LocalObjectReference</code></a>
</td>
<td>SecretRef names a Secret in the store's namespace with static keys:
"accessKeyID", "secretAccessKey" and optionally "sessionToken" (e.g. for
MinIO or R2). Use serviceAccountName on AWS.</td>
</tr>
<tr id="s3storespec-serviceaccountname"><td><code>serviceAccountName</code>
      
<br/>
<code>string</code>
</td>
<td>ServiceAccountName selects workload identity: the controller requests a
token for this ServiceAccount in the store's namespace (audience
sts.amazonaws.com) and assumes the IAM role named by its
eks.amazonaws.com/role-arn annotation. The ServiceAccount runs no pods.</td>
</tr>
<tr id="s3storespec-eventsqueueurl"><td><code>eventsQueueURL</code>
      
<br/>
<code>string</code>
</td>
<td>EventsQueueURL is an SQS queue receiving the bucket's object events (S3
notifications, through SNS, or EventBridge). When set, a change by any
cluster reconciles the Environments of that deployment name at once;
otherwise they poll at requeueInterval. Each cluster needs its own queue
(the controller consumes it), and the credentials above must be allowed
to receive and delete its messages.</td>
</tr>
</tbody>
</table>


#### SiteOwner     {#siteowner}



**Appears in:**

- [WaveBlocker](#waveblocker)


SiteOwner identifies the Environment object that owns a site.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="siteowner-cluster"><td><code>cluster</code>
      
<br/>
<code>string</code>
</td>
<td></td>
</tr>
<tr id="siteowner-namespace"><td><code>namespace</code>
      
<br/>
<code>string</code>
</td>
<td></td>
</tr>
<tr id="siteowner-name"><td><code>name</code>
      
<br/>
<code>string</code>
</td>
<td></td>
</tr>
</tbody>
</table>


#### WaveBlocker     {#waveblocker}



**Appears in:**

- [WaveStatus](#wavestatus)


WaveBlocker is the machine-readable form of a WaveReady=False condition. The
condition message is display text and may change; these fields are the contract.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="waveblocker-reason"><td><code>reason</code>
      
<br/>
<code>string</code>
</td>
<td>Reason is the WaveReady reason.</td>
</tr>
<tr id="waveblocker-environment"><td><code>environment</code>
      
<br/>
<code>string</code>
</td>
<td>Environment is the canonical tier of the member waited on or at fault.</td>
</tr>
<tr id="waveblocker-site"><td><code>site</code>
      
<br/>
<code>string</code>
</td>
<td>Site is the member waited on.</td>
</tr>
<tr id="waveblocker-waitingon"><td><code>waitingOn</code>
      
<br/>
<code>string</code>
</td>
<td>WaitingOn is what the wave waits for.</td>
</tr>
<tr id="waveblocker-outcome"><td><code>outcome</code>
      
<br/>
<code>string</code>
</td>
<td>Outcome is set when a leader's bake ended badly.</td>
</tr>
<tr id="waveblocker-revision"><td><code>revision</code>
      
<br/>
<code>string</code>
</td>
<td>Revision is the full revision concerned.</td>
</tr>
<tr id="waveblocker-pinnedversion"><td><code>pinnedVersion</code>
      
<br/>
<code>string</code>
</td>
<td>PinnedVersion is the version the Rollout pins (Pinned).</td>
</tr>
<tr id="waveblocker-selectedversion"><td><code>selectedVersion</code>
      
<br/>
<code>string</code>
</td>
<td>SelectedVersion is the tag of the wave's pick (Pinned).</td>
</tr>
<tr id="waveblocker-owner"><td><code>owner</code>
      
<br/>
<a href="#siteowner"><code>SiteOwner</code></a>
</td>
<td>Owner is the existing owner of the site (DuplicateSite).</td>
</tr>
<tr id="waveblocker-waves"><td><code>waves</code>
      
<br/>
<code>[]int32</code>
</td>
<td>Waves are the waves present (InvalidTopology, wave gap).</td>
</tr>
<tr id="waveblocker-missingwaves"><td><code>missingWaves</code>
      
<br/>
<code>[]int32</code>
</td>
<td>MissingWaves are the waves absent from the sequence (InvalidTopology, wave gap).</td>
</tr>
<tr id="waveblocker-names"><td><code>names</code>
      
<br/>
<code>[]string</code>
</td>
<td>Names are the alias names registered for one tier (InvalidTopology), the
offending name (UnknownTier), or, for DuplicateSite, names[0] is the
deployment name the existing owner holds the site for.</td>
</tr>
</tbody>
</table>


#### WaveRole     {#waverole}


(Alias of `string`)

**Appears in:**

- [WaveStatus](#wavestatus)


WaveRole is the role a site plays inside its (environment, wave).




#### WaveSiteStatus     {#wavesitestatus}



**Appears in:**

- [WaveSummaryStatus](#wavesummarystatus)


WaveSiteStatus is one site of a wave that needs attention.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="wavesitestatus-site"><td><code>site</code>
      
<br/>
<code>string</code>
</td>
<td>Site name.</td>
</tr>
<tr id="wavesitestatus-revision"><td><code>revision</code>
      
<br/>
<code>string</code>
</td>
<td>Revision is the wave's selection when the site deployed it, else the
site's newest revision.</td>
</tr>
<tr id="wavesitestatus-bakestatus"><td><code>bakeStatus</code>
      
<br/>
<code>string</code>
</td>
<td>BakeStatus of that deployment; empty when unknown.</td>
</tr>
</tbody>
</table>


#### WaveStatus     {#wavestatus}



**Appears in:**

- [EnvironmentStatus](#environmentstatus)


WaveStatus describes the site/wave view the controller used for the last gate decision.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="wavestatus-site"><td><code>site</code>
      
<br/>
<code>string</code>
</td>
<td>Site is the effective site of this Environment (spec or controller default).</td>
</tr>
<tr id="wavestatus-environment"><td><code>environment</code>
      
<br/>
<code>string</code>
</td>
<td>Environment is the environment name this site was registered under in
GitHub. Deregistration uses it even after spec.environment changed.</td>
</tr>
<tr id="wavestatus-name"><td><code>name</code>
      
<br/>
<code>string</code>
</td>
<td>Name is the deployment name as written to GitHub (with the kuberik prefix).
Deregistration uses it even after spec.name changed.</td>
</tr>
<tr id="wavestatus-wave"><td><code>wave</code>
      
<br/>
<code>int32</code>
</td>
<td>Wave is the effective wave of this Environment.</td>
</tr>
<tr id="wavestatus-role"><td><code>role</code>
      
<br/>
<a href="#waverole"><code>WaveRole</code></a>
</td>
<td>Role is Leader or Follower within (environment, wave). It is also the role
recorded on the next GitHub deployment this site creates.</td>
</tr>
<tr id="wavestatus-leader"><td><code>leader</code>
      
<br/>
<code>string</code>
</td>
<td>Leader is the site leading this (environment, wave).</td>
</tr>
<tr id="wavestatus-selectedrevision"><td><code>selectedRevision</code>
      
<br/>
<code>string</code>
</td>
<td>SelectedRevision is the revision the leader of this wave currently selected.</td>
</tr>
<tr id="wavestatus-waves"><td><code>waves</code>
      
<br/>
<a href="#wavesummarystatus"><code>[]WaveSummaryStatus</code></a>
</td>
<td>Waves summarise every wave of this environment and of its upstream
environment, in tier order then wave order.</td>
</tr>
<tr id="wavestatus-blocker"><td><code>blocker</code>
      
<br/>
<a href="#waveblocker"><code>WaveBlocker</code></a>
</td>
<td>Blocker explains why the site is not Ready; nil when WaveReady is True.</td>
</tr>
</tbody>
</table>


#### WaveSummaryStatus     {#wavesummarystatus}



**Appears in:**

- [WaveStatus](#wavestatus)


WaveSummaryStatus is one wave of this Environment's tier or of its upstream
tier, as the controller saw it for the last gate decision. Its size grows
only with site names, never with per-site detail.<br/><br/>The counts describe the wave's current selection only, and always add up to
len(sites). They show progress; status.wave.blocker says why this site is held.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="wavesummarystatus-environment"><td><code>environment</code>
      
<br/>
<code>string</code>
</td>
<td>Environment is the canonical tier (dev, test, staging, prod).</td>
</tr>
<tr id="wavesummarystatus-wave"><td><code>wave</code>
      
<br/>
<code>int32</code>
</td>
<td>Wave number.</td>
</tr>
<tr id="wavesummarystatus-leader"><td><code>leader</code>
      
<br/>
<code>string</code>
</td>
<td>Leader is the site leading the wave.</td>
</tr>
<tr id="wavesummarystatus-selectedrevision"><td><code>selectedRevision</code>
      
<br/>
<code>string</code>
</td>
<td>SelectedRevision is the wave's current selection.</td>
</tr>
<tr id="wavesummarystatus-sites"><td><code>sites</code>
      
<br/>
<code>[]string</code>
</td>
<td>Sites are the registered sites of the wave, sorted.</td>
</tr>
<tr id="wavesummarystatus-deregistered"><td><code>deregistered</code>
      
<br/>
<code>[]string</code>
</td>
<td>Deregistered are the deregistered sites last recorded in the wave, sorted.
They are not counted.</td>
</tr>
<tr id="wavesummarystatus-succeeded"><td><code>succeeded</code>
      
<br/>
<code>int32</code>
</td>
<td>Succeeded counts sites that baked the selection successfully.</td>
</tr>
<tr id="wavesummarystatus-inprogress"><td><code>inProgress</code>
      
<br/>
<code>int32</code>
</td>
<td>InProgress counts sites deploying or baking the selection.</td>
</tr>
<tr id="wavesummarystatus-failed"><td><code>failed</code>
      
<br/>
<code>int32</code>
</td>
<td>Failed counts sites whose bake of the selection failed or was cancelled.</td>
</tr>
<tr id="wavesummarystatus-pending"><td><code>pending</code>
      
<br/>
<code>int32</code>
</td>
<td>Pending counts the rest: not on the selection yet, or bake unknown.</td>
</tr>
<tr id="wavesummarystatus-attention"><td><code>attention</code>
      
<br/>
<a href="#wavesitestatus"><code>[]WaveSiteStatus</code></a>
</td>
<td>Attention names at most five sites that have not succeeded: failed
first, then in progress, then pending.</td>
</tr>
</tbody>
</table>

## OpenKruise Integration API

  
    


### RolloutTest     {#rollouttest}




RolloutTest is the Schema for the rollouttests API

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rollouttest-metadata"><td><code>metadata</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#objectmeta-v1-meta"><code>ObjectMeta</code></a>
</td>
<td>metadata is a standard object metadata</td>
</tr>
<tr id="rollouttest-spec"><td><code>spec</code>
      
<br/>
<a href="#rollouttestspec"><code>RolloutTestSpec</code></a>
</td>
<td>spec defines the desired state of RolloutTest</td>
</tr>
<tr id="rollouttest-status"><td><code>status</code>
      
<br/>
<a href="#rolloutteststatus"><code>RolloutTestStatus</code></a>
</td>
<td>status defines the observed state of RolloutTest</td>
</tr>
</tbody>
</table>

### Definitions

    


#### RolloutTestPhase     {#rollouttestphase}


(Alias of `string`)

**Appears in:**

- [RolloutTestStatus](#rolloutteststatus)


RolloutTestPhase represents the current phase of a RolloutTest




#### RolloutTestSpec     {#rollouttestspec}



**Appears in:**

- [RolloutTest](#rollouttest)


RolloutTestSpec defines the desired state of RolloutTest

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rollouttestspec-rolloutname"><td><code>rolloutName</code>
      
<br/>
<code>string</code>
</td>
<td>RolloutName is the name of the Rollout to watch.</td>
</tr>
<tr id="rollouttestspec-stepindex"><td><code>stepIndex</code>
      
<br/>
<code>int32</code>
</td>
<td>StepIndex is the index of the step in the Rollout strategy to execute the test at.</td>
</tr>
<tr id="rollouttestspec-jobtemplate"><td><code>jobTemplate</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#jobspec-v1-batch"><code>k8s.io/api/batch/v1.JobSpec</code></a>
</td>
<td>JobTemplate is the template for the Job to run.</td>
</tr>
</tbody>
</table>


#### RolloutTestStatus     {#rolloutteststatus}



**Appears in:**

- [RolloutTest](#rollouttest)


RolloutTestStatus defines the observed state of RolloutTest.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="rolloutteststatus-conditions"><td><code>conditions</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#condition-v1-meta"><code>[]Condition</code></a>
</td>
<td>Conditions store the status conditions of the RolloutTest.</td>
</tr>
<tr id="rolloutteststatus-observedcanaryrevision"><td><code>observedCanaryRevision</code>
      
<br/>
<code>string</code>
</td>
<td>ObservedCanaryRevision is the canaryRevision from the Rollout that the current job was created for.
When the canaryRevision changes, it indicates a new rollout and the old job should be deleted.</td>
</tr>
<tr id="rolloutteststatus-phase"><td><code>phase</code>
      
<br/>
<a href="#rollouttestphase"><code>RolloutTestPhase</code></a>
</td>
<td>Phase represents the current phase of the RolloutTest</td>
</tr>
<tr id="rolloutteststatus-jobname"><td><code>jobName</code>
      
<br/>
<code>string</code>
</td>
<td>JobName is the name of the Job created for this test</td>
</tr>
<tr id="rolloutteststatus-retrycount"><td><code>retryCount</code>
      
<br/>
<code>int32</code>
</td>
<td>RetryCount is the number of times the job has been retried (from job status)</td>
</tr>
<tr id="rolloutteststatus-activepods"><td><code>activePods</code>
      
<br/>
<code>int32</code>
</td>
<td>ActivePods is the number of active pods for the job</td>
</tr>
<tr id="rolloutteststatus-succeededpods"><td><code>succeededPods</code>
      
<br/>
<code>int32</code>
</td>
<td>SucceededPods is the number of succeeded pods for the job</td>
</tr>
<tr id="rolloutteststatus-failedpods"><td><code>failedPods</code>
      
<br/>
<code>int32</code>
</td>
<td>FailedPods is the number of failed pods for the job</td>
</tr>
</tbody>
</table>

## Release API

  
    


### HTTPReleaseSource     {#httpreleasesource}




HTTPReleaseSource builds a release catalogue from a JSON document.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="httpreleasesource-metadata"><td><code>metadata</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#objectmeta-v1-meta"><code>ObjectMeta</code></a>
</td>
<td></td>
</tr>
<tr id="httpreleasesource-spec"><td><code>spec</code>
      
<br/>
<a href="#httpreleasesourcespec"><code>HTTPReleaseSourceSpec</code></a>
</td>
<td></td>
</tr>
<tr id="httpreleasesource-status"><td><code>status</code>
      
<br/>
<a href="#releasesourcestatus"><code>ReleaseSourceStatus</code></a>
</td>
<td>Status is the shared ReleaseSourceStatus (artifact stays empty).</td>
</tr>
</tbody>
</table>


### OCIReleaseSource     {#ocireleasesource}




OCIReleaseSource lists the tags of an OCI repository into a ReleaseSlice
catalogue.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="ocireleasesource-metadata"><td><code>metadata</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#objectmeta-v1-meta"><code>ObjectMeta</code></a>
</td>
<td></td>
</tr>
<tr id="ocireleasesource-spec"><td><code>spec</code>
      
<br/>
<a href="#ocireleasesourcespec"><code>OCIReleaseSourceSpec</code></a>
</td>
<td></td>
</tr>
<tr id="ocireleasesource-status"><td><code>status</code>
      
<br/>
<a href="#releasesourcestatus"><code>ReleaseSourceStatus</code></a>
</td>
<td></td>
</tr>
</tbody>
</table>


### ReleaseSlice     {#releaseslice}




ReleaseSlice holds a bounded chunk of a ReleaseSource catalogue. Like
EndpointSlice it has no spec/status. Labelled kuberik.com/release-source,
owned (controller=true) by its ReleaseSource, named <code>&lt;source&gt;-&lt;5-digit index&gt;</code>.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="releaseslice-metadata"><td><code>metadata</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#objectmeta-v1-meta"><code>ObjectMeta</code></a>
</td>
<td></td>
</tr>
<tr id="releaseslice-source"><td><code>source</code>
      
<br/>
<code>string</code>
</td>
<td>Source is the owning ReleaseSource name. Immutable.</td>
</tr>
<tr id="releaseslice-sealed"><td><code>sealed</code>
      
<br/>
<code>bool</code>
</td>
<td>Sealed slices take no new releases. Once true stays true.
Always serialised (no omitempty) and defaulted to false so the
transition rule also sees true -&gt; false from clients that drop zero values.</td>
</tr>
<tr id="releaseslice-oldestcreated"><td><code>oldestCreated</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td></td>
</tr>
<tr id="releaseslice-newestcreated"><td><code>newestCreated</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td></td>
</tr>
<tr id="releaseslice-releases"><td><code>releases</code>
      
<br/>
<a href="#release"><code>[]Release</code></a>
</td>
<td>Releases sorted by sequence ascending.</td>
</tr>
</tbody>
</table>


### ReleaseSource     {#releasesource}




ReleaseSource is the Schema for the releasesources API.<br/><br/>This kind is deprecated: replaced by OCIReleaseSource (the spec.oci fields lifted one
level). It is reconciled for one more release, with a Deprecated condition,
and has no http member.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="releasesource-metadata"><td><code>metadata</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#objectmeta-v1-meta"><code>ObjectMeta</code></a>
</td>
<td></td>
</tr>
<tr id="releasesource-spec"><td><code>spec</code>
      
<br/>
<a href="#releasesourcespec"><code>ReleaseSourceSpec</code></a>
</td>
<td></td>
</tr>
<tr id="releasesource-status"><td><code>status</code>
      
<br/>
<a href="#releasesourcestatus"><code>ReleaseSourceStatus</code></a>
</td>
<td></td>
</tr>
</tbody>
</table>

### Definitions

    


#### AlphabeticalPolicy     {#alphabeticalpolicy}



**Appears in:**

- [OrderPolicy](#orderpolicy)


AlphabeticalPolicy orders tags alphabetically.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="alphabeticalpolicy-order"><td><code>order</code>
      
<br/>
<code>string</code>
</td>
<td></td>
</tr>
</tbody>
</table>


#### ArtifactMetadata     {#artifactmetadata}



**Appears in:**

- [ReleaseSourceStatus](#releasesourcestatus)


ArtifactMetadata is the artifact-level metadata of the newest release.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="artifactmetadata-type"><td><code>type</code>
      
<br/>
<code>string</code>
</td>
<td></td>
</tr>
<tr id="artifactmetadata-sourceurl"><td><code>sourceURL</code>
      
<br/>
<code>string</code>
</td>
<td></td>
</tr>
<tr id="artifactmetadata-title"><td><code>title</code>
      
<br/>
<code>string</code>
</td>
<td></td>
</tr>
<tr id="artifactmetadata-description"><td><code>description</code>
      
<br/>
<code>string</code>
</td>
<td></td>
</tr>
</tbody>
</table>


#### HTTPReleaseSourceSpec     {#httpreleasesourcespec}



**Appears in:**

- [HTTPReleaseSource](#httpreleasesource)


HTTPReleaseSourceSpec fetches one JSON document and turns it into releases
with one CEL expression.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="httpreleasesourcespec-url"><td><code>url</code>
      
<br/>
<code>string</code>
</td>
<td>URL of a JSON document. https:// unless insecure is true.</td>
</tr>
<tr id="httpreleasesourcespec-secretref"><td><code>secretRef</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#localobjectreference-v1-core"><code>LocalObjectReference</code></a>
</td>
<td>SecretRef: keys username+password (basic) or bearerToken.</td>
</tr>
<tr id="httpreleasesourcespec-certsecretref"><td><code>certSecretRef</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#localobjectreference-v1-core"><code>LocalObjectReference</code></a>
</td>
<td>CertSecretRef: keys ca.crt, and tls.crt+tls.key for mTLS (Flux shape).</td>
</tr>
<tr id="httpreleasesourcespec-insecure"><td><code>insecure</code>
      
<br/>
<code>bool</code>
</td>
<td>Insecure allows http:// URLs. TLS verification is never skipped.</td>
</tr>
<tr id="httpreleasesourcespec-timeout"><td><code>timeout</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#duration-v1-meta"><code>Duration</code></a>
</td>
<td>Timeout of one fetch.</td>
</tr>
<tr id="httpreleasesourcespec-releases"><td><code>releases</code>
      
<br/>
<code>string</code>
</td>
<td>Releases is a CEL expression over `body` (the decoded JSON) that returns
a list of objects with keys tag (required), version, created, url,
revision, requires, rollbackBarrier, metadata.</td>
</tr>
<tr id="httpreleasesourcespec-policy"><td><code>policy</code>
      
<br/>
<a href="#orderpolicy"><code>OrderPolicy</code></a>
</td>
<td>Policy orders releases by version (by tag when no release has one).</td>
</tr>
<tr id="httpreleasesourcespec-interval"><td><code>interval</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#duration-v1-meta"><code>Duration</code></a>
</td>
<td>Interval between fetches. Jittered +-10% by the controller.</td>
</tr>
<tr id="httpreleasesourcespec-suspend"><td><code>suspend</code>
      
<br/>
<code>bool</code>
</td>
<td>Suspend stops syncing while true.</td>
</tr>
<tr id="httpreleasesourcespec-retention"><td><code>retention</code>
      
<br/>
<a href="#retention"><code>Retention</code></a>
</td>
<td>Retention controls when whole old slices are dropped.</td>
</tr>
</tbody>
</table>


#### NumericalPolicy     {#numericalpolicy}



**Appears in:**

- [OrderPolicy](#orderpolicy)


NumericalPolicy orders tags numerically.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="numericalpolicy-order"><td><code>order</code>
      
<br/>
<code>string</code>
</td>
<td></td>
</tr>
</tbody>
</table>


#### OCIReleaseSourceSpec     {#ocireleasesourcespec}



**Appears in:**

- [OCIReleaseSource](#ocireleasesource)


OCIReleaseSourceSpec is the former ReleaseSource spec.oci lifted one level:
same fields, same rules, same defaults.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="ocireleasesourcespec-image"><td><code>image</code>
      
<br/>
<code>string</code>
</td>
<td>Image is the repository, e.g. ghcr.io/org/app.</td>
</tr>
<tr id="ocireleasesourcespec-secretref"><td><code>secretRef</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#localobjectreference-v1-core"><code>LocalObjectReference</code></a>
</td>
<td>SecretRef names a kubernetes.io/dockerconfigjson Secret.</td>
</tr>
<tr id="ocireleasesourcespec-insecure"><td><code>insecure</code>
      
<br/>
<code>bool</code>
</td>
<td>Insecure allows plain HTTP registries.</td>
</tr>
<tr id="ocireleasesourcespec-filtertags"><td><code>filterTags</code>
      
<br/>
<a href="#tagfilter"><code>TagFilter</code></a>
</td>
<td>FilterTags has the Flux ImagePolicy shape.</td>
</tr>
<tr id="ocireleasesourcespec-policy"><td><code>policy</code>
      
<br/>
<a href="#orderpolicy"><code>OrderPolicy</code></a>
</td>
<td>Policy has the Flux ImagePolicy shape. Required with image: release
order and admission are defined by it (with imagePolicyRef the
ImagePolicy carries it).</td>
</tr>
<tr id="ocireleasesourcespec-imagepolicyref"><td><code>imagePolicyRef</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#localobjectreference-v1-core"><code>LocalObjectReference</code></a>
</td>
<td>ImagePolicyRef reads image, secretRef, filterTags and policy from an
existing Flux ImagePolicy and its ImageRepository (spec only); policy
and filterTags must not be set with it.</td>
</tr>
<tr id="ocireleasesourcespec-interval"><td><code>interval</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#duration-v1-meta"><code>Duration</code></a>
</td>
<td>Interval between syncs. Jittered +-10% by the controller.</td>
</tr>
<tr id="ocireleasesourcespec-suspend"><td><code>suspend</code>
      
<br/>
<code>bool</code>
</td>
<td>Suspend stops syncing while true.</td>
</tr>
<tr id="ocireleasesourcespec-retention"><td><code>retention</code>
      
<br/>
<a href="#retention"><code>Retention</code></a>
</td>
<td>Retention controls when whole old slices are dropped.</td>
</tr>
</tbody>
</table>


#### OCISource     {#ocisource}



**Appears in:**

- [ReleaseSourceSpec](#releasesourcespec)


OCISource configures an OCI repository source.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="ocisource-image"><td><code>image</code>
      
<br/>
<code>string</code>
</td>
<td>Image is the repository, e.g. ghcr.io/org/app.</td>
</tr>
<tr id="ocisource-secretref"><td><code>secretRef</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#localobjectreference-v1-core"><code>LocalObjectReference</code></a>
</td>
<td>SecretRef names a kubernetes.io/dockerconfigjson Secret.</td>
</tr>
<tr id="ocisource-insecure"><td><code>insecure</code>
      
<br/>
<code>bool</code>
</td>
<td>Insecure allows plain HTTP registries.</td>
</tr>
<tr id="ocisource-filtertags"><td><code>filterTags</code>
      
<br/>
<a href="#tagfilter"><code>TagFilter</code></a>
</td>
<td>FilterTags has the Flux ImagePolicy shape.</td>
</tr>
<tr id="ocisource-policy"><td><code>policy</code>
      
<br/>
<a href="#orderpolicy"><code>OrderPolicy</code></a>
</td>
<td>Policy has the Flux ImagePolicy shape. Required with image: release
order and admission are defined by it (with imagePolicyRef the
ImagePolicy carries it).</td>
</tr>
<tr id="ocisource-imagepolicyref"><td><code>imagePolicyRef</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#localobjectreference-v1-core"><code>LocalObjectReference</code></a>
</td>
<td>ImagePolicyRef reads image, secretRef, filterTags and policy from an
existing Flux ImagePolicy and its ImageRepository (spec only); policy
and filterTags must not be set with it.</td>
</tr>
</tbody>
</table>


#### OrderPolicy     {#orderpolicy}



**Appears in:**

- [HTTPReleaseSourceSpec](#httpreleasesourcespec)

- [OCIReleaseSourceSpec](#ocireleasesourcespec)

- [OCISource](#ocisource)


OrderPolicy picks how tags are ordered (Flux ImagePolicy shape). Exactly one member.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="orderpolicy-semver"><td><code>semver</code>
      
<br/>
<a href="#semverpolicy"><code>SemVerPolicy</code></a>
</td>
<td></td>
</tr>
<tr id="orderpolicy-alphabetical"><td><code>alphabetical</code>
      
<br/>
<a href="#alphabeticalpolicy"><code>AlphabeticalPolicy</code></a>
</td>
<td></td>
</tr>
<tr id="orderpolicy-numerical"><td><code>numerical</code>
      
<br/>
<a href="#numericalpolicy"><code>NumericalPolicy</code></a>
</td>
<td></td>
</tr>
</tbody>
</table>


#### Release     {#release}



**Appears in:**

- [ReleaseSlice](#releaseslice)


Release is one catalogue entry. It is a superset of rollout-controller's
VersionInfo (tag, digest, version, revision, created, requires,
metadataUnresolved).<br/><br/>CEL cost: Requires and Metadata sit inside a list with maxItems 1000, so
their rules are written as a single self.all(k, ...) over a bounded map
(maxProperties 32 / 8) and string maxLengths are declared on the values'
schema so the apiserver can estimate cost.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="release-tag"><td><code>tag</code>
      
<br/>
<code>string</code>
</td>
<td>Tag is the deployable reference. Unique per source.</td>
</tr>
<tr id="release-digest"><td><code>digest</code>
      
<br/>
<code>string</code>
</td>
<td></td>
</tr>
<tr id="release-version"><td><code>version</code>
      
<br/>
<code>string</code>
</td>
<td></td>
</tr>
<tr id="release-revision"><td><code>revision</code>
      
<br/>
<code>string</code>
</td>
<td>Revision is a git SHA by contract.</td>
</tr>
<tr id="release-sequence"><td><code>sequence</code>
      
<br/>
<code>int64</code>
</td>
<td>Sequence is the admission order. Readers sort by it (not by created).
Sequence order equals policy order: incremental releases get max+1..,
backfilled releases get min-1.. going down. Never renumbered.</td>
</tr>
<tr id="release-created"><td><code>created</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>Created is source-provided, else firstSeen (createdObserved=true).</td>
</tr>
<tr id="release-createdobserved"><td><code>createdObserved</code>
      
<br/>
<code>bool</code>
</td>
<td></td>
</tr>
<tr id="release-firstseen"><td><code>firstSeen</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td>FirstSeen is when this catalogue first admitted the release.</td>
</tr>
<tr id="release-requires"><td><code>requires</code>
      
<br/>
<code>map[string]string</code>
</td>
<td>Requires: keys &lt;= 64, values &lt;= 256 (same as VersionInfo.Requires).</td>
</tr>
<tr id="release-metadataunresolved"><td><code>metadataUnresolved</code>
      
<br/>
<code>bool</code>
</td>
<td></td>
</tr>
<tr id="release-url"><td><code>url</code>
      
<br/>
<code>string</code>
</td>
<td>URL of the release page.</td>
</tr>
<tr id="release-metadata"><td><code>metadata</code>
      
<br/>
<code>map[string]string</code>
</td>
<td>Metadata is source-specific and small; OCI v1 leaves it empty.</td>
</tr>
</tbody>
</table>


#### ReleaseRef     {#releaseref}



**Appears in:**

- [ReleaseSourceStatus](#releasesourcestatus)


ReleaseRef identifies the newest release.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="releaseref-tag"><td><code>tag</code>
      
<br/>
<code>string</code>
</td>
<td></td>
</tr>
<tr id="releaseref-created"><td><code>created</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td></td>
</tr>
<tr id="releaseref-revision"><td><code>revision</code>
      
<br/>
<code>string</code>
</td>
<td></td>
</tr>
</tbody>
</table>


#### ReleaseSourceSpec     {#releasesourcespec}



**Appears in:**

- [ReleaseSource](#releasesource)


ReleaseSourceSpec is the deprecated union: only oci. New sources use
OCIReleaseSource or HTTPReleaseSource.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="releasesourcespec-oci"><td><code>oci</code>
      
<br/>
<a href="#ocisource"><code>OCISource</code></a>
</td>
<td>OCI lists tags of an OCI repository.</td>
</tr>
<tr id="releasesourcespec-interval"><td><code>interval</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#duration-v1-meta"><code>Duration</code></a>
</td>
<td>Interval between syncs. Jittered +-10% by the controller.</td>
</tr>
<tr id="releasesourcespec-suspend"><td><code>suspend</code>
      
<br/>
<code>bool</code>
</td>
<td>Suspend stops syncing while true.</td>
</tr>
<tr id="releasesourcespec-retention"><td><code>retention</code>
      
<br/>
<a href="#retention"><code>Retention</code></a>
</td>
<td>Retention controls when whole old slices are dropped.</td>
</tr>
</tbody>
</table>


#### ReleaseSourceStatus     {#releasesourcestatus}



**Appears in:**

- [HTTPReleaseSource](#httpreleasesource)

- [OCIReleaseSource](#ocireleasesource)

- [ReleaseSource](#releasesource)


ReleaseSourceStatus defines the observed state of ReleaseSource.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="releasesourcestatus-observedgeneration"><td><code>observedGeneration</code>
      
<br/>
<code>int64</code>
</td>
<td></td>
</tr>
<tr id="releasesourcestatus-newest"><td><code>newest</code>
      
<br/>
<a href="#releaseref"><code>ReleaseRef</code></a>
</td>
<td>Newest is the newest release in the catalogue.</td>
</tr>
<tr id="releasesourcestatus-count"><td><code>count</code>
      
<br/>
<code>int32</code>
</td>
<td>Count of releases in the catalogue.</td>
</tr>
<tr id="releasesourcestatus-slicecount"><td><code>sliceCount</code>
      
<br/>
<code>int32</code>
</td>
<td>SliceCount is the number of ReleaseSlices of this source. Slice names
are not listed (an unbounded catalogue would overflow any list bound);
readers select slices by the kuberik.com/release-source label.</td>
</tr>
<tr id="releasesourcestatus-openslice"><td><code>openSlice</code>
      
<br/>
<code>string</code>
</td>
<td>OpenSlice is the name of the slice taking new releases ("" if none).</td>
</tr>
<tr id="releasesourcestatus-backfillcomplete"><td><code>backfillComplete</code>
      
<br/>
<code>bool</code>
</td>
<td>BackfillComplete is true once the catalogue reaches back to the
retention window (or the registry has no older tags). While false the
controller keeps walking older tags in policy-descending order.</td>
</tr>
<tr id="releasesourcestatus-nextsliceindex"><td><code>nextSliceIndex</code>
      
<br/>
<code>int32</code>
</td>
<td></td>
</tr>
<tr id="releasesourcestatus-artifact"><td><code>artifact</code>
      
<br/>
<a href="#artifactmetadata"><code>ArtifactMetadata</code></a>
</td>
<td>Artifact metadata of the newest release.</td>
</tr>
<tr id="releasesourcestatus-cursor"><td><code>cursor</code>
      
<br/>
<code>string</code>
</td>
<td>Cursor is source-opaque (e.g. an ETag).</td>
</tr>
<tr id="releasesourcestatus-lastsynctime"><td><code>lastSyncTime</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#time-v1-meta"><code>Time</code></a>
</td>
<td></td>
</tr>
<tr id="releasesourcestatus-conditions"><td><code>conditions</code>
      
<br/>
<a href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.33/#condition-v1-meta"><code>[]Condition</code></a>
</td>
<td>Conditions: Ready, SourceReachable, Syncing, RevisionFound, and Deprecated
on the deprecated ReleaseSource kind.</td>
</tr>
</tbody>
</table>


#### Retention     {#retention}



**Appears in:**

- [HTTPReleaseSourceSpec](#httpreleasesourcespec)

- [OCIReleaseSourceSpec](#ocireleasesourcespec)

- [ReleaseSourceSpec](#releasesourcespec)


Retention mirrors Rollout.availableReleasesRetentionDays / MinCount.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="retention-days"><td><code>days</code>
      
<br/>
<code>int32</code>
</td>
<td>Days after which a release counts as expired. 0 means age never expires anything.</td>
</tr>
<tr id="retention-mincount"><td><code>minCount</code>
      
<br/>
<code>int32</code>
</td>
<td>MinCount is the number of newest releases always kept.</td>
</tr>
</tbody>
</table>


#### SemVerPolicy     {#semverpolicy}



**Appears in:**

- [OrderPolicy](#orderpolicy)


SemVerPolicy orders tags by semantic version within a range.

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="semverpolicy-range"><td><code>range</code>
      
<br/>
<code>string</code>
</td>
<td></td>
</tr>
</tbody>
</table>


#### TagFilter     {#tagfilter}



**Appears in:**

- [OCIReleaseSourceSpec](#ocireleasesourcespec)

- [OCISource](#ocisource)


TagFilter filters tags by regular expression (Flux ImagePolicy shape).

<table>
<thead><tr><th width="30%">Field</th><th>Description</th></tr></thead>
<tbody>
    
  
<tr id="tagfilter-pattern"><td><code>pattern</code>
      
<br/>
<code>string</code>
</td>
<td>Pattern is a regular expression tags must match.</td>
</tr>
<tr id="tagfilter-extract"><td><code>extract</code>
      
<br/>
<code>string</code>
</td>
<td>Extract is a capture-group expression applied before ordering.</td>
</tr>
</tbody>
</table>