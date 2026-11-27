/**
 * The hero's wall clock (STORYBOARD section 2). Story second `t` maps to a time of day on a piecewise-linear time-lapse:
 * the wait for a person is fast, the catch plays in near real time. Every CR timestamp is placed through this one map, so every age
 * or timer the product prints agrees with the chrome clock. Pure; no display strings except the clock face.
 */
export const LOOP = 28.0; /* 0.10.0 (owner 2026-11-27): one build; after the canary, us-east-1's bake fails and rolls back (15.7-23.7, one change per ~2 s hold, the banner ~4 s), then the App page's Progress tab holds ~3.3 s before the 1 s dissolve */
/** [story second, minutes after 00:00]. 10:11 as the release lands, staging in minutes, the approval wait and the canary compressed, the waves fastest (lane 33) */
const PTS: [number, number][] = [[0, 10 * 60 + 11], [4.4, 10 * 60 + 19], [9.8, 10 * 60 + 40], [15.4, 10 * 60 + 49], [17.6, 10 * 60 + 50.2], [21.6, 10 * 60 + 52.5], [23.7, 10 * 60 + 53.4], [23.75, 10 * 60 + 56], [28.0, 10 * 60 + 57]] /* 0.10.0: the bake and the rollback play near real time; the cut to the App page skips the minutes 4.45's bake took */;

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
