/**
 * THE FILM'S SCRIPT: what is on screen, where the camera is, and what the chrome says, as pure functions of story second `t`.
 * It names things (surfaces, targets, overlays); Film.svelte resolves the names against the product's real DOM. Camera, dim, cursor, the NEW tag and
 * chrome are landing chrome; every word inside a surface is the product's.
 *
 * LANE 33 (owner 2026-11-12: "too hectic"): Railway's pacing. A shot's framing is set AT its cut, under the cross-fade, and then HOLDS: the
 * camera never moves in front of the viewer.
 * Owner 2026-11-27 ("rollback on staging happens still after all the sites roll out. that doesn't make sense"): the bad build fails in staging first.
 *   App 0-2.4          4.46.0-46 released (the product's toast, the NEW tag); the cursor presses staging in the App page's strip
 *   Staging 2.4-11.0   4.46 deploys, bakes, error-rate fails, rolled back automatically to 4.45 (the banner); the fix 4.47.0-47 is released (toast),
 *                      staging takes it, its checks pass; the cursor presses prod in the strip
 *   Gates 11.0-16.4    a person approves production; Overview 16.4-23.9 the canary in us-east-1, its health checks and bake
 *   App 23.9-34.4      the cursor presses the Progress tab; waves 2 and 3 take the build by themselves; all green, held, the loop dissolves into the opening
 */
import { LOOP } from './clock';
import { EV, FIX_SHIFT } from './scenario';
const S = (x: number) => +(x + FIX_SHIFT).toFixed(2); /* a second of the story as it was, in the fix's place */

export { LOOP };
export type Surf = 'change' | 'rollouts' | 'gates' | 'overview' | 'history' | 'envs' | 'app' | 'stg' | 'pipe';

/** the chapters (chips): label, [from, to), and the settled frame reduced motion seeks to */
export const CHAPTERS = [ /* owner 2026-11-27: the bad build is caught in staging first, then the fix goes all the way (each chapter's view change is the cursor's press) */
	{ key: 'release', label: 'Release', from: 0, to: EV.badDevGo, settled: 1.9 }, /* 4.46.0-46 released (the App page, the product's toast); the cursor presses staging in its strip */
	{ key: 'rollback', label: 'Rollback', from: EV.badDevGo, to: EV.fix, settled: 7.2 }, /* staging's page: 4.46 deploys, bakes, error-rate fails, the bake is Failed and the Rollout deploys 4.45 by itself (the product's banner); prod never takes it */
	{ key: 'fix', label: 'Fix', from: EV.fix, to: EV.gatesCut, settled: S(4.6) }, /* the fix, 4.47.0-47, released (the toast on staging's page); staging takes it, its checks pass; the cursor presses prod */
	{ key: 'gates', label: 'Gates', from: EV.gatesCut, to: EV.ovCut, settled: S(10.1) },
	{ key: 'canary', label: 'Canary', from: EV.ovCut, to: EV.appCut, settled: S(13.6) }, /* the canary, then prod's health checks and bake on the same Overview (one chip: seven did not fit the bar below a ~1053 px window) */
	{ key: 'sites', label: 'All sites', from: EV.appCut, to: LOOP, settled: S(26.5) } /* the App page, its Progress tab pressed, waves 2 and 3 fill it; all green from w3Done1 */
] as const;
/** reduced motion rests on the whole fleet on the new build (the App page's Pipeline tab: every place green, "7 of 7 places") */
export const REST_T = S(26.5);
/* scene lane 6 (owner item 17h): the PHONE tells a shorter story, release -> gates -> pipeline: its player time runs over these story segments back to back
   (each kept chapter whole), so a phone never shows staging, the canary or the health beat. A jump between two kept segments is a played cut, not a seek. */
export const PHONE_KEEP = ['release', 'rollback', 'fix', 'gates', 'sites'] as const; /* owner 2026-11-27: the phone plays the bad build's rollback and the fix's staging too (the cursor's prod press there opens Gates) */
const SEGS = (phone: boolean): [number, number][] => (phone ? CHAPTERS.filter((c) => (PHONE_KEEP as readonly string[]).includes(c.key)).map((c) => [c.from, c.to] as [number, number]) : [[0, LOOP]]);
export const loopOf = (phone: boolean) => SEGS(phone).reduce((n, [a, b]) => n + b - a, 0);
/** story second at player second `p` */
export function storyOf(p: number, phone: boolean): number { let q = p; for (const [a, b] of SEGS(phone)) { if (q < b - a) return +(a + q).toFixed(3); q -= b - a; } return LOOP - 0.001; }
/** player second at story second `t` (a story second outside the phone's segments maps to the next kept one's start) */
export function playerOf(t: number, phone: boolean): number { let n = 0; for (const [a, b] of SEGS(phone)) { if (t < b) return n + Math.max(0, t - a); n += b - a; } return 0; }
/** the chapters the chip bar offers (the phone: three) */
export const chaptersFor = (phone: boolean) => CHAPTERS.map((c, i) => ({ ...c, i })).filter((c) => !phone || (PHONE_KEEP as readonly string[]).includes(c.key));
export const chapterAt = (t: number) => Math.max(0, CHAPTERS.findIndex((c) => t >= c.from && t < c.to));
export const chapterFill = (t: number) => { const c = CHAPTERS[chapterAt(t)]; return Math.min(1, Math.max(0, (t - c.from) / (c.to - c.from))); };

/** which surface the window shows: two views (RAILWAY.md: one app, few views, the full-view swap is a short cross-fade) */
/* scene lane 3 (owner checklist): the App page (the release, NEW), staging's rollout page (staging deploys quickly, then its health checks hold for the whole
   bake), the prod rollout's Gates tab (the person approves there) and its Overview (canary and tests), then the change's page (every site, wave by wave) */
const SURF: [number, Surf][] = [[0, 'app'], [EV.badDevGo, 'stg'], [EV.gatesCut, 'gates'], [EV.ovCut, 'overview'], [EV.appCut, 'app'], [EV.pipeCut, 'pipe']]; /* staging's page holds the bad build's rollback and the fix's staging */
export const surfAt = (t: number): Surf => [...SURF].reverse().find(([at]) => t >= at)![1];
/** surfaces whose cut comes within `ahead` story seconds (their chunks are fetched before the beat) */
export const upcoming = (t: number, ahead = 3): Surf[] => SURF.filter(([at]) => at > t && at - t <= ahead).map(([, s]) => s);
export const FADE_AT = LOOP - 1;

/** camera: a keyframe is a framing that STARTS at `at`. Scene lane 2: NO zoom (s = 1 always; RAILWAY.md section 3). A keyframe only says where the page is scrolled, set at a cut. */
export type Move = { at: number; to: string; s: number; dur: number; ease: string; dim?: string; min?: number; desk?: boolean; hole?: string; dimOff?: number; beside?: string; rows?: string; h?: number; foot?: boolean /* scene lane 4: frame so the target is the window's foot */; pad?: number /* the room above a top-framed target (default 24) */; keep?: boolean /* scene lane 6: keep the subject where the previous framing of the same subject on this view put it (0 px) */; stay?: boolean /* scene lane 2: s = 1 and the page is not scrolled; only the dim's hole moves */ };
const EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)';
export const CAMERA: Move[] = [ /* scene lane 3: one fixed scale; a framing is set AT a cut or a chapter boundary (dur 0) and holds */
	{ at: 0, to: 'rest', s: 1, dur: 0, ease: EXPO },
	{ at: EV.badDevGo, to: 'rest', s: 1, dur: 0, ease: EXPO }, /* staging's rollout page from its top (the cursor pressed staging in the App page's strip) */
	{ at: EV.rbCut - 0.02, to: 'pipeline', s: 1, pad: 68 /* the strip above it */, dur: 0, ease: EXPO }, /* as staging takes 4.46.0-46 its header grows; the frame cuts to the strip and the pipeline: 4.46 deploys, its bake runs */
	{ at: EV.rbFail, to: 'health-checks', s: 1, pad: 10, dur: 0, ease: EXPO }, /* then its Health checks card, whole: error-rate failing (a same-view re-frame: under a still, dissolved) */
	{ at: EV.rbBack, to: 'rb-banner', s: 1, pad: 58, dur: 0, ease: EXPO }, /* then the product's "Rolled back automatically" banner above the pipeline (4.45.0-45 deploying, then baking); the fix's toast lands over it */
	{ at: EV.stagingGo, to: 'pipeline', s: 1, pad: 68, dur: 0, ease: EXPO }, /* AT the reflow (the banner leaves, the header grows): a same-view re-frame under a still */ /* the fix: staging takes 4.47.0-47 (the banner gives way to the new deploy); the strip and the pipeline, as for 4.46 */
	{ at: EV.gatesCut, to: 'gates-phone-node', s: 1, dur: 0, ease: EXPO }, /* the phone: the Gates card at 390 (the product's list form, owner ruling): every gate tile and the rollout they feed, whole. Scene lane 6: one frame for the whole beat (the banner's text changes at 5.5 and 8.7; framed on it the phone re-framed twice) */
	/* scene lane 7 (AD r2 P0-1): no phone re-frame at the approval: the frame holds (phoneAnchor keeps the tiles where they stood) and the reflow under the cover plays as a slide, not a dissolve that printed every row twice */
	{ at: EV.gatesCut, to: 'gates-card', s: 1, pad: 10, keep: true /* scene lane 7: re-anchors through the approval hold the card's top (0 px) */, desk: true, dur: 0, ease: EXPO }, /* scene lane 5 (item 14): the whole Gates card, title to the graph's foot, at the frame's top */
	/* scene lane 7 (AD r2 P0-1): no desktop re-frame at the approval either (a same-view re-frame takes a still and dissolves: the double print); the cut's framing holds the card's top and the reflow slides (FLIP_AT) */
	{ at: EV.ovCut, to: 'pipeline', s: 1, foot: true, dur: 0, ease: EXPO }, /* its Overview: the pipeline card through the canary */
	{ at: EV.step2Done, to: 'health-checks', s: 1, pad: 10, dur: 0, ease: EXPO }, /* scene lane 4: the same page, cut to its Health checks card: kustomization, error-rate, latency-p99 pass one by one */
	{ at: EV.bakeCut, to: 'pipeline', s: 1, foot: true, dur: 0, ease: EXPO }, /* then back to the pipeline: its Check step holds the bake (the timer bar) to the end */
	{ at: EV.appCut, to: 'rest', s: 1, dur: 0, ease: EXPO }, /* scene lane 6: the App page from its top (the tab strip the cursor presses) */
	{ at: EV.pipeCut, to: 'pipe-prod', s: 1, dur: 0, ease: EXPO }, /* scene lane 5, the phone: the Pipeline card stacks its stages; the frame holds its prod lane (three waves) */
	{ at: EV.pipeCut, to: 'rest', s: 1, desk: true, dur: 0, ease: EXPO },
	{ at: EV.w3Done1 + 0.3, to: 'pipe-head', s: 1, pad: 10, dur: 0, ease: EXPO }, /* scene lane 7 (AD r1 P0-2, item 17d): the phone re-frames onto the Pipeline card's header once every site is green, so the held end shows "7 of 7 places" (a same-view re-frame: under a still, dissolved) */
	{ at: EV.w3Done1 + 0.3, to: 'rest', s: 1, desk: true, dur: 0, ease: EXPO }, /* desktop: unchanged (the whole page already shows the header) */ /* scene lane 5: the App page's Pipeline tab, the whole page (header, Pipeline card, In this release) */
];
export const moveAt = (t: number, phone = false): Move => [...CAMERA].reverse().find((m) => t >= m.at && !(phone && m.desk))!;

/** the presses: a person decides. `go` = cursor appears, `press` = the real click, `off` = it fades. */
export type Press = { id: 'prod' | 'approve' | 'confirm' | 'pipeline' | 'staging'; target: string; go: number; press: number; off: number; click?: boolean; phone?: boolean /* scene lane 7: the phone only */ };
/* scene lane 6 (owner item 17b): the cursor causes the view changes. 'prod' and 'pipeline' are presses only (the cut is the film's: a real click on the
   product's link would navigate the landing page); Approve is the product's real click (its confirm opens). No press while a check is pending. */
export const PRESSES: Press[] = [
	{ id: 'staging', target: 'env-staging', go: 1.75, press: 2.2, off: 2.4 }, /* owner 2026-11-27: staging in the App page's strip; the cut to staging's page lands on the press (EV.badDevGo) */
	{ id: 'prod', target: 'env-prod', go: S(4.45), press: S(4.85), off: S(5.0) }, /* the fix's staging is done: prod in staging's strip opens the Gates tab */
	{ id: 'approve', target: 'approve', go: S(6.4), press: S(7.1), off: S(7.4) },
	{ id: 'confirm', target: 'approve-confirm', go: S(7.8), press: S(8.5), off: S(8.7) },
	{ id: 'pipeline', target: 'tab-pipeline', go: S(18.15), press: S(18.65), off: S(18.8) }
];
export const pressAt = (t: number, phone = false): Press | null => PRESSES.find((p) => t >= p.go && t < p.off && (phone || !p.phone)) ?? null;
/** the approval confirm (ApprovalLayer) is open between the first press and the approval landing */
export const confirmOpen = (t: number) => t >= S(7.25) && t < EV.approved;
export const CONFIRM_SURF: Surf = 'gates';

/** the tally (owner item 17e): a check counts the second it passes ON SCREEN. Staging's three on its rollout page (the pipeline's Health checks row), the
 *  canary's test, prod us-east-1's three on its Health checks card, and each later region's three as its node turns green on the Pipeline tab. Dev's
 *  are never on screen. The phone (17h) sees only the Pipeline tab's. A decision counts at the confirm press. */
const PASSED = [EV.hcStagingErr, EV.hcStagingErr, EV.hcStagingLat, EV.testPassed, EV.hcKust, EV.hcErr, EV.hcLat];
const PASSED_SITES = [EV.w2Done0, EV.w2Done1, EV.w3Done0, EV.w3Done1].flatMap((x) => [x, x, x]);
const PEOPLE = [S(8.5)]; /* PRESSES confirm.press */
export const tallyAt = (t: number, phone = false) => ({ passed: [...(phone ? [] : PASSED), ...PASSED_SITES].filter((x) => t >= x).length, failed: 0 /* the tally counts the release that ships (the fix); the bad build's failure is the product's to say (error-rate failing, the banner), and a third tally bit does not fit beside seven chapters at 1280-1440 */, people: PEOPLE.filter((x) => t >= x).length });
export const tallyShown = (t: number, phone = false) => tallyAt(t, phone);

/** Product reflows hidden under a still of the page before them (desktop: none; on the phone every reflow is covered and slides, Film.svelte) */
export const COVER_DESKTOP_AT: number[] = [EV.hcLat]; /* scene lane 7 (AD r2 P0-1): the approval is no longer covered on desktop: it slides (FLIP_AT) */ /* scene lane 5: + the approval landing (the Gates card re-sorts) */ /* scene lane 4: the bake starting grows the pipeline ABOVE the framed Health checks card: covered by a still while the camera takes it up */
/** the reflows that PLAY as a slide (flip.ts, by transform: no layout shift): the release's stop entering the Builds card, staging stepping onto it,
 *  and its pipeline closing again, the approved card leaving the Rollouts list, each wave's regions stepping onto the release (rows travel, flip.ts) */
export const FLIP_AT: number[] = [EV.approved, EV.w3Deploy]; /* owner 2026-11-27: + wave 3 taking the fix: the bad build 4.46 is then behind every place, so the Progress card's release rail (4.46 'oldest' above 4.47) closes to one row and the waves under it slide up */ /* scene lane 7 (AD r2 P0-1, items 10/16): the approval landing (the banner loses a line, the graph rises 24 px, the passed tile re-sorts) plays live as a 300 ms slide: no still that does not match, no double print */ /* scene lane 3: the only reflow on screen: History logs dev's then staging's deploy at its top, and the rows under it slide down one row (flip.ts) */ /* lane 35: the release is there at t=0, staging plays on the Change page's fixed strip, the approve beat cuts before its list re-sorts; only a wave starting adds its event at the top of History (newest first), and the rows under it slide down one row */
/* scene lane 8 (lane 7 OPEN 1): the phone's approval landing slides too (no still: the pre-approval still froze ~0.45 s); its sheet copy fades over the slide */
const nearFlip = (t: number) => FLIP_AT.some((c) => Math.abs(t - c) < 0.35);
export const flipEvent = (t: number, phone: boolean) => { void phone; return nearFlip(t); };
export function coverEvent(t: number, phone: boolean): boolean { return phone ? !nearFlip(t) : COVER_DESKTOP_AT.some((c) => Math.abs(t - c) < 0.35); }

/** the NEW tag: on the newest build's line in the Builds card from the first frame; it shines once, after the loop's wrap dissolve has cleared */
export const NEW_AT = EV.release;
export const NEW_SHINE = 0.9; /* scene lane 6 (item 17c): after the release toast has landed */
