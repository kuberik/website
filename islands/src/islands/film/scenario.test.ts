import { describe, expect, it } from 'vitest';
import { EV, EVENT_TIMES, eventIndexAt, phaseOf, PLACES, worldAt } from './scenario';
const us1 = PLACES.find((p) => p.site === 'us-east-1')!;
const stg = PLACES.find((p) => p.env === 'staging')!, dev = PLACES.find((p) => p.env === 'dev')!;
const rolloutOf = (t: number, ns = us1.ns) => (worldAt(t).fleet.rollouts as any[]).find((r) => r.metadata.namespace === ns);
/* the catalogue the place reads (release-controller ReleaseSlices, dashboard #69): the Rollout carries no release list of its own */
const tags = (t: number, ns: string) => ((worldAt(t).fleet as any).releaseSlices.items as any[]).filter((s) => s.metadata.namespace === ns).flatMap((s) => s.releases.map((r: any) => r.tag));
describe('film scenario (owner 2026-11-27: the bad build is caught in staging, then the fix goes everywhere)', () => {
	it('opens on the bad release: 4.46.0-46 is catalogued from the first frame, every place still runs 4.45.0-45', () => {
		expect(tags(EV.release, PLACES[0].ns)).toEqual(['b-44', 'b-45', 'b-46']);
		expect(rolloutOf(0).status.availableReleases).toBeUndefined();
		for (const p of PLACES) expect(rolloutOf(0.5, p.ns).status.history[0].version.tag).toBe('b-45');
	});
	it('4.46.0-46 fails its bake in staging and is rolled back automatically, before anything reaches prod', () => {
		const s = (t: number) => rolloutOf(t, stg.ns);
		expect(rolloutOf(EV.badDevDone, dev.ns).status.history[0]).toMatchObject({ version: { tag: 'b-46' }, bakeStatus: 'Succeeded' });
		expect(s(EV.rbCut).spec.autoRollback).toEqual({});
		expect(s(EV.rbCut).status.history[0]).toMatchObject({ version: { tag: 'b-46' }, bakeStatus: 'Deploying' });
		expect(s(EV.rbBake).status.history[0]).toMatchObject({ version: { tag: 'b-46' }, bakeStatus: 'InProgress' });
		expect(EV.badDevDone <= EV.rbCut && EV.rbCut < EV.rbBake && EV.rbBake < EV.rbFail && EV.rbFail < EV.rbBack && EV.rbBack < EV.rbBackOk && EV.rbBackOk < EV.fix).toBe(true);
		const hc = (t: number) => ((worldAt(t).fleet as any).healthChecks as any[]).find((h) => h.metadata.namespace === stg.ns).healthChecks.find((c: any) => c.metadata.name.endsWith('error-rate'));
		expect(hc(EV.rbCut).status.status).toBe('Pending');
		expect(hc(EV.rbBake).status.status).toBe('Healthy');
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
		for (let t = 0; t < 34.4; t += 0.25) for (const p of PLACES.filter((q) => q.env === 'prod')) { expect(rolloutOf(t, p.ns).status.history[0].version.tag).not.toBe('b-46'); expect(rolloutOf(t, p.ns).status.gates.find((g: any) => g.name.startsWith('promotion-')).allowedVersions).not.toContain('b-46'); }
		for (const p of PLACES) expect(phaseOf(p, EV.fix - 0.01)).toBe('old');
	});
	it('the fix (4.47.0-47) is released after the rollback; dev, then staging, take it and finish before the approval', () => {
		expect(tags(EV.fix - 0.01, stg.ns)).toEqual(['b-44', 'b-45', 'b-46']);
		expect(tags(EV.fix, stg.ns)).toEqual(['b-44', 'b-45', 'b-46', 'b-47']);
		expect(phaseOf(dev, EV.devGo)).toBe('deploying');
		expect(phaseOf(stg, EV.devDone)).toBe('old');
		expect(EV.devDone).toBeLessThan(EV.stagingGo);
		expect(phaseOf(stg, EV.stagingGo)).toBe('deploying');
		const st = rolloutOf(EV.stagingDone, stg.ns).status;
		expect(st.history.map((h: any) => `${h.version.tag}:${h.bakeStatus}`)).toEqual(['b-47:Succeeded', 'b-45:Succeeded', 'b-46:Failed', 'b-45:Succeeded']);
		expect(st.conditions).toBeUndefined();
		expect(EV.stagingDone).toBeLessThan(EV.approved);
	});
	it('the release-approval gate flips at the press; the deploy window is open throughout', () => {
		const g = (t: number, n: string) => rolloutOf(t).status.gates.find((x: any) => x.name === n);
		expect(g(EV.approved - 0.05, 'release-approval').allowedVersions).not.toContain('b-47');
		expect(g(EV.approved, 'release-approval').allowedVersions).toContain('b-47');
		expect(g(0, 'deploy-window').passing).toBe(true);
		expect(g(0, 'release-approval').kind).toBe('approval');
		expect(rolloutOf(EV.promo).status.candidates[0].blockedBy).toEqual(['release-approval']);
		expect(rolloutOf(EV.deploy).status.history[0].approval).toEqual({ name: 'checkout-api-b-47', by: 'oidc:noah-carter' });
		expect(worldAt(EV.approved).detail.approvals.approvals[0].version).toBe('b-47');
	});
	it('tests: Pending -> Running -> Succeeded while the canary pauses on stage 1', () => {
		const ph = (t: number) => worldAt(t).detail.test.status.phase;
		expect([ph(EV.testPending - 0.1), ph(EV.testPending + 0.1), ph(EV.testRunning + 0.1), ph(EV.testPassed + 0.1)]).toEqual(['WaitingForStep', 'Pending', 'Running', 'Succeeded']);
	});
	it('waves 2 and 3 wait on the wave before, then take the build by themselves; nothing in prod fails', () => {
		for (const p of PLACES.filter((q) => q.env === 'prod' && q !== us1)) {
			expect(rolloutOf(EV.us1Done - 0.1, p.ns).status.history[0].version.tag).toBe('b-45');
			expect(rolloutOf((p.wave === 2 ? EV.w2Deploy : EV.w3Deploy) + 0.1, p.ns).status.history[0].version.tag).toBe('b-47');
			if (p.wave === 3) expect(rolloutOf(EV.w2Deploy + 0.1, p.ns).status.history[0].version.tag).toBe('b-45');
			expect(rolloutOf(EV.w3Done1 + 0.1, p.ns).status.history[0].bakeStatus).toBe('Succeeded');
		}
		const leader = (worldAt(EV.us1Done - 0.1).fleet.environments as any[]).find((e) => e.metadata.namespace === 'checkout-api-prod-eu-west-1');
		expect(leader.status.wave.blocker?.site).toBe('us-east-1');
		for (let t = EV.fix; t < 34.4; t += 0.5) for (const p of PLACES) expect(rolloutOf(t, p.ns).status.history[0].bakeStatus).not.toBe('Failed');
		for (const p of PLACES) expect(rolloutOf(EV.w3Done1 + 0.1, p.ns).status.history[0].version.tag).toBe('b-47');
	});
	it('event indices only move at event times', () => {
		expect(eventIndexAt(EV.w2Deploy - 0.01) + 1).toBe(eventIndexAt(EV.w2Deploy));
		expect(EVENT_TIMES[0]).toBe(0);
	});
});
