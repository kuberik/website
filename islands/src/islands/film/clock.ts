/**
 * The hero's wall clock (STORYBOARD section 2). Story second `t` maps to a time of day on a piecewise-linear time-lapse:
 * the wait for a person is fast, the catch plays in near real time. Every CR timestamp is placed through this one map, so every age
 * or timer the product prints agrees with the chrome clock. Pure; no display strings except the clock face.
 */
export const LOOP = 37.0; /* 0.10.0 (owner 2026-11-28, "all sites now doesn't show rolling out waves"): one build; after the canary wave 2 rolls out on the App page's Progress tab, eu-west-1's bake fails and rolls back on its Overview (one change per ~2 s hold, the banner ~4 s), then the App page's Builds card holds ~4 s before the 1 s dissolve */
/** [story second, minutes after 00:00]. 10:11 as the release lands, staging in minutes, the approval wait and the canary compressed, the waves fastest (lane 33) */
const PTS: [number, number][] = [[0, 10 * 60 + 11], [4.4, 10 * 60 + 19], [9.8, 10 * 60 + 40], [15.4, 10 * 60 + 49], [17.6, 10 * 60 + 50.5], [17.65, 10 * 60 + 52.2], [20.6, 10 * 60 + 53], [22.4, 10 * 60 + 54], [26.2, 10 * 60 + 56], [28.2, 10 * 60 + 57.2], [30.4, 10 * 60 + 58], [32.0, 10 * 60 + 58.4], [32.05, 11 * 60 + 1.5], [37.0, 11 * 60 + 3]] /* 0.10.0: us-east-1's 3 min bake completes on the cut to the App page (17.65), wave 2's bakes run near real time (eu-west-1 fails 2 min in, us-east-2 completes at 10:57, 27.9), and the cut back to the App page (32.05) skips the minutes eu-west-1's 4.45 bake took */;

/** seconds after 00:00 at story second `t` (extrapolated linearly outside 0..LOOP) */
export function clockSeconds(t: number): number {
	const n = PTS.length;
	let i = 0;
	while (i < n - 2 && t > PTS[i + 1][0]) i++;
	const [t0, m0] = PTS[i], [t1, m1] = PTS[i + 1];
	return (m0 + ((t - t0) / (t1 - t0)) * (m1 - m0)) * 60;
}
/** the chrome clock face, "10:24" */
export function clockFace(t: number): string {
	const m = Math.floor(clockSeconds(Math.min(Math.max(t, 0), LOOP)) / 60);
	return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
