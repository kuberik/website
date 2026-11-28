/**
 * THE FILM'S SCRIPT: what is on screen, where the camera is, and what the chrome says, as pure functions of story second `t`.
 * It names things (surfaces, targets, overlays); Film.svelte resolves the names against the product's real DOM. Camera, dim, cursor, the NEW tag and
 * chrome are landing chrome; every word inside a surface is the product's.
 *
 * LANE 33 (owner 2026-11-12: "too hectic"): Railway's pacing. A shot's framing is set AT its cut, under the cross-fade, and then HOLDS: the
 * camera never moves in front of the viewer.
 * 0.10.0 (owner 2026-11-28: "all sites now doesn't show rolling out waves"): ONE build, 4.46.0-46.
 *   Release 0-2.4        the App page, the product's toast, the NEW tag
 *   Staging 2.4-5.0      staging's rollout page: it takes the build and passes; the cursor presses prod
 *   Gates 5.0-10.4       prod us-east-1's Gates tab: a person approves, then the build moves by itself
 *   Canary 10.4-17.65    its Overview: 10% -> test passes -> 50% -> 100%, its three health checks pass, the bake runs; the cursor presses "All environments"
 *   All sites 17.65-24.25 the App page; the cursor presses its Progress tab; wave 2 (eu-west-1, us-east-2) takes 4.46 by itself, its checks pass, both bake;
 *                        the cursor presses eu-west-1's row
 *   Rollback 24.25-37    eu-west-1's Overview, one change per ~2 s hold: the bake runs; error-rate fails; the bake is Failed and 4.45.0-45 deploys again
 *                        (the product's "Rolled back automatically" banner, held ~3.9 s); 4.45 healthy and baking. "All environments": the App page's Builds
 *                        card: us-east-1 and us-east-2 on 4.46, eu-west-1 "Rolled back" (4.46.0-46 failed here), wave 3 never took 4.46 (wave.go)
 */
import { LOOP } from './clock';
import { EV } from './scenario';

export { LOOP };
export type Surf = 'change' | 'rollouts' | 'gates' | 'overview' | 'history' | 'envs' | 'app' | 'stg' | 'pipe' | 'euw';

/** the chapters (chips): label, [from, to), and the settled frame reduced motion seeks to */
export const CHAPTERS = [ /* scene lane 4 (owner item 13): health checks come after the canary. Scene lane 6 (item 17): the cursor's press opens each next view */
	{ key: 'release', label: 'Release', from: 0, to: EV.devGo, settled: 1.9 },
	{ key: 'staging', label: 'Staging', from: EV.devGo, to: EV.gatesCut, settled: 4.6 },
	{ key: 'gates', label: 'Gates', from: EV.gatesCut, to: EV.ovCut, settled: 10.1 },
	{ key: 'canary', label: 'Canary', from: EV.ovCut, to: EV.appCut, settled: 15.5 }, /* 0.10.0: the canary, its health checks and the bake (merged: six chips fit the bar) */
	{ key: 'sites', label: 'All sites', from: EV.appCut, to: EV.euwCut, settled: 23.6 }, /* 0.10.0 (owner 2026-11-28): the App page's Progress tab, wave 2 takes the build by itself */
	{ key: 'rollback', label: 'Rollback', from: EV.euwCut, to: LOOP, settled: 30.0 } /* eu-west-1's bake fails and it rolls back to 4.45 by itself (the product's banner); wave 3 never takes 4.46 */
] as const;
/** reduced motion rests on the outcome (the App page's Builds card: eu-west-1 rolled back, us-east-2 on 4.46, wave 3 untouched) */
export const REST_T = 35.0;
/* scene lane 6 (owner item 17h): the PHONE tells a shorter story, release -> gates -> pipeline: its player time runs over these story segments back to back
   (each kept chapter whole), so a phone never shows staging, the canary or the health beat. A jump between two kept segments is a played cut, not a seek. */
export const PHONE_KEEP = ['release', 'gates', 'sites', 'rollback'] as const; /* 0.10.0: the phone plays the waves and the rollback beat too (its own 390 frames) */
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
const SURF: [number, Surf][] = [[0, 'app'], [EV.devGo, 'stg'], [EV.gatesCut, 'gates'], [EV.ovCut, 'overview'], [EV.appCut, 'app'], [EV.pipeCut, 'pipe'], [EV.euwCut, 'euw'], [EV.app2Cut, 'app']]; /* 0.10.0: the App page, its Progress tab (wave 2), eu-west-1's Overview (the rollback), the App page again */
export const surfAt = (t: number): Surf => [...SURF].reverse().find(([at]) => t >= at)![1];
/** surfaces whose cut comes within `ahead` story seconds (their chunks are fetched before the beat) */
export const upcoming = (t: number, ahead = 3): Surf[] => SURF.filter(([at]) => at > t && at - t <= ahead).map(([, s]) => s);
export const FADE_AT = LOOP - 1;

/** camera: a keyframe is a framing that STARTS at `at`. Scene lane 2: NO zoom (s = 1 always; RAILWAY.md section 3). A keyframe only says where the page is scrolled, set at a cut. */
export type Move = { at: number; to: string; s: number; dur: number; ease: string; dim?: string; min?: number; desk?: boolean; hole?: string; dimOff?: number; beside?: string; rows?: string; h?: number; foot?: boolean /* scene lane 4: frame so the target is the window's foot */; pad?: number /* the room above a top-framed target (default 24) */; keep?: boolean /* scene lane 6: keep the subject where the previous framing of the same subject on this view put it (0 px) */; stay?: boolean /* scene lane 2: s = 1 and the page is not scrolled; only the dim's hole moves */ };
const EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)';
export const CAMERA: Move[] = [ /* scene lane 3: one fixed scale; a framing is set AT a cut or a chapter boundary (dur 0) and holds */
	{ at: 0, to: 'rest', s: 1, dur: 0, ease: EXPO },
	{ at: EV.devGo, to: 'rest', s: 1, dur: 0, ease: EXPO }, /* staging's rollout page: its strip and pipeline, quickly */
	{ at: EV.stagingGo - 0.02, to: 'pipeline', s: 1, pad: 68 /* the strip above it */, keep: true /* b37b17dc pin: the foot-gap lift differs as the pipeline collapses (41 px deploying, 35 px checked); a seek inside the chapter keeps the played framing */, desk: true, dur: 0, ease: EXPO }, /* scene lane 4: as staging takes the build its header grows two lines (the PR, the namespace); the frame cuts to the strip and the pipeline under it, so neither moves on screen */
	{ at: EV.gatesCut, to: 'gates-phone-node', s: 1, dur: 0, ease: EXPO }, /* the phone: the Gates card at 390 (the product's list form, owner ruling): every gate tile and the rollout they feed, whole. Scene lane 6: one frame for the whole beat (the banner's text changes at 5.5 and 8.7; framed on it the phone re-framed twice) */
	/* scene lane 7 (AD r2 P0-1): no phone re-frame at the approval: the frame holds (phoneAnchor keeps the tiles where they stood) and the reflow under the cover plays as a slide, not a dissolve that printed every row twice */
	{ at: EV.gatesCut, to: 'gates-card', s: 1, pad: 10, keep: true /* scene lane 7: re-anchors through the approval hold the card's top (0 px) */, desk: true, dur: 0, ease: EXPO }, /* scene lane 5 (item 14): the whole Gates card, title to the graph's foot, at the frame's top */
	/* scene lane 7 (AD r2 P0-1): no desktop re-frame at the approval either (a same-view re-frame takes a still and dissolves: the double print); the cut's framing holds the card's top and the reflow slides (FLIP_AT) */
	{ at: EV.ovCut, to: 'pipeline', s: 1, foot: true, dur: 0, ease: EXPO }, /* its Overview: the pipeline card through the canary */
	{ at: EV.step2Done, to: 'health-checks', s: 1, pad: 10, dur: 0, ease: EXPO }, /* scene lane 4: the same page, cut to its Health checks card: kustomization, error-rate, latency-p99 pass one by one */
	{ at: EV.bakeCut, to: 'bake', s: 1, foot: true, dur: 0, ease: EXPO }, /* the phone: the stacked pipeline's Check card to its foot (Health checks, Check timer) */
	{ at: EV.bakeCut, to: 'pipeline', s: 1, foot: true, desk: true, dur: 0, ease: EXPO }, /* then back to the pipeline: its Check step times the bake */
	{ at: EV.appCut, to: 'rest', s: 1, dur: 0, ease: EXPO }, /* scene lane 6: the App page from its top (the tab strip the cursor presses) */
	{ at: EV.pipeCut, to: 'pipe-prod', s: 1, dur: 0, ease: EXPO }, /* the phone: the Progress card stacks its stages; the frame holds its prod lane (three waves) */
	{ at: EV.pipeCut, to: 'rest', s: 1, desk: true, dur: 0, ease: EXPO }, /* desktop: the whole Progress tab (header, Progress card) */
	/* 0.10.0: the rollback on eu-west-1's Overview, one state change per hold */
	{ at: EV.euwCut, to: 'bake', s: 1, foot: true, dur: 0, ease: EXPO }, /* the phone: the stacked pipeline's Check card to its foot */
	{ at: EV.euwCut, to: 'pipeline', s: 1, foot: true, desk: true, dur: 0, ease: EXPO }, /* its pipeline: the Check step times wave 2's bake */
	{ at: EV.rbFail, to: 'health-checks', s: 1, pad: 10, dur: 0, ease: EXPO }, /* error-rate fails: its Health checks card, whole (a same-view re-frame: under a still, dissolved) */
	{ at: EV.rbBack, to: 'rb-banner', s: 1, pad: 58, dur: 0, ease: EXPO }, /* the bake is Failed and 4.45 deploys again: the product's "Rolled back automatically" banner above the pipeline */
	{ at: EV.app2Cut, to: 'builds', s: 1, foot: true, dur: 0, ease: EXPO } /* the App page's Builds card, to its foot: 4.46.0-46 on us-east-1 and us-east-2; 4.45.0-45 on eu-west-1 "Rolled back" (4.46.0-46 failed here) and wave 3 */
];
export const moveAt = (t: number, phone = false): Move => [...CAMERA].reverse().find((m) => t >= m.at && !(phone && m.desk))!;

/** the presses: a person decides. `go` = cursor appears, `press` = the real click, `off` = it fades. */
export type Press = { id: 'prod' | 'approve' | 'confirm' | 'pipeline' | 'staging' | 'app' | 'site'; target: string; go: number; press: number; off: number; click?: boolean; phone?: boolean /* scene lane 7: the phone only */ };
/* scene lane 6 (owner item 17b): the cursor causes the view changes. 'prod' and 'pipeline' are presses only (the cut is the film's: a real click on the
   product's link would navigate the landing page); Approve is the product's real click (its confirm opens). No press while a check is pending. */
export const PRESSES: Press[] = [
	{ id: 'prod', target: 'env-prod', go: 1.75, press: 2.2, off: 2.4, phone: true }, /* scene lane 7 (AD r2 P0-2, 17b): the phone skips staging's page, so it taps prod in the App page's strip as the release beat ends; the cut to Gates lands on the tap */
	{ id: 'prod', target: 'env-prod', go: 4.45, press: 4.85, off: 5.0 },
	{ id: 'approve', target: 'approve', go: 6.4, press: 7.1, off: 7.4 },
	{ id: 'confirm', target: 'approve-confirm', go: 7.8, press: 8.5, off: 8.7 },
	/* 0.10.0: "All environments" in the rollout page's environment strip, the App page's Progress tab, then eu-west-1's row on it; each cut lands on its press */
	{ id: 'app', target: 'app-link', go: EV.appCut - 0.7, press: EV.appCut - 0.15, off: EV.appCut + 0.05 },
	{ id: 'pipeline', target: 'tab-pipeline', go: EV.pipeCut - 0.7, press: EV.pipeCut - 0.15, off: EV.pipeCut + 0.05 },
	{ id: 'site', target: 'pipe-euw', go: EV.euwCut - 0.65, press: EV.euwCut - 0.15, off: EV.euwCut + 0.05 },
	{ id: 'app', target: 'app-link', go: EV.app2Cut - 0.7, press: EV.app2Cut - 0.15, off: EV.app2Cut + 0.05 }
];
export const pressAt = (t: number, phone = false): Press | null => PRESSES.find((p) => t >= p.go && t < p.off && (phone || !p.phone)) ?? null;
/** the approval confirm (ApprovalLayer) is open between the first press and the approval landing */
export const confirmOpen = (t: number) => t >= 7.25 && t < EV.approved;
export const CONFIRM_SURF: Surf = 'gates';

/** the tally (owner item 17e): a check counts the second it passes ON SCREEN. Staging's three on its rollout page (the pipeline's Health checks row), the
 *  canary's test, prod us-east-1's three on its Health checks card, and each later region's three as its node turns green on the Pipeline tab. Dev's
 *  are never on screen. The phone (17h) sees only the Pipeline tab's. A decision counts at the confirm press. */
const PASSED = [EV.hcStagingErr, EV.hcStagingErr, EV.hcStagingLat, EV.testPassed, EV.hcKust, EV.hcErr, EV.hcLat];
const PASSED_SITES: number[] = [EV.app2Cut, EV.app2Cut, EV.app2Cut]; /* 0.10.0: us-east-2's three, seen Healthy on the Builds card; eu-west-1's failed, wave 3 never took 4.46 */
const PEOPLE = [8.5]; /* PRESSES confirm.press */
export const tallyAt = (t: number, phone = false) => ({ passed: [...(phone ? [] : PASSED), ...PASSED_SITES].filter((x) => t >= x).length, failed: 0 /* 0.10.0: the failure is the product's to say (error-rate failing, the banner); a third tally bit does not fit beside six chapters at 1280-1440 */, people: PEOPLE.filter((x) => t >= x).length });
export const tallyShown = (t: number, phone = false) => tallyAt(t, phone);

/** Product reflows hidden under a still of the page before them (desktop: none; on the phone every reflow is covered and slides, Film.svelte) */
export const COVER_DESKTOP_AT: number[] = [EV.hcLat]; /* scene lane 7 (AD r2 P0-1): the approval is no longer covered on desktop: it slides (FLIP_AT) */ /* scene lane 5: + the approval landing (the Gates card re-sorts) */ /* scene lane 4: the bake starting grows the pipeline ABOVE the framed Health checks card: covered by a still while the camera takes it up */
/** the reflows that PLAY as a slide (flip.ts, by transform: no layout shift): the release's stop entering the Builds card, staging stepping onto it,
 *  and its pipeline closing again, the approved card leaving the Rollouts list, each wave's regions stepping onto the release (rows travel, flip.ts) */
export const FLIP_AT: number[] = [EV.approved]; /* scene lane 7 (AD r2 P0-1, items 10/16): the approval landing (the banner loses a line, the graph rises 24 px, the passed tile re-sorts) plays live as a 300 ms slide: no still that does not match, no double print */ /* scene lane 3: the only reflow on screen: History logs dev's then staging's deploy at its top, and the rows under it slide down one row (flip.ts) */ /* lane 35: the release is there at t=0, staging plays on the Change page's fixed strip, the approve beat cuts before its list re-sorts; only a wave starting adds its event at the top of History (newest first), and the rows under it slide down one row */
/* scene lane 8 (lane 7 OPEN 1): the phone's approval landing slides too (no still: the pre-approval still froze ~0.45 s); its sheet copy fades over the slide */
const nearFlip = (t: number) => FLIP_AT.some((c) => Math.abs(t - c) < 0.35);
export const flipEvent = (t: number, phone: boolean) => { void phone; return nearFlip(t); };
export function coverEvent(t: number, phone: boolean): boolean { return phone ? !nearFlip(t) : COVER_DESKTOP_AT.some((c) => Math.abs(t - c) < 0.35); }

/** the NEW tag: on the newest build's line in the Builds card from the first frame; it shines once, after the loop's wrap dissolve has cleared */
export const NEW_AT = EV.release;
export const NEW_SHINE = 0.9; /* scene lane 6 (item 17c): after the release toast has landed */
