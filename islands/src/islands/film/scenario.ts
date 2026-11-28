/**
 * HERO SCENARIO (35.5 s, lanes 33-36): release 4.46.0-46 of checkout-api ("Add Apple Pay to checkout") appears, staging takes it at once, a person approves
 * production, the canary in prod us-east-1 (wave 1) passes its test and health checks, and waves 2 and 3 (two regions each) then take the build by themselves.
 * 0.10.0 (owner 2026-11-28, "all sites now doesn't show rolling out waves"): ONE build. Its canary in prod us-east-1 passes and bakes, wave 2 (eu-west-1,
 * us-east-2) takes it by itself; during wave 2's bake eu-west-1's error-rate alert fires, its bake fails and the controller rolls eu-west-1 back to
 * 4.45.0-45 by itself (`spec.autoRollback: {}` on every Rollout); us-east-2 bakes fine. Wave 3 never takes 4.46: environment-controller wave.go lets a
 * wave-N leader take only revisions baked Succeeded by EVERY registered member of wave N-1 (completedRevs), and eu-west-1's bake of 4.46 Failed.
 *
 * `worldAt(t)` returns what the dashboard's own API would answer at story second `t`: raw Rollout / Environment / Kruise Rollout / RolloutTest /
 * Kustomization / HealthCheck / RolloutGate / RolloutDependency / RolloutSchedule CRs, and release-controller's catalogue (ReleaseSource + ReleaseSlice per place;
 * a Rollout carries only `spec.releaseSourceRef`, `status.releaseSource` and `status.candidates`, dashboard 07348479 #69/#120). Nothing in this file is a display string except GitHub's
 * own data (PR titles, people). The product's own view-models draw every word.
 * `EV` is the event table: the story seconds at which a CR changes (also what the film's data snapshots key on, see eventIndexAt()).
 */
import type { FleetSource } from '$lib/components/home/sketch/fleet-source.svelte';
import { release, gate, prChange, catalogue, slicesStatus } from '../shared/cr';
import { extras } from '../surfaces/fleet';
import { clockSeconds } from './clock';

export const APP = 'checkout-api';
/** the viewer: an approver on the platform team. The product offers Approve on OTHER people's changes (home-view `elsewhere`), so the author (olivia-bennett) is not who presses it. */
export const VIEWER = 'noah-carter';
/** 2026-11-10 00:00 UTC, a Tuesday (the deploy window is weekdays) */
const DAY_MS = Date.parse('2026-11-10T00:00:00Z');
export const AUTHOR = 'olivia-bennett';
type Any = any;

/** story seconds at which a CR changes (script.ts shots: App 0-2.2, Change 2.2-7, Rollouts 7-10.7, Overview 10.7-19.9, Change 19.9-35.5) */
export const EV = {
	/* scene lane 2 (owner 2026-11-12, "calm, like Railway"): two views, the App page and the prod us-east-1 Overview. One state change at a time, then a hold */
	/* scene lane 3 (owner checklist 2026-11-12): six beats on three views. Release (App) | staging, quickly | health checks on the staging rollout page |
	   gates on the prod rollout's Gates tab (the cursor approves there) | canary + tests on its Overview | every site on the Change page */
	/* scene lane 4 (owner 2026-11-12, item 13: health checks come AFTER the canary): release | staging, quickly | gates + approve | canary + tests | prod's
	   health checks and bake on the same Overview, as its pipeline runs them | every site */
	/* scene lane 6 (owner item 17, 2026-11-12): the cursor causes every view change (prod in staging's strip -> the Gates tab; the App page's Pipeline tab),
	   the canary goes 10% -> test -> 50% -> 100% in ~4 s, the approval lands ~0.6 s before the build moves, the all-green Pipeline tab holds ~3 s; loop 28.2 s */
	release: 0, devGo: 2.4, devCheck: 2.6, hcDevErr: 2.8, hcDevLat: 2.9, devDone: 3.1,
	stagingGo: 3.2, check: 3.5, hcStagingErr: 3.7, hcStagingLat: 3.8, stagingDone: 4.4, /* staging rolls out quickly: deploy, checks, a short bake */
	gatesCut: 5.0, promo: 5.5, /* the cursor pressed prod in staging's strip at 4.85; the promotion gate opens a sync after staging's bake, on screen */
	approved: 8.7, deploy: 9.8, ovCut: 10.4, /* the confirm is pressed at 8.5; the approver's avatar lands, then the build moves by itself */
	paused1: 10.7, testPending: 10.8, testRunning: 11, testPassed: 12, step2Go: 12.5, step3Go: 13.3, step2Done: 13.8, /* 10% -> test -> 50% -> 100% (step2Done = the canary completed) */
	hcKust: 14.6, hcErr: 15, hcLat: 15.4, bakeCut: 15.7, /* the bake starts as latency-p99 passes; the frame cuts back to the pipeline, its Check step timing the bake */
	/* 0.10.0 (owner 2026-11-28): the waves again. us-east-1's bake completes ON the cut to the App page (the cursor pressed "All environments"); the cursor
	   presses its Progress tab; wave 2 takes 4.46 (one selection, both regions), its checks pass and both bake. The cursor presses eu-west-1's row: its
	   Overview, one state change per ~2 s hold: error-rate fails (the bake clock holds) -> the bake is Failed and the Rollout deploys 4.45.0-45 again (one
	   reconcile: AutoRollback, rollbackOf; the product's banner, held ~4 s) -> 4.45 healthy and baking. us-east-2's bake completes off screen (27.9). The
	   Failed bake has no moment of its own: while the controller picks a target (AutoRollback Unknown/RollbackPending) the dashboard prints "Failed, not rolled
	   back" (FailurePanel), which would be false. Then "All environments": the App page's Builds card says eu-west-1 rolled back (4.46.0-46 failed
	   there), us-east-2 healthy on 4.46, wave 3 never took it */
	us1Done: 17.65, appCut: 17.65, pipeCut: 19.05,
	w2Deploy: 20.6, w2Check: 22.4, euwCut: 24.25,
	rbFail: 26.2, w2Done1: 27.9, rbBack: 28.2, rbBackOk: 30.4,
	app2Cut: 32.05 /* eu-west-1's 4.45 bake completes on the cut (clock.ts skips its minutes) */
} as const;
/** every story second a CR changes at: the film re-derives its (heavy) data snapshot only when one of these is passed */
export const EVENT_TIMES = [0, ...Object.values(EV)].sort((a, b) => a - b);
export const eventIndexAt = (t: number) => EVENT_TIMES.filter((e) => t >= e).length;

const H = 3600_000;
const SHA = { 44: 'b44d3e19a0c7e5a1f2b8c9d04e6a7b1c2d3e4f50', 45: 'b45a7c2e9d1f03b4a5c6d7e8f9a0b1c2d3e4f561', 46: 'e1c7a04b8d2f19a3c5e7091b3d5f7a9c1e3b5d72' };
/** eu-west-1 from its bake on: 'baking' (every check healthy), 'failing' (the error-rate alert fires; the bake clock holds),
 *  'back' (the bake is Failed and the Rollout deploys 4.45 again: AutoRollback), 'ok' (4.45 healthy, baking), 'done' (4.45's bake completed: on the cut to
 *  the App page, whose clock skips the minutes it took, clock.ts) */
type Rb = 'baking' | 'failing' | 'back' | 'ok' | 'done';
const rbStage = (t: number): Rb | null => (t < EV.w2Check ? null : t < EV.rbFail ? 'baking' : t < EV.rbBack ? 'failing' : t < EV.rbBackOk ? 'back' : t < EV.app2Cut ? 'ok' : 'done');
const short = (sha: string) => sha.slice(0, 7);

type Place = { ns: string; env: 'dev' | 'staging' | 'prod'; site?: string; wave?: number };
export const PLACES: Place[] = [
	{ ns: 'checkout-api-dev', env: 'dev' },
	{ ns: 'checkout-api-staging', env: 'staging' },
	{ ns: 'checkout-api-prod-us-east-1', env: 'prod', site: 'us-east-1', wave: 1 },
	{ ns: 'checkout-api-prod-us-east-2', env: 'prod', site: 'us-east-2', wave: 2 },
	{ ns: 'checkout-api-prod-eu-west-1', env: 'prod', site: 'eu-west-1', wave: 2 },
	{ ns: 'checkout-api-prod-eu-central-1', env: 'prod', site: 'eu-central-1', wave: 3 },
	{ ns: 'checkout-api-prod-ap-southeast-2', env: 'prod', site: 'ap-southeast-2', wave: 3 }
];
const key = (p: Place) => p.site ?? p.env;
const isUS1 = (p: Place) => p.site === 'us-east-1';
/** the region whose bake fails: wave 2's leader (the lowest site name, wave.go) */
export const RB_SITE = 'eu-west-1';
const isRB = (p: Place) => p.site === RB_SITE;
const DEP_NAME = 'checkout-api-needs-payments';
/** the ApprovalPolicy that owns prod's approval gate, the RolloutApproval the viewer's press creates (dashboard approve endpoint: `<rollout>-<version>`), and its approver (the Kubernetes username) */
const APPROVAL_POLICY = 'prod-needs-approval', APPROVAL_NAME = `${APP}-b-46`, APPROVER = `oidc:${VIEWER}`;

/** where a place is, at `t`: which build it runs and what its newest history entry says */
export type Phase = 'old' | 'deploying' | 'checking' | 'done';
/** wave 2 (two regions) takes the build together (one selection, the leader first); eu-west-1 fails its bake and rolls back, us-east-2's bake ends on its
 *  own. Wave 3 never takes 4.46 (wave.go completedRevs: eu-west-1 never baked it Succeeded) */
const LATE: Record<string, { go: number; check: number; done: number }> = {
	'eu-west-1': { go: EV.w2Deploy, check: EV.w2Check, done: Infinity }, 'us-east-2': { go: EV.w2Deploy, check: EV.w2Check, done: EV.w2Done1 }
};
/** scene lane 2: the two environments before production (dev, then staging), each one deploy + two health checks */
const PRE: Record<'dev' | 'staging', { go: number; check: number; hcErr: number; hcLat: number; done: number }> = {
	dev: { go: EV.devGo, check: EV.devCheck, hcErr: EV.hcDevErr, hcLat: EV.hcDevLat, done: EV.devDone },
	staging: { go: EV.stagingGo, check: EV.check, hcErr: EV.hcStagingErr, hcLat: EV.hcStagingLat, done: EV.stagingDone }
};
const preOf = (p: Place) => (p.env === 'prod' ? null : PRE[p.env]);
export function phaseOf(p: Place, t: number): Phase {
	const e = preOf(p); if (e) return t < e.go ? 'old' : t < e.check ? 'deploying' : t < e.done ? 'checking' : 'done';
	if (isUS1(p)) return t < EV.deploy ? 'old' : t < EV.step2Done ? 'deploying' : t < EV.us1Done ? 'checking' : 'done';
	const L = LATE[p.site!]; if (!L) return 'old'; /* wave 3 */
	if (isRB(p) && t >= EV.rbBack) return 'old'; /* rolled back: 4.45 again */
	return t < L.go ? 'old' : t < L.check ? 'deploying' : t < L.done ? 'checking' : 'done';
}
/** eu-west-1 rolled back (from rbBack): it runs 4.45.0-45 again */
export const rolledBack = (p: Place, t: number) => isRB(p) && t >= EV.rbBack;
const onNewBuild = (ph: Phase) => ph !== 'old';

export type Detail = { approvals: Any; catalogue: { source: Any; slices: Any[] }; ns: string; rollout: Any; kustomization: Any; environment: Any; kr: Any; test: Any; gates: Any[]; healthChecks: Any[]; schedules: Any[] };

/** `opt` builds a sibling world for a section island (sections/): `depHold` = payments-svc is still baking the 3.1.0 the release requires, so its
 *  contract holds 4.46.0-46 in every prod place; `approval: false` = prod has no approval gate; `place` = the rollout page's queries answer for this
 *  place (its site, or dev / staging) at every second. The film passes none (its world is unchanged). */
export type WorldOpt = { depHold?: boolean; approval?: boolean; place?: string };
export function worldAt(t: number, opt: WorldOpt = {}): { fleet: FleetSource; github: Record<string, unknown>; detail: Detail } {
	/* THE CLOCK: `now` is the story clock (a Tuesday, UTC), so every absolute time the product prints ("reopens 10:00 UTC", "closes 14:00 UTC") agrees with the chrome clock;
	   each CR timestamp is placed on the same piecewise-linear map (clock.ts), and pre-story ages count back from the first frame. */
	const atMs = (tt: number) => DAY_MS + clockSeconds(tt) * 1000;
	const at = (tt: number) => new Date(atMs(tt)).toISOString();
	const STORY0 = atMs(0);
	const ago = (ms: number) => STORY0 - ms;
	const rel = (n: number, sha: string, createdMs: number) => release(`b-${n}`, `4.${n}.0-${n}`, sha, createdMs);
	const R44 = rel(44, SHA[44], ago(30 * H)), R45 = rel(45, SHA[45], ago(4 * H));
	const R46 = { ...rel(46, SHA[46], atMs(EV.release)), requires: { payments: '^3.1.0' } };
	const out46 = t >= EV.release; /* lane 35: the release exists from the first frame (an inserted row pushed the 4.45 group down) */
	const RELS = out46 ? [R44, R45, R46] : [R44, R45];
	const rbOf = (p: Place) => (isRB(p) ? rbStage(t) : null);
	const deployed = (p: Place) => onNewBuild(phaseOf(p, t));

	/* ---- history: the API's own entry shape (rollout-controller api/v1alpha1 DeploymentHistoryEntry + rollout_controller.go): `message` = generateDeploymentMessage ("Automatic deployment", or the person's explanation), `bakeStatusMessage` = the bake's own sentence, `bakeStartTime` is nil until the health checks first turn healthy, `triggeredBy` System is named "rollout-controller", a failed bake carries failedHealthChecks {name, namespace, message, observations} ---- */
	const DONE_MSG = 'Bake time completed successfully (no errors within bake time).', WAIT_MSG = 'Waiting for health checks to become healthy before starting bake.', START_MSG = 'Bake started, monitoring for errors.';
	const sys = { kind: 'System', name: 'rollout-controller' };
	const auto = 'Automatic deployment';
	const base = { id: 1, version: R45, timestamp: new Date(ago(3 * H)).toISOString(), message: auto, bakeStatus: 'Succeeded', bakeStatusMessage: DONE_MSG, bakeStartTime: new Date(ago(3 * H)).toISOString(), bakeEndTime: new Date(ago(3 * H) + 600_000).toISOString(), triggeredBy: sys };
	/* the controller starts a bake (bakeStartTime, InProgress, "Bake started...") only once EVERY health check is Healthy with a fresh lastChangeTime (rollout_controller.go ~1950-1984); until then the entry is Deploying and "Waiting for health checks to become healthy before starting bake." */
	const startOf = (p: Place) => (preOf(p) ? preOf(p)!.go : isUS1(p) ? EV.deploy : LATE[p.site!]?.go ?? Infinity);
	const bakeAt = (p: Place) => (preOf(p) ? preOf(p)!.hcLat : isUS1(p) ? EV.hcLat : LATE[p.site!]?.check ?? Infinity);
	const doneAt = (p: Place) => (preOf(p) ? preOf(p)!.done : isUS1(p) ? EV.us1Done : LATE[p.site!]?.done ?? Infinity);
	const baking = (p: Place) => t >= bakeAt(p);
	function history(p: Place): Any[] {
		const s = rbOf(p);
		/* a prod place took b-46 through its approval gate: the entry names the RolloutApproval that let it through (rollout-controller history[].approval, `by` = the approval.kuberik.com/by annotation the dashboard's approve endpoint writes) */
		const approval = p.env === 'prod' ? { approval: { name: APPROVAL_NAME, by: APPROVER } } : {};
		if (s) {
			/* eu-west-1 in wave 2: the bake runs, the error-rate alert fires (Critical: the alert's severity label), the bake fails, and only then does the
			   controller deploy the newest earlier build that baked (AutoRollback, rollbackOf = the failed entry) */
			const failed = s === 'back' || s === 'ok' || s === 'done';
			const failures = [{ source: 'Alert HighErrorRate', kind: 'Alert', severity: 'Critical', reason: 'AlertFiring', message: `Alert firing for app=${APP}`, rollsBack: true, why: 'AtOrAboveThreshold' }];
			const e46 = { id: 2, version: R46, timestamp: at(EV.w2Deploy), message: auto, deployKind: 'Automatic', ...approval,
				...(failed ? { bakeStatus: 'Failed', bakeStatusMessage: 'Health check error-rate failed', bakeStartTime: at(EV.w2Check), bakeEndTime: at(EV.rbBack), failedHealthChecks: [{ name: `${APP}-error-rate`, namespace: p.ns, class: 'prometheus-alert', message: `Alert firing for app=${APP}`, failures, observations: [] }] }
					: { bakeStatus: 'InProgress', bakeStatusMessage: START_MSG, bakeStartTime: at(EV.w2Check), ...(s === 'failing' ? { bakeHoldStartTime: at(EV.rbFail) } : {}) }),
				triggeredBy: sys };
			if (!failed) return [e46, base];
			const back = { id: 3, version: R45, timestamp: at(EV.rbBack), message: `Automatic rollback: 4.46.0-46 failed bake (Alert HighErrorRate)`, deployKind: 'AutoRollback', rollbackOf: 2,
				...(s === 'done' ? { bakeStatus: 'Succeeded', bakeStatusMessage: DONE_MSG, bakeStartTime: at(EV.rbBackOk), bakeEndTime: at(EV.app2Cut) } : s === 'ok' ? { bakeStatus: 'InProgress', bakeStatusMessage: START_MSG, bakeStartTime: at(EV.rbBackOk) } : { bakeStatus: 'Deploying', bakeStatusMessage: WAIT_MSG }), triggeredBy: sys };
			return [back, e46, base];
		}
		const ph = phaseOf(p, t);
		if (ph === 'old') return [base];
		const bk = baking(p), done = ph === 'done';
		return [{ id: 2, version: R46, timestamp: at(startOf(p)), message: auto, ...approval, bakeStatus: done ? 'Succeeded' : bk ? 'InProgress' : 'Deploying', bakeStatusMessage: done ? DONE_MSG : bk ? START_MSG : WAIT_MSG, ...(bk ? { bakeStartTime: at(bakeAt(p)) } : {}), ...(done ? { bakeEndTime: at(doneAt(p)) } : {}), triggeredBy: sys }, base];
	}

	/* ---- gates (environment-controller wave.go / the dependency + schedule controllers) ---- */
	const old = ['b-44', 'b-45'], withNew = out46 ? ['b-44', 'b-45', 'b-46'] : old;
	function gates(p: Place): Any[] {
		if (p.env !== 'prod') return [];
		/* wave 1 (us-east-1) may take what staging finished; each later wave what EVERY region of the wave before finished baking (wave.go completedRevs).
		   Wave 2 opens as us-east-1's bake completes; its follower's allow-list is the wave's selection, which is 4.45 again once the leader rolled back
		   (the rollback is the leader's newest deployment; a follower already on 4.46 keeps it: the gate is an allow list). Wave 3: never */
		const promoOpen = out46 && (isUS1(p) ? t >= EV.promo : p.wave === 2 ? t >= EV.us1Done && (isRB(p) || t < EV.rbBack) : false);
		/* `kind` and `displayName` are the dashboard API's own additions to each gate summary (pkg/kubernetes/gatekind.go: by the gate object's owner / labels; the pretty-name annotation) */
		return [
			{ ...gate(`dependency-${DEP_NAME}`, opt.depHold ? old : withNew), kind: 'dependency' },
			{ name: 'deploy-window', passing: true, allowedVersions: null, message: 'Gate is passing', kind: 'schedule', displayName: 'Business hours' },
			{ ...gate(`promotion-prod-${p.site}`, promoOpen ? ['b-46', 'b-45'] : ['b-45']), kind: 'promotion' },
			/* the ApprovalPolicy's gate: its allow-list is the versions a RolloutApproval names (the approval controller), b-46 from the viewer's approval on */
			...(opt.approval === false ? [] : [{ ...gate('release-approval', t >= EV.approved ? withNew : old), kind: 'approval', displayName: 'Release approval' }])
		];
	}

	function rollout(p: Place): Any {
		const gs = gates(p), h = history(p), s = rbOf(p);
		const sl = slicesStatus(APP, RELS, h[0].version.tag, gs);
		/* the hold: 4.46's newest attempt on eu-west-1 failed its bake, so automatic selection skips it (status.candidates[].failedBake) */
		const back = s === 'back' || s === 'ok' || s === 'done';
		if (back && sl.candidates) sl.candidates = sl.candidates.map((c) => (c.tag === 'b-46' ? { ...c, failedBake: true } : c));
		const conditions = back ? [{ type: 'AutoRollback', status: 'True', reason: 'RolledBack', message: 'Rolled back 4.46.0-46 to 4.45.0-45: Alert HighErrorRate failed', lastTransitionTime: at(EV.rbBack), observedGeneration: 1 }] : [];
		return {
			apiVersion: 'kuberik.com/v1alpha1', kind: 'Rollout',
			metadata: { name: APP, namespace: p.ns, labels: { environment: p.site ? `${p.env}-${p.site}` : p.env }, annotations: { 'rollout-dashboard.kuberik.com/source-cluster': p.env } },
			spec: { releaseSourceRef: { name: APP }, versionHistoryLimit: 20, bakeTime: p.env === 'prod' ? '3m' : '1m', autoRollback: {}, healthCheckSelector: { matchLabels: { app: APP, env: p.site ? `${p.env}-${p.site}` : p.env } } },
			status: {
				source: 'github.com/exampleco/checkout-api',
				...sl, history: h, gates: gs, ...(conditions.length ? { conditions } : {})
			}
		};
	}

	/* ---- environment-controller's view (wave.go): members, selected revision, the wave-2 leader's blocker while wave 1 is in flight ---- */
	const leaderOf = (p: Place) => PLACES.filter((q) => q.env === p.env && (q.wave ?? 1) === (p.wave ?? 1)).sort((a, b) => (a.site ?? 'default').localeCompare(b.site ?? 'default'))[0];
	const revOf = (q: Place) => (deployed(q) ? SHA[46] : SHA[45]);
	const bakeOf = (q: Place) => { const s = rbOf(q); if (s) return s === 'back' ? 'Deploying' : s === 'done' ? 'Succeeded' : 'InProgress'; const ph = phaseOf(q, t); return ph === 'deploying' ? 'Deploying' : ph === 'checking' ? (baking(q) ? 'InProgress' : 'Deploying') : 'Succeeded'; };
	function environment(p: Place): Any {
		const lead = leaderOf(p), w = p.wave ?? 1, upEnv = p.env === 'prod' ? 'staging' : p.env === 'staging' ? 'dev' : null;
		const members = PLACES.filter((q) => q.env === p.env || q.env === upEnv).map((q) => ({ environment: q.env, site: q.site ?? 'default', wave: q.wave ?? 1, revision: revOf(q), bakeStatus: bakeOf(q) }))
			.sort((a, b) => a.environment.localeCompare(b.environment) || a.wave - b.wave || a.site.localeCompare(b.site));
		let blocker: Any = null;
		if (lead === p && !deployed(p) && w > 1) {
			/* wave.go Decide (leader, N > 1) + fleet.go blocker(): the previous wave's selection is its leader's newest deployment; while a member (by site) has
			   not baked it Succeeded and nothing newer is allowed, the leader names that member. Wave 3 during wave 2's bake: eu-west-1 on 4.46; after the
			   rollback: eu-west-1 on 4.45 (its rollback is the wave's newest selection) until that bake completes; then Ready, on 4.45 */
			const prev = PLACES.filter((q) => q.env === p.env && (q.wave ?? 1) === w - 1).sort((a, b) => key(a).localeCompare(key(b)));
			const sel = revOf(leaderOf(prev[0]));
			const fresh = sel === SHA[46] || prev.some((q) => rolledBack(q, t)); /* a selection newer than what this wave already baked */
			const notBaked = fresh ? prev.find((q) => (revOf(q) === sel ? bakeOf(q) !== 'Succeeded' : sel === SHA[46])) : undefined;
			if (notBaked) blocker = { reason: 'WaitingFor', environment: notBaked.env, site: notBaked.site ?? 'default', waitingOn: 'Bake', revision: sel };
		} else if (lead === p && !deployed(p) && upEnv) {
			const prev = PLACES.filter((q) => q.env === upEnv);
			const inFlight = prev.find((q) => { const ph = phaseOf(q, t); return ph === 'deploying' || ph === 'checking'; });
			if (inFlight) blocker = { reason: 'WaitingFor', environment: inFlight.env, site: inFlight.site ?? 'default', waitingOn: 'Bake', revision: SHA[46] };
		}
		/* a FOLLOWER carries NO blocker here (wave.go decideFollower): the wave's selection is the leader's newest deployment once the previous wave completed it, and that is the build every site already runs (SHA45), so the follower is Ready with allowed = [that tag]. WaitingFor/Selection only exists while a wave has no selection at all, which this story never has. Only the wave-2 LEADER waits (above): {WaitingFor, waitingOn: Bake, site: <wave-1 site>, revision} and NO outcome (fleet.go blocker()). */
		const cond = (type: string, status: string, reason: string, message: string) => ({ type, status, reason, message, lastTransitionTime: at(0) });
		return {
			apiVersion: 'environments.kuberik.com/v1alpha1', kind: 'Environment',
			metadata: { name: APP, namespace: p.ns, annotations: { 'rollout-dashboard.kuberik.com/source-cluster': p.env } },
			spec: { environment: p.env, name: 'checkout-api-service', rolloutRef: { name: APP }, backend: { type: 'github', project: 'exampleco/checkout-api', secret: 'github-token' }, ...(p.site ? { site: p.site, wave: p.wave } : {}) },
			status: {
				...(p.env !== 'prod' ? {} : { rolloutGateRef: { name: `promotion-prod-${p.site}` } }),
				currentVersion: deployed(p) ? 'b-46' : 'b-45', lastStatusChangeTime: rolledBack(p, t) ? at(EV.rbBack) : deployed(p) ? at(startOf(p)) : new Date(ago(3 * H)).toISOString(),
				wave: { site: p.site ?? 'default', environment: p.env, name: 'kuberik-checkout-api-service', wave: w, role: lead === p ? 'Leader' : 'Follower', leader: lead.site ?? 'default', selectedRevision: revOf(lead), members, ...(blocker ? { blocker } : {}) },
				conditions: [blocker ? cond('WaveReady', 'False', 'WaitingFor', `${blocker.environment}/${blocker.site} bake on ${short(blocker.revision)}`) : cond('WaveReady', 'True', 'Ready', 'site may deploy the allowed versions'), cond('LockstepConsistent', 'True', 'Consistent', 'all members agree on lockstep')]
			}
		};
	}

	/* ---- the canary (Kruise Rollout) and its RolloutTest, per place ---- */
	function kruise(p: Place): { kr: Any; test: Any | null } {
		const ph = phaseOf(p, t);
		let idx = isUS1(p) ? 3 : 2, st = 'Completed', upd = at(-1);
		if (ph !== 'old' && !isUS1(p)) {
			/* staging and wave 2: 25 % then 100 %, no test; the check (bake) follows the last step (wave 2: one state change, deploying until its checks pass) */
			const go = startOf(p), end = preOf(p) ? preOf(p)!.check : LATE[p.site!].check, mid = preOf(p) ? go + 0.25 : end;
			idx = t < mid ? 1 : 2; st = t < end ? 'StepInProgress' : 'Completed'; upd = at(t < mid ? go : t < end ? mid : end);
		}
		const KR = `checkout-api-canary-${key(p)}`;
		let testPhase = 'WaitingForStep';
		if (rolledBack(p, t)) upd = at(EV.rbBack); /* Kruise sees the stable revision again: a fast rollback, no canary steps */
		if (isUS1(p)) {
			if (t >= EV.deploy) {
				idx = t < EV.step2Go ? 1 : t < EV.step3Go ? 2 : 3; /* scene lane 6 (item 17g): 10 %, then 50 %, then 100 % */
				st = t < EV.paused1 ? 'StepInProgress' : t < EV.step2Go ? 'StepPaused' : t < EV.step2Done ? 'StepInProgress' : 'Completed';
				upd = at(t < EV.paused1 ? EV.deploy : t < EV.step2Go ? EV.paused1 : t < EV.step3Go ? EV.step2Go : t < EV.step2Done ? EV.step3Go : EV.step2Done);
			}
			testPhase = t < EV.testPending ? 'WaitingForStep' : t < EV.testRunning ? 'Pending' : t < EV.testPassed ? 'Running' : 'Succeeded';
		}
		/* TRUTH R11: no pause duration; the step-1 bake time (20 s) runs from the moment the tests passed (stepgate writes step-1-ready-at) */
		const bake = isUS1(p) ? { 'rollout.kuberik.io/step-1-bake-time': '20s', ...(t >= EV.testPassed && t < EV.step2Go ? { 'internal.rollout.kuberik.io/step-1-ready-at': new Date(atMs(t) - 8_000).toISOString() } : {}) } : {};
		const kr = { apiVersion: 'rollouts.kruise.io/v1beta1', kind: 'Rollout', metadata: { name: KR, namespace: p.ns, annotations: { 'rollout-dashboard.kuberik.com/source-cluster': p.env, ...bake } },
			spec: { strategy: { canary: { steps: isUS1(p) ? [{ traffic: '10%', replicas: '10%' }, { traffic: '50%', replicas: '50%' }, { traffic: '100%', replicas: '100%' }] : [{ traffic: '10%', replicas: '25%' }, { traffic: '100%', replicas: '100%' }] } } },
			status: { canaryStatus: { currentStepIndex: idx, currentStepState: st, lastUpdateTime: upd }, conditions: [] } };
		const test = isUS1(p) ? { apiVersion: 'rollout.kuberik.com/v1alpha1', kind: 'RolloutTest', metadata: { name: 'integration-test', namespace: p.ns },
			spec: { rolloutName: KR, stepIndex: 1, jobTemplate: { template: { spec: { containers: [{ name: 'run', image: 'ghcr.io/exampleco/checkout-api-it:b-46' }], restartPolicy: 'Never' } } } }, status: { phase: testPhase } } : null;
		return { kr, test };
	}
	const kustomization = (p: Place) => ({
		apiVersion: 'kustomize.toolkit.fluxcd.io/v1', kind: 'Kustomization',
		metadata: { name: `checkout-api-${key(p)}`, namespace: p.ns, annotations: { 'rollout.kuberik.com/substitute.CHECKOUT_API_VERSION.from': APP, 'rollout-dashboard.kuberik.com/source-cluster': p.env } },
		spec: {}, status: { conditions: [], inventory: { entries: [{ id: `${p.ns}_checkout-api-canary-${key(p)}_rollouts.kruise.io_Rollout` }] } }
	});

	/* ---- health checks: pending while a build deploys, then healthy (staging: error-rate first, then latency; us-east-1 the same; wave 2 both at its check) ---- */
	function healthChecks(p: Place) {
		const ph = phaseOf(p, t);
		const mk = (name: 'kustomization' | 'error-rate' | 'latency-p99') => {
			let status = 'Healthy', since = -1; /* story second of the latest status transition (the check's lastChangeTime) */
			const kz = name === 'kustomization', message = kz ? 'Kustomization is reconciled · 4/4 ready' : `No alerts firing for labels map[alertname:${name === 'error-rate' ? 'HighErrorRate' : 'HighLatencyP99'} app:${APP}]`;
			const s = rbOf(p);
			if (s === 'failing' || s === 'back' || s === 'ok' || s === 'done') {
				/* eu-west-1: error-rate's alert fires during the bake and stays a witness on the failed bake; pending while 4.45 deploys again; then healthy */
				const er = name === 'error-rate';
				if (er && s === 'failing') {
					return { apiVersion: 'kuberik.com/v1alpha1', kind: 'HealthCheck', metadata: { name: `${APP}-${name}`, namespace: p.ns, labels: { app: APP }, annotations: { 'kuberik.com/display-name': name } }, spec: { class: 'prometheus-alert' },
						status: { status: 'Unhealthy', message: `Alert firing for app=${APP}`, lastChangeTime: at(EV.rbFail), lastErrorTime: at(EV.rbFail), failures: [{ source: 'Alert HighErrorRate', kind: 'Alert', severity: 'Critical', reason: 'AlertFiring', message: `Alert firing for app=${APP}`, firstSeenTime: at(EV.rbFail) }], observations: [] } };
				}
				if (s === 'back') status = 'Pending';
				const changed = s === 'back' ? at(EV.rbBack) : s === 'ok' || s === 'done' ? at(EV.rbBackOk) : at(EV.w2Check);
				return { apiVersion: 'kuberik.com/v1alpha1', kind: 'HealthCheck', metadata: { name: `${APP}-${name}`, namespace: p.ns, labels: { app: APP }, annotations: kz ? { 'healthcheck.kuberik.com/kustomization': `checkout-api-${key(p)}`, 'kuberik.com/display-name': 'kustomization' } : { 'kuberik.com/display-name': name } }, spec: { class: kz ? 'kustomization' : 'prometheus-alert' },
					status: { status, message, lastChangeTime: changed, ...(er && (s === 'ok' || s === 'done') ? { lastErrorTime: at(EV.rbFail) } : {}), observations: [] } };
			}
			if (ph !== 'old') {
				const turn = preOf(p) ? (name === 'latency-p99' ? preOf(p)!.hcLat : preOf(p)!.hcErr) : isUS1(p) ? (kz ? EV.hcKust : name === 'error-rate' ? EV.hcErr : EV.hcLat) : LATE[p.site!].check;
				if (t < turn) { status = 'Pending'; since = startOf(p); } else since = turn;
			}
			return { apiVersion: 'kuberik.com/v1alpha1', kind: 'HealthCheck', metadata: { name: `${APP}-${name}`, namespace: p.ns, labels: { app: APP }, annotations: kz ? { 'healthcheck.kuberik.com/kustomization': `checkout-api-${key(p)}`, 'kuberik.com/display-name': 'kustomization' } : { 'kuberik.com/display-name': name } }, spec: { class: kz ? 'kustomization' : 'prometheus-alert' },
				status: { status, message, lastChangeTime: at(since), observations: [] } };
		};
		return { metadata: { namespace: p.ns, name: APP, annotations: { 'rollout-dashboard.kuberik.com/source-cluster': p.env } }, healthChecks: [mk('kustomization'), mk('error-rate'), mk('latency-p99')] };
	}

	function dependencies() {
		const open = !opt.depHold; /* the film: payments already serves 3.1.0, the contract never holds this release (a section's depHold: it still serves 3.0.2) */
		return PLACES.filter((p) => p.env === 'prod').map((p) => ({
			apiVersion: 'kuberik.com/v1alpha1', kind: 'RolloutDependency', metadata: { name: DEP_NAME, namespace: p.ns, annotations: { 'rollout-dashboard.kuberik.com/source-cluster': p.env } },
			spec: { contract: 'payments', providerRef: { name: 'payments-svc', namespace: 'payments-svc-prod' } /* scene lane 6: the fleet's payments-svc (surfaces/fleet.ts), so the Gates tile shows the version it runs */, rolloutRef: { name: APP } },
			status: {
				providedVersion: open ? '3.1.0' : '3.0.2', providedTag: open ? 'pay-310' : 'pay-302', admittedVersions: open ? withNew : old,
				blockedReleases: open ? [] : [{ tag: 'b-46', requiredVersion: '^3.1.0', reason: 'ConstraintNotSatisfied' }], gateName: `dependency-${DEP_NAME}`,
				conditions: [{ type: 'Ready', status: 'True', lastTransitionTime: at(0), reason: 'GateSynced', message: `Gate dependency-${DEP_NAME} allows ${open ? 3 : 2} release(s)` },
					open ? { type: 'Satisfied', status: 'True', lastTransitionTime: at(-1), reason: 'DependencySatisfied', message: 'No release is waiting on contract "payments"' }
						: { type: 'Satisfied', status: 'False', lastTransitionTime: at(0), reason: 'WaitingForProvider', message: 'Waiting for payments-svc-prod/payments-svc to serve contract "payments" at a version satisfying release(s) [b-46] (deployed: 3.0.2)' }]
			}
		}));
	}

	const cats = PLACES.map((p) => catalogue(p.ns, p.env, APP, 'ghcr.io/exampleco/checkout-api', RELS));
	const rolloutsAll = PLACES.map(rollout), envsAll = PLACES.map(environment), krs = PLACES.map(kruise), hcs = PLACES.map(healthChecks);
	const ex = extras({ failing: false, only: (a) => a.state === 'rest' || a.name === 'billing-api', ...(opt.depHold ? { states: { 'payments-svc': 'deploying' as const } } : {}) });
	const change = (n: number, title: string, author: string, mergedMs: number, sha: string, files: number) => prChange('exampleco', APP, n, title, author, mergedMs, sha, files);
	const fleet = {
		rollouts: [...rolloutsAll, ...ex.rollouts] as never,
		/* the rollouts list's catalogue siblings (dashboard api/rollouts.ts: `releaseSources` / `releaseSlices`, stamped with the source cluster) */
		releaseSources: { items: [...cats.map((c) => c.source), ...ex.sources] },
		releaseSlices: { items: [...cats.flatMap((c) => c.slices), ...ex.slices] },
		environments: [...envsAll, ...ex.environments] as never,
		rolloutDependencies: { items: dependencies() as never },
		kustomizations: PLACES.map(kustomization) as never,
		kruiseRollouts: krs.map((k) => ({ ...k.kr, apiVersion: 'rollouts.kruise.io/v1alpha1' })) as never,
		changes: [change(101, 'Fix tax rounding on refunds', 'sophia-reed', ago(30 * H), SHA[44], 2), change(108, 'Show saved cards first', 'liam-foster', ago(4 * H), SHA[45], 4), change(112, 'Add Apple Pay to checkout', AUTHOR, atMs(EV.release) - 4 * 60_000, SHA[46], 6), ...ex.changes] as never,
		changesState: 'ok',
		healthChecks: [...hcs, ...ex.hcs] as never,
		github: { configured: true, connected: true, login: VIEWER }, me: VIEWER, now: new Date(atMs(t))
	} as unknown as FleetSource;

	/* ---- GitHub's own answers (commit ranges and lookups) ---- */
	const github: Record<string, unknown> = { ...ex.gh };
	const commit = (sha: string, message: string, author: string) => ({ sha, message, author, commitDate: new Date(ago(H)).toISOString() });
	for (const p of PLACES) {
		const path = `/api/rollouts/${p.ns}/${APP}/commits`;
		github[`${path}?base=${SHA[44]}&head=${SHA[45]}`] = { commits: [commit(SHA[45], '#108 Show saved cards first', 'liam-foster')], additions: 38, deletions: 11, changedFiles: 4 };
		github[`${path}?base=&head=${SHA[44]}`] = { commits: [commit(SHA[44], '#101 Fix tax rounding on refunds', 'sophia-reed')], additions: 21, deletions: 6, changedFiles: 2 };
		github[`${path}?base=${SHA[45]}&head=${SHA[46]}`] = { commits: [commit(SHA[46], '#112 Add Apple Pay to checkout', AUTHOR)], additions: 142, deletions: 9, changedFiles: 6 };
	}
	github[`/api/github/repos/exampleco/${APP}/commits/${SHA[46]}`] = { subject: '#112 Add Apple Pay to checkout', author: AUTHOR };
	github[`/api/github/repos/exampleco/${APP}/commits/${SHA[45]}`] = { subject: '#108 Show saved cards first', author: 'liam-foster' };
	github[`/api/github/repos/exampleco/${APP}/commits/${SHA[44]}`] = { subject: '#101 Fix tax rounding on refunds', author: 'sophia-reed' };

	/* ---- what the rollout page's queries are answered with ---- */
	/* scene lane 3: the rollout page is staging's until the cut to the prod Gates tab, then prod us-east-1's; from the press on its row, eu-west-1's */
	const i1 = opt.place ? PLACES.findIndex((p) => key(p) === opt.place) : t < EV.gatesCut - 0.05 ? PLACES.findIndex((p) => p.env === 'staging') : t < EV.euwCut - 0.05 ? PLACES.findIndex(isUS1) : PLACES.findIndex(isRB);
	const NS = PLACES[i1].ns;
	const rGates = ((rolloutsAll[i1].status.gates ?? []) as Any[]).map((g) => ({
		apiVersion: 'kuberik.com/v1alpha1', kind: 'RolloutGate',
		metadata: { name: g.name, namespace: NS,
			...(g.name.startsWith('dependency-') ? { ownerReferences: [{ apiVersion: 'kuberik.com/v1alpha1', kind: 'RolloutDependency', name: DEP_NAME, uid: 'dep-uid' }] } : {}),
			...(g.name === 'deploy-window' ? { labels: { 'gate.kuberik.com/schedule-name': 'business-hours', 'gate.kuberik.com/schedule-kind': 'RolloutSchedule', 'gate.kuberik.com/rollout-name': APP }, annotations: { 'gate.kuberik.com/pretty-name': 'Business hours' }, ownerReferences: [{ apiVersion: 'kuberik.com/v1alpha1', kind: 'RolloutSchedule', name: 'business-hours', uid: 'sched-uid' }] } : {}),
			...(g.name.startsWith('promotion-') ? { ownerReferences: [{ apiVersion: 'environments.kuberik.com/v1alpha1', kind: 'Environment', name: APP, uid: 'env-uid', controller: true }] } : {}),
			/* the approval controller's gate (design/APPROVALS-API.md §5.1): owned by an ApprovalPolicy, labelled with it */
			...(g.name === 'release-approval' ? { labels: { 'gate.kuberik.com/approval-policy-name': APPROVAL_POLICY, 'gate.kuberik.com/approval-policy-namespace': NS, 'gate.kuberik.com/approval-policy-kind': 'ApprovalPolicy', 'gate.kuberik.com/rollout-name': APP }, annotations: { 'gate.kuberik.com/pretty-name': 'Release approval' }, ownerReferences: [{ apiVersion: 'kuberik.com/v1alpha1', kind: 'ApprovalPolicy', name: APPROVAL_POLICY, uid: 'policy-uid', controller: true, blockOwnerDeletion: true }] } : {}) },
		spec: { rolloutRef: { name: APP }, ...(g.passing !== undefined ? { passing: g.passing } : {}), ...(g.allowedVersions ? { allowedVersions: g.allowedVersions } : {}) }, status: { message: g.message }
	}));
	/* GET .../approvals: the place's RolloutApprovals (the viewer's, from the press on), `by` verified on this cluster */
	const approvals = { byVerified: true, approvals: t >= EV.approved ? [{ name: APPROVAL_NAME, version: 'b-46', by: APPROVER, createdAt: at(EV.approved) }] : [] };
	const detail: Detail = {
		ns: NS, approvals, catalogue: cats[i1], rollout: rolloutsAll[i1], kustomization: kustomization(PLACES[i1]), environment: envsAll[i1], kr: krs[i1].kr, test: krs[i1].test, gates: rGates, healthChecks: hcs[i1].healthChecks,
		schedules: [{ metadata: { name: 'business-hours', namespace: NS, annotations: { 'gate.kuberik.com/pretty-name': 'Business hours' } },
			spec: { action: 'Allow', timezone: 'UTC', rolloutSelector: { matchLabels: { environment: 'prod' } }, rules: [{ name: 'weekdays', timeRange: { start: '10:00', end: '14:00' }, daysOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] }] },
			status: { active: true, nextTransition: new Date(DAY_MS + 14 * 3600_000).toISOString(), managedGates: ['deploy-window'] } }]
	};
	return { fleet, github, detail };
}
