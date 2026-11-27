/**
 * The hero's wall clock (STORYBOARD section 2). Story second `t` maps to a time of day on a piecewise-linear time-lapse:
 * the wait for a person is fast, the catch plays in near real time. Every CR timestamp is placed through this one map, so every age
 * or timer the product prints agrees with the chrome clock. Pure; no display strings except the clock face.
 */
export const LOOP = 34.4; /* owner 2026-11-27: the bad build's beat first (0-7.6: released, staging fails its bake, rolled back by itself), then the fix's story as it was, 6.0 s later; the all-green end holds 2.8 s, then the 1 s dissolve */
/** [story second, minutes after 00:00]. 10:11 as the release lands, staging in minutes, the approval wait and the canary compressed, the waves fastest (lane 33) */
const PTS: [number, number][] = [[0, 10 * 60 + 11], [3.2, 10 * 60 + 17], [4.8, 10 * 60 + 18], [5.8, 10 * 60 + 18.4], [7.6, 10 * 60 + 20.5], [7.65, 11 * 60 + 20], [10.4, 11 * 60 + 28], [15.8, 11 * 60 + 49], [23.7, 12 * 60 + 1], [30.6, 12 * 60 + 47], [34.4, 12 * 60 + 50]]; /* the bad build: released 10:11, rolled back 10:18 (staging's 1m bake runs near real time, so its timer never reads Finishing); the fix is released at 11:20 (the clock jumps as the chapter changes, 7.6 -> 7.65) */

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
