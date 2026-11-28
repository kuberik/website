import { describe, expect, it } from 'vitest';
import { EV, EVENT_TIMES, eventIndexAt, phaseOf, PLACES, worldAt } from './scenario';
const us1 = PLACES.find((p) => p.site === 'us-east-1')!;
const stg = PLACES.find((p) => p.env === 'staging')!, dev = PLACES.find((p) => p.env === 'dev')!;
const rolloutOf = (t: number, ns = us1.ns) => (worldAt(t).fleet.rollouts as any[]).find((r) => r.metadata.namespace === ns);
/* the catalogue the place reads (release-controller ReleaseSlices, dashboard #69): the Rollout carries no release list of its own */
const tags = (t: number, ns: string) => ((worldAt(t).fleet as any).releaseSlices.items as any[]).filter((s) => s.metadata.namespace === ns).flatMap((s) => s.releases.map((r: any) => r.tag));
describe('film scenario (scene lane 2: release, dev, staging, approve, canary, waves)', () => {
	it('opens on the release: 4.46.0-46 is catalogued from the first frame, every place still runs 4.45.0-45', () => {
		expect(tags(EV.release, PLACES[0].ns)).toEqual(['b-44', 'b-45', 'b-46']);
		expect(rolloutOf(0).status.candidates.map((c: any) => c.tag)).toEqual(['b-46']);
		expect(rolloutOf(0).status.availableReleases).toBeUndefined();
		for (const p of PLACES) expect(phaseOf(p, 0.5)).toBe('old');
	});
	it('dev, then staging, take the release and finish before the approval', () => {
		expect(phaseOf(dev, EV.devGo)).toBe('deploying');
		expect(phaseOf(stg, EV.devDone)).toBe('old');
		expect(rolloutOf(EV.devDone, dev.ns).status.history[0].bakeStatus).toBe('Succeeded');
		expect(EV.devDone).toBeLessThan(EV.stagingGo);
		expect(phaseOf(stg, EV.stagingGo)).toBe('deploying');
		expect(rolloutOf(EV.stagingDone, stg.ns).status.history[0].bakeStatus).toBe('Succeeded');
		expect(EV.stagingDone).toBeLessThan(EV.approved);
	});
	it('the release-approval gate flips at the press; the deploy window is open throughout', () => {
		const g = (t: number, n: string) => rolloutOf(t).status.gates.find((x: any) => x.name === n);
		expect(g(EV.approved - 0.05, 'release-approval').allowedVersions).not.toContain('b-46');
		expect(g(EV.approved, 'release-approval').allowedVersions).toContain('b-46');
		expect(g(0, 'deploy-window').passing).toBe(true);
		expect(g(0, 'release-approval').kind).toBe('approval');
		expect(rolloutOf(EV.promo).status.candidates[0].blockedBy).toEqual(['release-approval']);
		expect(rolloutOf(EV.deploy).status.history[0].approval).toEqual({ name: 'checkout-api-b-46', by: 'oidc:noah-carter' });
		expect(worldAt(EV.approved).detail.approvals.approvals[0].version).toBe('b-46');
	});
	it('tests: Pending -> Running -> Succeeded while the canary pauses on stage 1', () => {
		const ph = (t: number) => worldAt(t).detail.test.status.phase;
		expect([ph(EV.testPending - 0.1), ph(EV.testPending + 0.1), ph(EV.testRunning + 0.1), ph(EV.testPassed + 0.1)]).toEqual(['WaitingForStep', 'Pending', 'Running', 'Succeeded']);
	});
	const euw = PLACES.find((p) => p.site === 'eu-west-1')!, use2 = PLACES.find((p) => p.site === 'us-east-2')!;
	const w3 = PLACES.filter((p) => p.wave === 3);
	const envOf = (t: number, ns: string) => (worldAt(t).fleet.environments as any[]).find((e) => e.metadata.namespace === ns);
	it('us-east-1 bakes 4.46 to the end; then wave 2 takes it by itself (its leader waited on us-east-1\'s bake)', () => {
		expect(rolloutOf(EV.bakeCut).status.history[0]).toMatchObject({ version: { tag: 'b-46' }, bakeStatus: 'InProgress' });
		expect(rolloutOf(EV.us1Done).status.history[0]).toMatchObject({ version: { tag: 'b-46' }, bakeStatus: 'Succeeded' });
		expect(envOf(EV.bakeCut, euw.ns).status.wave.blocker?.site).toBe('us-east-1');
		expect(envOf(EV.pipeCut, euw.ns).status.wave.blocker).toBeUndefined();
		for (const p of [euw, use2]) {
			expect(rolloutOf(EV.w2Deploy - 0.05, p.ns).status.history[0].version.tag).toBe('b-45');
			expect(rolloutOf(EV.w2Deploy, p.ns).status.history[0]).toMatchObject({ version: { tag: 'b-46' }, bakeStatus: 'Deploying' });
			expect(rolloutOf(EV.w2Check, p.ns).status.history[0]).toMatchObject({ version: { tag: 'b-46' }, bakeStatus: 'InProgress' });
		}
	});
	it('0.10.0: eu-west-1 fails its bake and rolls back to 4.45.0-45 by itself; us-east-2 bakes fine', () => {
		const s = (t: number) => rolloutOf(t, euw.ns);
		expect(s(EV.w2Check).spec.autoRollback).toEqual({});
		/* the order the controller acts in: the bake runs, a check fails, then the failed bake and the rollback deploy */
		expect(EV.w2Check < EV.euwCut && EV.euwCut < EV.rbFail && EV.rbFail < EV.rbBack && EV.rbBack < EV.rbBackOk && EV.rbBackOk < EV.app2Cut).toBe(true);
		/* slow: each state change holds ~1.5-2 s, the banner >= 3 s */
		for (const [a, b] of [[EV.pipeCut, EV.w2Deploy], [EV.w2Deploy, EV.w2Check], [EV.w2Check, EV.euwCut], [EV.euwCut, EV.rbFail], [EV.rbFail, EV.rbBack]]) expect(b - a).toBeGreaterThanOrEqual(1.5);
		expect(EV.app2Cut - EV.rbBack).toBeGreaterThanOrEqual(3);
		const hc = (t: number) => ((worldAt(t).fleet as any).healthChecks as any[]).find((h) => h.metadata.namespace === euw.ns).healthChecks.find((c: any) => c.metadata.name.endsWith('error-rate'));
		expect(hc(EV.euwCut).status.status).toBe('Healthy');
		expect(hc(EV.rbFail).status.status).toBe('Unhealthy');
		expect(s(EV.rbFail).status.history[0].bakeStatus).toBe('InProgress');
		const back = s(EV.rbBack).status;
		expect(back.history[0]).toMatchObject({ version: { tag: 'b-45' }, deployKind: 'AutoRollback', rollbackOf: 2, bakeStatus: 'Deploying' });
		expect(back.history[1]).toMatchObject({ id: 2, version: { tag: 'b-46' }, bakeStatus: 'Failed' });
		expect(back.history[1].failedHealthChecks[0].failures[0]).toMatchObject({ severity: 'Critical', rollsBack: true });
		expect(back.conditions.find((c: any) => c.type === 'AutoRollback')).toMatchObject({ status: 'True', reason: 'RolledBack' });
		expect(back.candidates.find((c: any) => c.tag === 'b-46').failedBake).toBe(true);
		expect(hc(EV.rbBackOk).status.status).toBe('Healthy');
		expect(s(EV.rbBackOk).status.history[0].bakeStatus).toBe('InProgress');
		expect(worldAt(EV.rbBackOk).detail.ns).toBe(euw.ns);
		expect(worldAt(EV.euwCut - 0.1).detail.ns).toBe(us1.ns);
		expect(rolloutOf(EV.w2Done1, use2.ns).status.history[0]).toMatchObject({ version: { tag: 'b-46' }, bakeStatus: 'Succeeded' });
		expect(rolloutOf(36.5, use2.ns).status.history[0].version.tag).toBe('b-46');
		expect(rolloutOf(36.5).status.history[0]).toMatchObject({ version: { tag: 'b-46' }, bakeStatus: 'Succeeded' });
		for (let t = 0; t < EV.rbBack; t += 0.25) for (const p of PLACES) expect(rolloutOf(t, p.ns).status.history[0].bakeStatus).not.toBe('Failed');
	});
	it('wave 3 never takes 4.46 (wave.go: a wave-N leader takes only what every wave N-1 region baked Succeeded)', () => {
		for (const p of w3) for (let t = 0; t < 37; t += 0.25) expect(rolloutOf(t, p.ns).status.history[0].version.tag).toBe('b-45');
		for (const p of w3) for (const t of [EV.w2Check, EV.rbBack, 36.5]) expect(rolloutOf(t, p.ns).status.gates.find((g: any) => g.name.startsWith('promotion-')).allowedVersions).not.toContain('b-46');
		const lead = w3.slice().sort((a, b) => a.site!.localeCompare(b.site!))[0];
		expect(envOf(EV.euwCut, lead.ns).status.wave.blocker).toMatchObject({ site: 'eu-west-1', revision: expect.stringMatching(/^e1c7a04/) });
		expect(envOf(EV.rbBackOk, lead.ns).status.wave.blocker).toMatchObject({ site: 'eu-west-1', revision: expect.stringMatching(/^b45a7c2/) });
		expect(envOf(36.5, lead.ns).status.wave.blocker).toBeUndefined();
	});
	it('event indices only move at event times', () => {
		expect(eventIndexAt(EV.rbBack - 0.01) + 1).toBe(eventIndexAt(EV.rbBack));
		expect(EVENT_TIMES[0]).toBe(0);
	});
});
