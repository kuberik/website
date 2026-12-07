/* FILM 5 (the landing hero, after film4): film4's window, engine and motion with a new opener and a new finale.
   Round 5 (owner 2026-11-28): "environments film could be cooler. we currently don't go through all environments, and the view is cluttered";
   the Fix chapter "doesn't bring much to the table"; Grow without page chrome. Loop 43.9 s:
     Environments  0.0  the App page (Overview) at rest; 4.46.0 lands on Builds (0.8); the Progress tab is pressed (2.0) and its wave
                        canvas grows (Stages.svelte, decluttered for the film): DEV | STAGING | PROD over Wave 1-3, every place "Not reached".
                        The release drops into dev, deploys (2.85) and goes healthy (3.75, ring and tick); runs the connector to staging (4.5,
                        5.4); runs on and holds at prod's gate (6.1: held mark, amber rings). The cursor presses the gate (7.4) and the Gates
                        page grows from it. Waves 2-3 stay quiet; the rollup counts 0 -> 1 -> 2 of 7 places on 4.46.0 · 1 held
     Gates 7.0 / Canary 15.0 / Rollback 24.0   as film4; Rollback ends on its healthy-again hold (31.9 .. 33.4)
     Grow         33.4  the Dependency map grows out of the rollout page's title, edge to edge under the top bar (no crumb, no card):
                        checkout-api and its direct dependencies fill the frame (camera 1.35); 35.0-38.0 the camera pulls back 1.35 -> the
                        map's fit (~0.78 at 1440; smoothstep, Railway's Evolve; the ONLY zoom in the film) while services land (4 -> 17)
                        one at a time, each in its slot beside a service already there, once the slot is in view (grow-c) The flows are other
                        services' releases: payments-svc 6.0.0 lands (38.5), travels to checkout-api's held gate, the gate checks 0.7 s and opens
                        (40.4; checkout-api stays on 4.45.0); ledger-core's passes payments-svc's gate, cart-service's reaches recommender,
                        shipping-svc's waits at orders-api's gate, which stays held (amber rings). Services land with a quiet place-in (fade
                        and a 0.94 -> 1 settle, no glow), then their wires draw in with a bright lead; nothing placed ever moves; the
                        camera keeps a gentle drift
     exit         43.1  the map pulls back 0.1 further (0.75 -> 0.65) while it fades out (0.4 s, Railway's Evolve exit); one empty beat; 43.6 the
                        path fades in at rest (the next loop's pre-roll, story clock -0.3)
   Camera iteration (owner 2026-12-06, after railway.com: "zoom in and out on some actions", "effects from a movie"): one world camera
   (CAMERA: SHOTS) pushes in on the beat a chapter is about (~450 ms, decelerating), holds while it changes with the rest dimmed, and pulls
   back (~500 ms) to show what it caused; at most 1.45x, the subject kept whole (phone: a full-width subject gets the dim only). Shots and
   effects, one at a time: 5.45-7.05 prod's gate holds 4.46.0; 9.95-12.25 the approval (ripple 11.15, a green light across the row 11.25,
   the last wire 11.6); 12.1-12.9 the wave to prod (a front of light runs dev -> staging -> prod; wave 1 starts deploying as it arrives;
   the page version rolls 4.45.0 -> 4.46.0, an odometer); 15-24 requests ride the canary's traffic bar; the page lands and holds
   at 1x (15.84 .. 16.35); 16.35-20.55 a push-in (1.5, framed to the pipeline card; phone: none, same beats; no dim) that starts as traffic
   shifts to 10 % and lands with it (17.55), holds on 10 %, then the Test step: the smoke test runs (18.05, the running-test mark, Running)
   and passes (19.65); out as traffic steps up to 50 % (20.05); 26.2-27.75 in on Health checks:
   the HighErrorRate row turns Failing and hangs its reason under itself, as the dashboard's HealthChecksCard does; 27.95-29.2 the rewind (an amber light crosses the frame right to left, a light runs
   the pipeline backwards, the version rolls back down at 28.7); Grow is left as Railway's last scene plays it
   (re-watched 2026-12-06): the one steady pull-back while services fade in, no dim, no push, no staged card.
   The map's look lives in one place (depMap(): LAYOUT, node(), edge(), gate()), so the dashboard's chosen map option can restyle it.
   Nothing reflows: every box is placed once at build; render(t) only sets transforms, opacities, path data and a few text nodes. */
/* the product's icons (flowbite-svelte-icons outline, 24 box, stroke 2) and the logo (src/lib/assets/logo-rotate-*.svg, 800 x 980) */
const F5I = {"heart": "M12.01 6.001C6.5 1 1 8 5.782 13.001L12.011 20l6.23-7C23 8 17.5 1 12.01 6.002Z", "arrowR": "M19 12H5m14 0-4 4m4-4-4-4", "chRelease": "M5.005 11.19V12l6.998 4.042L19 12v-.81M5 16.15v.81L11.997 21l6.998-4.042v-.81M12.003 3 5.005 7.042l6.998 4.042L19 7.042 12.003 3Z", "chGates": "M9.5 11.5 11 13l4-3.5M12 20a16.405 16.405 0 0 1-5.092-5.804A16.694 16.694 0 0 1 5 6.666L12 4l7 2.667a16.695 16.695 0 0 1-1.908 7.529A16.406 16.406 0 0 1 12 20Z", "chCanary": "M16 3h5v5M8 3H3v5M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3M15 9l6-6", "chRollback": "M3 9h13a5 5 0 0 1 0 10H7M3 9l4-4M3 9l4 4", "chGrow": "M14.5 4.5a2.5 2.5 0 1 1-5.0 0 2.5 2.5 0 1 1 5.0 0ZM10.2 6.3 6.3 10.2M7 12h10M13.8 17.7l3.9-3.9M7.0 12a2.5 2.5 0 1 1-5.0 0 2.5 2.5 0 1 1 5.0 0ZM22.0 12a2.5 2.5 0 1 1-5.0 0 2.5 2.5 0 1 1 5.0 0ZM14.5 19.5a2.5 2.5 0 1 1-5.0 0 2.5 2.5 0 1 1 5.0 0Z", "home": "m4 12 8-8 8 8M6 10.5V19a1 1 0 0 0 1 1h3v-3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3h3a1 1 0 0 0 1-1v-8.5", "grid": "M9.143 4H4.857A.857.857 0 0 0 4 4.857v4.286c0 .473.384.857.857.857h4.286A.857.857 0 0 0 10 9.143V4.857A.857.857 0 0 0 9.143 4Zm10 0h-4.286a.857.857 0 0 0-.857.857v4.286c0 .473.384.857.857.857h4.286A.857.857 0 0 0 20 9.143V4.857A.857.857 0 0 0 19.143 4Zm-10 10H4.857a.857.857 0 0 0-.857.857v4.286c0 .473.384.857.857.857h4.286a.857.857 0 0 0 .857-.857v-4.286A.857.857 0 0 0 9.143 14Zm10 0h-4.286a.857.857 0 0 0-.857.857v4.286c0 .473.384.857.857.857h4.286a.857.857 0 0 0 .857-.857v-4.286a.857.857 0 0 0-.857-.857Z", "pr": "M6 8v8m0-8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm0 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm12 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm0 0V9a3 3 0 0 0-3-3h-3m1.5-2-2 2 2 2", "layers": "M5.005 11.19V12l6.998 4.042L19 12v-.81M5 16.15v.81L11.997 21l6.998-4.042v-.81M12.003 3 5.005 7.042l6.998 4.042L19 7.042 12.003 3Z", "rocket": "m10.051 8.102-3.778.322-1.994 1.994a.94.94 0 0 0 .533 1.6l2.698.316m8.39 1.617-.322 3.78-1.994 1.994a.94.94 0 0 1-1.595-.533l-.4-2.652m8.166-11.174a1.366 1.366 0 0 0-1.12-1.12c-1.616-.279-4.906-.623-6.38.853-1.671 1.672-5.211 8.015-6.31 10.023a.932.932 0 0 0 .162 1.111l.828.835.833.832a.932.932 0 0 0 1.111.163c2.008-1.102 8.35-4.642 10.021-6.312 1.475-1.478 1.133-4.77.855-6.385Zm-2.961 3.722a1.88 1.88 0 1 1-3.76 0 1.88 1.88 0 0 1 3.76 0Z", "clock": "M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z", "search": "m21 21-3.5-3.5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z", "star": "M11.083 5.104c.35-.8 1.485-.8 1.834 0l1.752 4.022a1 1 0 0 0 .84.597l4.463.342c.9.069 1.255 1.2.556 1.771l-3.33 2.723a1 1 0 0 0-.337 1.016l1.03 4.119c.214.858-.71 1.552-1.474 1.106l-3.913-2.281a1 1 0 0 0-1.008 0L7.583 20.8c-.764.446-1.688-.248-1.474-1.106l1.03-4.119A1 1 0 0 0 6.8 14.56l-3.33-2.723c-.698-.571-.342-1.702.557-1.771l4.462-.342a1 1 0 0 0 .84-.597l1.753-4.022Z", "code": "m8 8-4 4 4 4m8 0 4-4-4-4m-2-3-4 14", "cols": "M4 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5Zm16 14a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2ZM4 13a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6Zm16-2a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6Z", "hist": "M12 8v4l3 3M3.22302 14C4.13247 18.008 7.71683 21 12 21c4.9706 0 9-4.0294 9-9 0-4.97056-4.0294-9-9-9-3.72916 0-6.92858 2.26806-8.29409 5.5M7 9H3V5", "share": "M7.926 10.898 15 7.727m-7.074 5.39L15 16.29M8 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm12 5.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm0-11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z", "term": "m8 9 3 3-3 3m5 0h3M4 19h16a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1Z", "dbl": "m7 16 4-4-4-4m6 8 4-4-4-4", "moon": "M12 21a9 9 0 0 1-.5-17.986V3c-.354.966-.5 1.911-.5 3a9 9 0 0 0 9 9c.239 0 .254.018.488 0A9.004 9.004 0 0 1 12 21Z", "cal": "M4 10h16m-8-3V4M7 7V4m10 3V4M5 20h14a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1Zm3-7h.01v.01H8V13Zm4 0h.01v.01H12V13Zm4 0h.01v.01H16V13Zm-8 4h.01v.01H8V17Zm4 0h.01v.01H12V17Zm4 0h.01v.01H16V17Z", "user": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0 0a8.949 8.949 0 0 0 4.951-1.488A3.987 3.987 0 0 0 13 16h-2a3.987 3.987 0 0 0-3.951 3.512A8.948 8.948 0 0 0 12 21Zm3-11a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z", "angle": "m9 5 7 7-7 7", "logoHat": "M 132.662 368.503 Q 50.228 344.358 29.785 358.215 C 9.341 372.072 9.296 386.23 12.638 399.366 C 15.981 412.502 94.029 498.64 396.713 495.385 C 699.398 492.13 785.47 418.128 787.646 399.366 C 789.822 380.604 781.975 367.728 763.642 358.215 Q 745.308 348.702 664.194 368.503 L 664.194 169.607 Q 641.217 14.789 396.713 15.291 Q 152.21 15.794 132.662 169.607 L 132.662 368.503 Z", "logoFace": "M 677.911 738.861 C 676.561 798.182 610.792 968.417 396.713 965.19 C 182.634 961.964 122.726 804.633 122.374 738.861 Q 122.022 673.088 122.395 487.914 C 181.19 506.207 268.935 520.763 396.713 519.389 C 527.329 517.985 617.608 503.406 677.924 485.749 Q 679.261 679.54 677.911 738.861 Z", "logoGear": "M 215.315 603.094 L 215.474 603.311 L 225.391 616.899 L 219.059 624.508 Q 214.186 630.632 203.191 651.11 L 187.782 648.778 L 187.605 648.751 C 184.875 657.939 183.405 667.52 183.232 677.103 L 183.232 677.103 L 183.408 677.13 L 198.806 679.539 Q 203.025 702.406 205.913 709.662 L 205.913 709.662 L 209.654 718.848 L 196.251 728.738 C 194.871 729.749 210.421 751.658 213.148 752.079 L 213.148 752.079 L 226.727 742.149 L 234.347 748.483 Q 240.473 753.358 260.947 764.362 L 258.606 779.758 L 258.579 779.935 C 267.725 782.705 277.386 784.196 286.942 784.31 L 286.942 784.31 L 286.969 784.134 L 289.376 768.747 Q 312.244 764.517 319.501 761.63 L 319.501 761.63 L 328.687 757.888 L 338.574 771.302 C 340.751 771.638 347.004 766.615 348.276 765.756 C 348.276 765.756 361.905 754.404 361.905 754.404 L 361.905 754.404 L 351.988 740.815 L 358.321 733.195 Q 363.194 727.073 374.2 706.595 L 389.597 708.936 L 389.774 708.964 C 392.542 699.825 394.041 690.16 394.147 680.611 L 394.147 680.611 L 393.971 680.584 L 378.586 678.166 Q 374.357 655.302 371.468 648.041 L 371.468 648.041 L 367.725 638.866 L 381.13 628.966 L 364.243 605.637 L 364.243 605.637 L 350.654 615.555 L 343.032 609.232 Q 337.021 604.235 316.432 593.353 L 318.775 577.945 L 318.801 577.779 C 309.636 575.004 300.005 573.554 290.439 573.393 L 290.439 573.393 L 290.412 573.57 L 288.003 588.967 Q 265.139 593.186 257.88 596.074 L 257.88 596.074 L 248.703 599.828 L 238.805 586.412 C 237.231 584.264 217.224 601.292 215.315 603.094 L 215.315 603.094 Z M 304.876 615.687 C 336.458 623.61 357.431 654.983 353.381 687.157 C 348.861 723.078 314.458 748.782 278.758 743.275 C 276.617 742.944 274.469 742.561 272.366 742.034 C 248.097 735.957 229.126 715.277 224.553 690.793 C 215.992 644.963 259.443 604.183 304.876 615.687 L 304.876 615.687 Z"};
// ?open=pr holds two of its opening beats a little longer on screen (the story freezes for them; Luka 2026-12-06: "on mobile it goes
// too fast"): the film runs PR_EXT s longer and every chapter after the first starts that much later
// the PR opener is the default (Luka 2026-12-07, "ship the film"); ?open=new and ?open=default (the earlier opening) stay for review
const OPEN_Q0 = (() => { try { return new URLSearchParams(location.search).get('open') || 'pr'; } catch (e) { return 'pr'; } })();
const PR_EXT = OPEN_Q0 === 'pr' ? 1.35 : 0;
FR.def('film5', {
  L: 43.9 + PR_EXT, still: 42.7 + PR_EXT,
  // chip icons (outline, 24 box): the dashboard's layers (Environments), shield-check, lucide split (the canary's traffic split), undo,
  // lucide waypoints as one path (Grow: services joining the map)
  chapters: [{ name: 'Environments', t0: 0, icon: F5I.chRelease }, { name: 'Gates', t0: 7.0 + PR_EXT, icon: F5I.chGates }, { name: 'Canary', t0: 15.0 + PR_EXT, icon: F5I.chCanary }, { name: 'Rollback', t0: 24.0 + PR_EXT, icon: F5I.chRollback }, { name: 'Grow', t0: 33.4 + PR_EXT, icon: F5I.chGrow }],
  label: 'The Kuberik dashboard delivering checkout-api: 4.46.0 is released and travels the environment path, deploying in dev and staging until prod\'s gate holds it; it passes the prod gates and a canary in us-east-1, fails its HighErrorRate health check and is rolled back automatically to 4.45.0; on the dependency map, services and their gates appear around checkout-api, payments-svc 6.0.0 lands and opens checkout-api\'s gate while orders-api\'s gate stays held',
  vb: (ph) => (ph ? [358, 790] : [1440, 880]),
  build(svg, ph, K) {
    const { T, mark, blur, tr, op, attr, txt, width, clamp, pop, spring, lerp } = K;
    // film5 never wraps an event list: before its first event a list holds its first state, settled. The loop wrap is a pre-roll instead
    // (the last 1.15 s run on the story clock at t - L, where the App page grows back at rest), so nothing replays an entrance across it.
    // (an event that repeats the state before it is dropped, so a settled mark or word never replays its entrance)
    const pre = (evs) => [[-1000, evs[0][1]], ...evs].filter((e, i, a) => i === 0 || e[1] !== a[i - 1][1]);
    const at = (evs, t) => K.at(pre(evs), t);
    const swap = (nodes, evs, dy) => K.swap(nodes, pre(evs), dy);
    const { el, E, w } = VG;
    let SCR = 0;   // the screen clock of the frame being drawn (?open=pr's story freezes twice; a light that must keep moving reads this)
    // a row's slide that settles without coming back: the spring up to the moment it first reaches its place, then still
    const S1 = (() => { let x = 0; while (x < 1 && spring(x) < 1) x += 1 / 2000; return x; })();
    const noBack = (x) => { x = clamp(x); return x >= S1 ? 1 : spring(x); };
    // ?open=new: the "new release" opener for review; ?open=default: the earlier opening (no push on Builds)
    const OPEN_Q = OPEN_Q0;
    // ?open=pr builds on ?open=new: the film opens on the merged change (the Changes page), the App page grows out of its row, and the
    // change lands in Builds as 4.46.0 with NEW
    const OPEN_PR = OPEN_Q === 'pr', OPEN_NEW = OPEN_Q === 'new' || OPEN_PR;
    const L = 43.9, LS = L, WRAP = 0.3;   // the story clock runs -WRAP .. L - WRAP (film4's times from Gates to Rollback)
    const C = { env: 0, gates: 7.0, can: 15.0, rb: 24.0, dep: 33.4 };
    const D1 = 24.0, H1 = [24.8, 25.6], F = 26.7, B = 27.5, A2 = 28.7, D2 = 29.6, H2 = [30.2, 30.7, 31.2], OK = 31.9, BAKE = 300;
    const bar1 = (t) => clamp((t - D1) / 5.0), bar2 = (t) => clamp((t - D2) / (OK - D2));
    // Environments: 4.46.0 lands on Builds (0.8); the Progress tab is pressed (2.0, grows 2.1); the release drops into dev, deploys (2.85)
    // and goes healthy (3.75); on to staging (4.5, 5.4); on to prod's gate (5.6 .. 6.1), which holds; the gate is pressed at 7.4
    // (?open=new and ?open=pr: the Progress tab and the path run 0.8 s later, so the release push holds ~0.8 s at full zoom before the
    // pull-back; the extra 0.3 s is taken from the quiet hold at prod's gate before it is pressed, 0.8 -> 0.5 s)
    const OD = OPEN_NEW ? 0.8 : 0, REL = OPEN_PR ? 1.45 : 0.8, PROG = 1.6 + OD, ENV_T = { dev: [2.85 + OD, 3.75 + OD], stg: [4.5 + OD, 5.4 + OD], pk: [[2.45 + OD, 2.85 + OD], [3.95 + OD, 4.5 + OD], [5.6 + OD, 6.1 + OD]] };

    // ---- geometry (units = real CSS px of the app)
    const [VW, VH] = ph ? [358, 790] : [1440, 880];   // phone 790: the shipping Banner (150 tall at 390) must fit above the tab bar
    const SBW = ph ? 0 : 56, TBH = 52;
    const X0 = ph ? 16 : 80, X1 = ph ? 342 : 1416, CW = X1 - X0;
    const TABB = TBH + 44;                       // tabs row 52..96
    const TY = ph ? 120 : 136;                   // title row centre
    const scy = ph ? 166 : 196;                  // env strip centre
    const PY = ph ? 196 : 232;                   // first card
    const FOOT = ph ? VH - 44 - 56 : VH;         // bottom of the page area (phone: the tab bar's top)
    const PAGE = { x: SBW, y: TBH + 1, w: VW - SBW, h: FOOT - TBH - 1 };
    const PANEL = { x: SBW, y: TABB + 1, w: VW - SBW, h: FOOT - TABB - 1 };

    const defs = svg.querySelector('defs') || el('defs', {}, svg);
    let cid = 0;
    const clipOf = () => { const id = `f4c${cid++}`; const r = el('rect', {}, el('clipPath', { id }, defs)); return { url: `url(#${id})`, r }; };
    const setR = (r, b, rx = 0) => { attr(r, 'x', b.x.toFixed(2)); attr(r, 'y', b.y.toFixed(2)); attr(r, 'width', Math.max(0, b.w).toFixed(2)); attr(r, 'height', Math.max(0, b.h).toFixed(2)); attr(r, 'rx', rx.toFixed(2)); };
    const lerpR = (a, b, p) => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p) });
    // a page grows from its source to its box on a spring, but its edges stop at the box: past it, the spring's ~3 % overshoot pushed the
    // page's edge over the top bar's hairline and the frame's edge and pulled it back ("everything moves a bit and springs back", Luka
    // 2026-12-06, seen on the phone as Grow starts)
    const growR = (a, b, p) => {
      const e = (u, v) => { const q = lerp(u, v, p); return v >= u ? Math.min(q, v) : Math.max(q, v); };   // each edge stops where it is going
      const x0 = e(a.x, b.x), y0 = e(a.y, b.y), x1 = e(a.x + a.w, b.x + b.w), y1 = e(a.y + a.h, b.y + b.h);
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    };
    const pat = el('pattern', { id: 'f4-dots', width: 16, height: 16, patternUnits: 'userSpaceOnUse' }, defs);
    el('circle', { cx: 2, cy: 2, r: 0.9, class: 'dot' }, pat);
    const icon = (p, k, x, y, s = 16, cls = 'f4-ic') => el('path', { d: F5I[k], class: cls, transform: `translate(${x} ${y}) scale(${(s / 24).toFixed(4)})` }, p);
    const rect = (p, x, y, w_, h, cls, rx = 0) => el('rect', { x, y, width: w_, height: h, rx, class: cls }, p);
    // a hairline: an axis-aligned one is a 1 px filled rect (perf 2026-12-06: WebKit repaints the whole SVG on any change, and a stroked
    // path costs it far more to repaint than a filled rect; the top bar's one stroked hairline alone added ~5 ms a frame at DPR 3)
    const line = (p, x1, y1, x2, y2, cls = 'div') => (y1 === y2 || x1 === x2
      ? el('rect', y1 === y2 ? { x: Math.min(x1, x2), y: y1 - 0.5, width: Math.abs(x2 - x1), height: 1, class: `${cls}-r` } : { x: x1 - 0.5, y: Math.min(y1, y2), width: 1, height: Math.abs(y2 - y1), class: `${cls}-r` }, p)
      : el('path', { d: `M${x1} ${y1}L${x2} ${y2}`, class: cls, 'stroke-width': 1 }, p));
    // a tag chip (PROD, DEV, STAGING, DEPLOYED ...): 20 tall, 11/600 caps
    const tag = (p, x, y, s, kind) => {
      const g = el('g', {}, p);
      const r = el('rect', { x: x + 0.5, y: y + 0.5, height: 19, rx: 4, class: `f4-tag-${kind}`, 'stroke-width': 1 }, g);
      const n = T(g, x + 7, y + 14, s, { fs: 11, fw: 600, cls: `f4-tag-${kind}-t` }); n.style.letterSpacing = '0.06em';
      const cw = width(n) + 14; attr(r, 'width', (cw - 1).toFixed(2)); g.__w = cw; return g;
    };
    // PROD + region, as the product draws a prod place
    const place = (p, x, y, region) => {
      const t1 = tag(p, x, y, 'PROD', 'prod');
      const g = el('g', {}, p), x2 = x + t1.__w - 1;
      const r = el('rect', { x: x2 + 0.5, y: y + 0.5, height: 19, rx: 4, class: 'f4-region', 'stroke-width': 1 }, g);
      const n = T(g, x2 + 7, y + 14, region, { fs: 12, fw: 500, cls: 'mu' }); const cw = width(n) + 14; attr(r, 'width', (cw - 1).toFixed(2));
      return t1.__w - 1 + cw;
    };
    const stag = (n, age, dy = 8) => { op(n, E.out(clamp(age / 0.2))); tr(n, n.__x || 0, (n.__y || 0) + dy * (1 - spring(clamp(age / 0.4)))); };
    const flashA = (age) => (age >= 0 && age < 1 ? 0.7 * Math.sin(Math.PI * clamp(age / 0.9)) : 0);
    const okFlash = (n, s) => op(n, s.cur === 'ok' ? flashA(s.age) : 0);
    // ---- effects kit (camera iteration, owner 2026-12-06: "effects from a movie", each an anticipation, a hit and a settle, 0.6-1.5 s)
    // a light band in a state's own hue: a horizontal gradient (0 -> peak -> 0), objectBoundingBox, one per hue
    const lightGrad = (id, cls, peak) => {
      const lg = el('linearGradient', { id, x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
      [[0, 0], [0.42, peak * 0.35], [0.5, peak], [0.58, peak * 0.35], [1, 0]].forEach(([o, a]) => el('stop', { offset: o, class: cls, 'stop-opacity': a }, lg));
      return `url(#${id})`;
    };
    const GR = { ok: lightGrad('f5-lg-ok', 'f5-st-ok', 0.55), act: lightGrad('f5-lg-act', 'f5-st-act', 0.6), warn: lightGrad('f5-lg-warn', 'f5-st-warn', 0.2) };
    // sweep(): a slanted light band crossing box b inside its own rounded clip, left to right (dir 1) or right to left (-1); render(q), q 0..1
    function sweep(p, b, rx, hue = 'ok', dir = 1, bwMin = 48) {
      const c = clipOf(); setR(c.r, b, rx);
      const cg = el('g', { 'clip-path': c.url }, p);
      const bw = Math.max(bwMin, b.h * 1.4), k = Math.tan((18 * Math.PI) / 180), my = b.y + b.h / 2;
      const band = el('rect', { x: -bw / 2, y: b.y - 4, width: bw, height: b.h + 8, fill: GR[hue] }, cg); op(band, 0);
      return (q) => {
        if (q <= 0 || q >= 1) { op(band, 0); return; }
        const x = dir > 0 ? lerp(b.x - bw, b.x + b.w + bw, q) : lerp(b.x + b.w + bw, b.x - bw, q);
        attr(band, 'transform', `translate(${(x + k * my).toFixed(1)} 0) skewX(-18)`); op(band, Math.sin(Math.PI * q) ** 0.5);
      };
    }
    // arrive(): the dashboard's live-arrival light (rollout-dashboard app.css .arrive-clip / .arrive-band, feat/running-check-motion):
    // one band, 120 px wide (64 under 640), skewX(-20deg), transparent -> the active solid at A -> transparent, crossing the row's own
    // box from left -160 to right + 30 (phone -96 .. + 16) in 650 ms, cubic-bezier(.4, 0, .2, 1), never dimming anything. A: the
    // product's 26 % raised to 40 % for the film, which is drawn at ~0.78x (1440) and plays once in under a second; render(q), q 0..1
    function arrive(p, b, A = 0.4) {
      const id = 'f5-lg-arrive';
      if (!defs.querySelector('#' + id)) { const lg = el('linearGradient', { id, x1: 0, y1: 0, x2: 1, y2: 0 }, defs); [[0, 0], [0.5, A], [1, 0]].forEach(([o, a]) => el('stop', { offset: o, class: 'f5-st-act', 'stop-opacity': a }, lg)); }
      const c = clipOf(); setR(c.r, b, 0);
      const cg = el('g', { 'clip-path': c.url }, p);
      const bw = ph ? 64 : 120, m0 = ph ? -96 : -160, m1 = ph ? 16 : 30, k = Math.tan((20 * Math.PI) / 180), my = b.y + b.h / 2;
      const band = el('rect', { x: 0, y: b.y - 2, width: bw, height: b.h + 4, fill: `url(#${id})` }, cg); op(band, 0);
      return (q) => {
        if (q <= 0 || q >= 1) { op(band, 0); return; }
        const x = lerp(b.x + m0, b.x + b.w + m1, E.io(q));
        attr(band, 'transform', `translate(${(x + k * my).toFixed(1)} 0) skewX(-20)`); op(band, 1);
      };
    }
    // ripple(): one ring that leaves a point and fades (the approver lands); render(age)
    function ripple(p, cx, cy, r0, r1, cls = 'f5-ripple') {
      const c = el('circle', { cx: 0, cy: 0, r: 1, class: cls, 'vector-effect': 'non-scaling-stroke' }, p); op(c, 0);
      return (a) => { const q = clamp(a / 0.6); if (a <= 0 || q >= 1) { op(c, 0); return; } const r = lerp(r0, r1, E.out(q)); attr(c, 'transform', `translate(${cx} ${cy}) scale(${r.toFixed(2)})`); op(c, 0.7 * (1 - E.out(q))); };
    }
    // odometer(): a version printed one character per column; at each event a column that changes rolls to its new digit (up when the
    // number grows, down when it goes back), columns staggered 70 ms right to left; evs [[t, string], ...]; render(t)
    function odometer(p, x, y, evs, o) {
      const g0 = el('g', {}, p), chars = evs[0][1].length, fs = o.fs, cw = o.cw || fs * 0.6, rowH = fs * 1.25;
      const c = clipOf(); setR(c.r, { x: x - 2, y: y - fs * 1.05, w: cw * chars + 4, h: fs * 1.45 }, 0); attr(g0, 'clip-path', c.url);
      const cols = [];
      for (let i = 0; i < chars; i++) {
        const cg = el('g', {}, g0), glyphs = {};
        for (const [, sv] of evs) if (!glyphs[sv[i]]) glyphs[sv[i]] = T(el('g', {}, cg), x + i * cw, y, sv[i], { fs, fw: o.fw, mono: true, cls: o.cls || 'fg' }).parentNode;
        cols.push(glyphs);
      }
      const PE = pre(evs);
      return (t) => {
        const { cur, prev, age } = K.at(PE, t);
        cols.forEach((glyphs, i) => {
          const a = cur[i], b = prev[i], up = cur > prev ? 1 : -1, d = age - 0.07 * (chars - 1 - i);
          for (const ch in glyphs) {
            const n = glyphs[ch];
            if (a === b || d >= 0.5) { op(n, ch === a ? 1 : 0); attr(n, 'transform', 'translate(0 0)'); continue; }
            const q = spring(clamp(d / 0.5));
            if (ch === a) { op(n, d <= 0 ? 0 : 1); attr(n, 'transform', `translate(0 ${(up * rowH * (1 - q)).toFixed(2)})`); }
            else if (ch === b) { op(n, 1); attr(n, 'transform', `translate(0 ${(d <= 0 ? 0 : -up * rowH * q).toFixed(2)})`); }
            else op(n, 0);
          }
        });
      };
    }

    // ---- ground
    rect(svg, 0, 0, VW, VH, 'ground');
    // the film camera (camera iteration): everything but the ground sits in one group that render(t) moves (transform only)
    const world = el('g', { 'data-cam': '1' }, svg);
    const pagesL = el('g', {}, world);

    // =============================================================================================================== CHROME
    // tabs row + title row of a page. kind 'app' (Overview | Progress) or 'ro' (Overview | History | Gates | Logs)
    const TABS = { app: [['Overview', 'cols'], ['Progress', 'dbl']], ro: [['Overview', 'cols'], ['History', 'hist'], ['Gates', 'share'], ['Logs', 'term']] };
    function chrome(p, kind, active, noTitle = false) {
      const g = el('g', {}, p);
      line(g, SBW, TABB + 0.5, VW, TABB + 0.5);
      let x = X0 - (ph ? 2 : 10);
      const tabs = TABS[kind].map(([s, ic], i) => {
        const on = i === active, x0 = x, padX = ph ? 8 : 10;
        let tx = x0 + padX;
        if (!ph) { icon(g, ic, tx, TBH + 14, 16, on ? 'f4-ic-fg' : 'f4-ic'); tx += 22; }
        const n = T(g, tx, TBH + 27, s, { fs: 14, fw: 500, cls: on ? 'fg' : 'mu' });
        const x1 = tx + width(n) + padX;
        if (on) rect(g, x0 + 2, TABB - 2, x1 - x0 - 4, 2, 'f4-uline');
        x = x1 + (ph ? 4 : 6);
        return { x: x0, y: TBH + 6, w: x1 - x0, h: 32, hot: ph ? [tx + 10, TBH + 26] : [x0 + padX + 8, TBH + 22] };
      });
      if (noTitle) return { g, tabs, titleBox: null, render: () => {} };
      // the title row
      const gs = ph ? 24 : 28, gy = TY - gs / 2;
      const glyph = el('g', {}, g);
      rect(glyph, X0 + 0.5, gy + 0.5, gs - 1, gs - 1, 'f4-glyph', 6);
      T(glyph, X0 + gs / 2, gy + gs / 2 + 4, 'CH', { fs: ph ? 10 : 11, fw: 700, cls: 'f4-glyph-t', anchor: 'middle' });
      const tl = T(g, X0 + gs + 10, TY + (ph ? 6.5 : 8.5), 'checkout-api', { fs: ph ? 18 : 24, fw: 600 }); tl.style.letterSpacing = '-0.02em';
      let x2 = X0 + gs + 10 + width(tl);
      const titleBox = { x: X0 - 6, y: TY - 20, w: x2 - X0 + 12, h: 40, hot: [X0 + gs / 2 + 2, TY + 2] };
      const VERS = ['4.46.0', '4.45.0'];
      let verSw = null, bdgSw = null;
      // the product's page header on both pages: glyph, name, star, "/ <version>", the state chip; on a rollout page the version and the
      // chip follow the replay (the place's own build and state); the env and tier live in the breadcrumb
      if (!ph) { icon(g, 'star', x2 + 10, TY - 9, 18, 'f4-ic'); x2 += 38; T(g, x2, TY + 8, '/', { fs: 20, cls: 'sb' }); x2 += 16; }
      const vs = VERS.map((s) => T(el('g', {}, g), ph ? X1 : x2, TY + (ph ? 5 : 7.5), s, { fs: ph ? 14 : 20, fw: 500, mono: true, anchor: ph ? 'end' : 'start' }).parentNode);
      const bx = x2 + width(vs[0].firstChild) + 12;
      if (kind === 'app') {
        // the App page: prod runs 4.45.0 throughout the opener
        verSw = swap(vs, [[0, 1]], 8);
        if (!ph) { const bd = [tag(g, bx, TY - 10, 'DEPLOYED', 'ok')]; bdgSw = swap(bd, [[0, 0]], 5); }
      } else {
        // the rollout page's version is an odometer (camera iteration): 4.45.0 -> 4.46.0 rolls up as the build moves (12.6); the rollback
        // rolls it back down (A2) at the end of the rewind
        const vw = width(vs[0].firstChild), ox = ph ? X1 - vw : x2; vs.forEach((n) => n.remove());
        verSw = odometer(g, ox, TY + (ph ? 5 : 7.5), [[0, '4.45.0'], [12.6, '4.46.0'], [A2, '4.45.0']], { fs: ph ? 14 : 20, fw: 500, cw: vw / 6 });
      }
      if (!ph && kind === 'ro') {
        const bd = [['DEPLOYED', 'ok'], ['DEPLOYING', 'act'], ['CHECKING', 'prog'], ['FAILED', 'bad']].map(([s, k]) => tag(g, bx, TY - 10, s, k));
        bdgSw = swap(bd, [[0, 0], [12.6, 1], [D1, 2], [F + 0.15, 3], [A2, 1], [D2, 2], [OK + 0.05, 0]], 5);
      }
      return { g, tabs, titleBox, render: (t) => { verSw(t); if (bdgSw) bdgSw(t); } };
    }

    // a card: border, header (icon, title, right count)
    function cardHead(p, y, title, ic, x0 = X0, x1 = X1) {
      const HD = 47;   // Card.svelte: min-height 47 at every width, px-4, icon h-4, gap-2, t-card-title 14/600, rounded-md (8)
      const c = el('rect', { x: x0 + 0.5, y: y + 0.5, width: x1 - x0 - 1, height: 100, rx: 8, class: 'card', 'stroke-width': 1 }, p);
      if (ic) icon(p, ic, x0 + 16, y + HD / 2 - 8, 16, 'f4-ic-mu');
      T(p, x0 + 40, y + HD / 2 + 5, title, { fs: 14, fw: 600 });
      line(p, x0 + 1, y + HD + 0.5, x1 - 1, y + HD + 0.5);
      return { c, HD };
    }
    // the Card's right-aligned rollup (t-ui-sm 12/500, one tone): "<n> <suffix>", the number rolls; neutral ink throughout (the
    // product colours no word: state-tone.ts HUE_INK, 2026-12-07)
    function count(p, y, HD, nums, suffix, ev, okLast = false, x1 = X1) {
      const by = y + HD / 2 + 4, rx = x1 - 16, last = nums.length - 1;
      const sufs = ['mu', 'mu'].map((c) => T(el('g', {}, p), rx, by, suffix, { fs: 12, fw: 500, cls: c, anchor: 'end' }));
      const ns = nums.map((s, i) => T(el('g', {}, p), rx - width(sufs[0]) - 4, by, s, { fs: 12, fw: 500, cls: 'mu', anchor: 'end' }).parentNode);
      const sw = swap(ns, ev, 6);
      return (t) => { sw(t); const done = okLast && at(ev, t).cur === last; op(sufs[0].parentNode, done ? 0 : 1); op(sufs[1].parentNode, done ? 1 : 0); };
    }
    const rowsBox = (p, x, y0, w_, n, rh) => {
      const fr = el('rect', { x: x + 0.5, y: y0 + 0.5, width: w_ - 1, height: rh * n - 1, rx: 8, class: 'inner', 'stroke-width': 1 }, p);
      const c = clipOf(); setR(c.r, { x: x + 1, y: y0 + 1, w: w_ - 2, h: rh * n - 2 }, 7.5);
      const clip = el('g', { 'clip-path': c.url }, p); clip.__fr = fr; clip.__cr = c.r;
      for (let i = 1; i < n; i++) line(p, x + 1, y0 + rh * i + 0.5, x + w_ - 1, y0 + rh * i + 0.5);
      return clip;
    };

    // =============================================================================================================== BUILDS (App page, Overview)
    function buildsPanel(p) {
      const g = el('g', {}, p);
      const { c: card, HD } = cardHead(g, PY, 'Builds', 'code');
      const cnt = count(g, PY, HD, ['7 of 7', '0 of 7'], ph ? 'on the newest' : 'places on the newest build', [[0, 0], [REL, 1]]);
      const BR = ph ? 40 : 44, ER = ph ? 30 : 32, top = PY + HD + 6;
      const rc = clipOf(); const rows = el('g', { 'clip-path': rc.url }, g);
      // AppBuilds (film mode) as it ships: at >= 560 a build row is the mono id at x 44, then the change (ChangeIdentity inline: commit
      // title 14/500, then the meta "#PR · avatar + author", no app on the app's own page) and the NEW chip; a settled build (every place
      // on it at rest) is the id alone. Phone (< 560): id and NEW only, the title is one tap on the row
      const BUILDS = { b46: ['4.46.0', 'Add Apple Pay to checkout', '#112', 'OB', 'Olivia Bennett'], b45: ['4.45.0', null] };
      const BMARK = { b46: [[0, 'wait']], b45: [[-100, 'dot']] };
      const NEWON = { b46: [[0, 1]], b45: [[0, 0]] };
      const items = {};
      for (const id of Object.keys(BUILDS)) {
        const r = el('g', {}, rows); const [ver, ttl, prn, ini, who] = BUILDS[id];
        const fl = rect(r, X0, 0, CW, BR, 'row-ok'); op(fl, 0);
        const m = mark(svg, r, X0 + (ph ? 18 : 24), BR / 2, { r: 7 });
        const vn = T(r, X0 + (ph ? 34 : 44), BR / 2 + 5, ver, { fs: 14, fw: 500, mono: true });
        let nx = X0 + (ph ? 34 : 44) + width(vn) + 10;
        if (!ph && ttl) {
          let x = X0 + 150; const tn = T(r, x, BR / 2 + 5, ttl, { fs: 14, fw: 500 }); x += width(tn) + 12;
          const pn = T(r, x, BR / 2 + 5, prn, { fs: 13, cls: 'mu' }); x += width(pn);
          T(r, x + 5, BR / 2 + 5, '·', { fs: 13, cls: 'sb' }); x += 16;
          const av = el('g', {}, r); tr(av, x + 8, BR / 2); el('circle', { r: 8, class: 'f4-av' }, av); T(av, 0, 3, ini, { fs: 7, fw: 600, cls: 'f4-av-t', anchor: 'middle' }); x += 20;
          const wn = T(r, x, BR / 2 + 5, who, { fs: 13, cls: 'mu' }); nx = x + width(wn) + 8;
        }
        const nw = tag(r, nx, BR / 2 - 10, 'NEW', 'ok');
        items[id] = { r, fl, m, nw, nwX: nx, h: BR, kind: 'b', id };
      }
      const ENV = [['dev', 'DEV', 'dev'], ['stg', 'STAGING', 'stg'], ['use1', 'us-east-1'], ['euw1', 'eu-west-1'], ['use2', 'us-east-2'], ['aps2', 'ap-southeast-2'], ['euc1', 'eu-central-1']];
      const WEV = {};   // (the release moves on the Progress tab, not here)
      for (const [id, a, k] of ENV) {
        const r = el('g', {}, rows);
        const fl = rect(r, X0, 0, CW, ER, 'row-ok'); op(fl, 0);
        const m = mark(svg, r, X0 + (ph ? 40 : 52), ER / 2, { r: 6 });
        if (k) tag(r, X0 + (ph ? 54 : 68), ER / 2 - 10, a, k); else place(r, X0 + (ph ? 54 : 68), ER / 2 - 10, a);
        const wx = ph ? X1 - 14 : X0 + 360;
        const ws = ['Healthy', 'Deploying'].map((s, j) => T(el('g', {}, r), wx, ER / 2 + 4.5, s, { fs: 13, fw: j ? 500 : 400, cls: j ? 'mu' : 'fg', anchor: ph ? 'end' : 'start' }).parentNode);
        const ev = WEV[id] || [[-100, 0]];
        items[id] = { r, fl, m, sw: swap(ws, ev, 6), ev: ev.map(([t, s]) => [t, s ? 'dep' : 'dot']), h: ER, kind: 'e' };
      }
      const all = ['dev', 'stg', 'use1', 'euw1', 'use2', 'aps2', 'euc1'];
      const lay = (spec) => {
        const ys = {}; let y = top;
        for (const [b, envs] of spec) { ys[b] = y; y += BR; for (const e of envs) { ys[e] = y; y += ER; } }
        return { ys, h: y + 8 - PY };
      };
      const BL = [[0, [['b45', all]], 1], [REL, [['b46', []], ['b45', all]]]].map(([t, s, snap]) => [t, { L: lay(s), snap: !!snap }]);
      // the new build's light (Luka 2026-12-07: "animate some effect that entire new row ... to make it more obvious that there's a new
      // build"): one pass of the dashboard's live-arrival light (arrive(), app.css .arrive-*) across the WHOLE 4.46.0 row, the card's inner edge to
      // edge, nothing dimmed. Active blue, not success green: the build is new and about to travel, nothing has passed yet (green is
      // kept for passed and healthy; the NEW chip is the product's own). It plays once the row has landed and NEW is on, inside the
      // moment the row starts to appear, riding in with its slide (Luka 2026-12-07: "weird that there's a delay between new build
      // appearing and the sweep"), and ends inside the push-in's hold: ?open=pr 2.0 .. 2.65 on the screen clock (the story freezes
      // after it), ?open=new and the default 0.8 .. 1.45
      const NEWLT = OPEN_PR ? [2.0, 2.65] : [REL, REL + 0.65];   // (650 ms, as the product's; from the frame the row starts to appear)
      const newLight = arrive(items.b46.r, { x: X0 + 1, y: 0, w: CW - 2, h: BR });
      g.from = [X0 + (ph ? 18 : 24), top + BR / 2];  // the newest build's mark (a packet leaves it)
      // ?open=new: the shot's subject, the card's head and the newest build's row as far as its NEW chip (where 4.46.0 lands, REL)
      g.newBox = { x: X0, y: PY, w: items.b46.nwX + items.b46.nw.__w + 16 - X0, h: top + BR - PY };
      g.render = (t) => {
        cnt(t);
        const { cur, prev, age } = at(BL, t);
        // the rows settle without coming back: the spring up to the moment it first reaches its place, then still (its ~3 % overshoot moved
        // every row ~1 px back against the camera's push as 4.46.0 landed: the 60 fps sweep's A-B-A on the env rows, 2026-12-07)
        const p_ = cur.snap ? 1 : noBack(age / 0.5), pa = cur.snap ? 1 : clamp(age / 0.25);
        const h = cur.snap ? cur.L.h : lerp(prev.L.h, cur.L.h, p_);
        attr(card, 'height', (h - 1).toFixed(2)); setR(rc.r, { x: X0 + 1, y: PY + HD + 1, w: CW - 2, h: h - HD - 2 }, 0);
        for (const id of Object.keys(items)) {
          const it = items[id], yc = cur.L.ys[id], yp = prev.L.ys[id];
          if (yc != null && (yp != null || cur.snap)) { op(it.r, 1); tr(it.r, 0, cur.snap ? yc : lerp(yp, yc, p_)); }
          else if (yc != null) { op(it.r, E.out(pa)); tr(it.r, 0, yc - 8 * (1 - noBack(age / 0.45))); }
          else if (yp != null && !cur.snap && age < 0.16) { op(it.r, 1 - E.in(clamp(age / 0.14))); tr(it.r, 0, yp); }
          else { op(it.r, 0); continue; }
          if (it.kind === 'b') {
            const s = at(BMARK[id], t); it.m(s.cur, s.age, s.prev, { t });
            op(it.nw, at(NEWON[id], t).cur);
            // ?open=new / ?open=pr: the NEW chip appears just after its row lands (a 150 ms fade, no pop): the beat's last arrival
            if (OPEN_NEW && id === 'b46') { const a = t - REL - (OPEN_PR ? 0.15 : 0.2); op(it.nw, a <= 0 ? 0 : E.out(clamp(a / 0.15))); }
            op(it.fl, 0);   // (no fill on a new build's row: it slides in at the top, the product's NEW chip says it, one light crosses it)
            if (id === 'b46') newLight(((OPEN_PR ? SCR : t) - NEWLT[0]) / (NEWLT[1] - NEWLT[0]));
          } else {
            const s = at(it.ev, t); it.m(s.cur, s.age, s.prev, { t }); it.sw(t);
            op(it.fl, s.cur === 'dot' && s.prev === 'dep' ? flashA(s.age) : 0);
          }
        }
      };
      return g;
    }

    // =============================================================================================================== GATES (rollout page, Gates tab)
    function gatesPanel(p) {
      const g = el('g', {}, p);
      const { c: card, HD } = cardHead(g, PY, 'Gates', 'share');
      const cnt = count(g, PY, HD, ['0/4', '1/4', '2/4', '3/4', '4/4'], 'passed', [[0, 0], [7.9, 1], [8.7, 2], [9.5, 3], [11.15, 4]], true);
      const ix = X0 + (ph ? 12 : 20), iy = PY + HD + (ph ? 12 : 20), iw = CW - (ph ? 24 : 40);
      const gw = ph ? iw - 24 : 480, gh = ph ? 46 : 56, pitch = gh + (ph ? 8 : 12), gx = ix + (ph ? 12 : 24), gy0 = iy + (ph ? 34 : 44);
      const th = ph ? 76 : 120, tw = ph ? gw : 420;
      const tyc = ph ? gy0 + 4 * pitch + 16 + th / 2 : gy0 + (4 * pitch - (pitch - gh)) / 2;
      const tx = ph ? gx : gx + gw + 140;
      const ih = ph ? tyc + th / 2 + 14 - iy : 4 * pitch + 64;
      el('rect', { x: ix + 0.5, y: iy + 0.5, width: iw - 1, height: ih - 1, rx: 8, class: 'f4-graph', 'stroke-width': 1 }, g);
      el('rect', { x: ix + 1, y: iy + 1, width: iw - 2, height: ih - 2, rx: 7.5, fill: 'url(#f4-dots)' }, g);
      attr(card, 'height', (iy + ih + (ph ? 12 : 20) - PY - 1).toFixed(2));
      const lb = T(g, gx, iy + (ph ? 22 : 28), 'GATED BY · 4', { fs: 11, fw: 600, cls: 'sb' }); lb.style.letterSpacing = '0.06em';
      const G = [[11.15, 'Release approval', 'user'], [8.7, null, 'dbl'], [9.5, 'payments-svc', 'share'], [7.9, 'Business hours', 'cal']];
      const wires = [];
      const rows = G.map(([tp, name, ic], i) => {
        const y0 = gy0 + pitch * i, cy = y0 + gh / 2;
        el('rect', { x: gx + 0.5, y: y0 + 0.5, width: gw - 1, height: gh - 1, rx: 8, class: 'card', 'stroke-width': 1 }, g);
        icon(g, ic, gx + 14, cy - 8, 16, 'f4-ic-mu');
        if (name) T(g, gx + 40, cy + 5, name, { fs: 14, fw: 600 }); else tag(g, gx + 40, cy - 10, 'STAGING', 'stg');
        const m = mark(svg, g, gx + gw - 22, cy, { r: 7 });
        const ev = [[0, 'pend'], [tp, 'ok']];
        if (!ph) {
          const mx = gx + gw + 70, r = 10;
          const d = Math.abs(tyc - cy) < 1 ? `M${gx + gw} ${cy}H${tx}` : `M${gx + gw} ${cy}H${mx - r}Q${mx} ${cy} ${mx} ${cy + (tyc > cy ? r : -r)}V${tyc + (tyc > cy ? -r : r)}Q${mx} ${tyc} ${mx + r} ${tyc}H${tx}`;
          el('path', { d, class: 'wire', 'stroke-width': 1.25, fill: 'none' }, g);
          const ok = el('path', { d, class: 'f4-wire-ok', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1, fill: 'none' }, g);
          wires.push([ok, tp]);
        }
        return { m, ev };
      });
      if (ph) {
        const x = gx + gw / 2, y1 = gy0 + 4 * pitch - (pitch - gh), y2 = tyc - th / 2;
        el('path', { d: `M${x} ${y1}V${y2}`, class: 'wire', 'stroke-width': 1.25 }, g);
        wires.push([el('path', { d: `M${x} ${y1}V${y2}`, class: 'f4-wire-ok', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, g), 11.15]);
      }
      // the approval: Approve (blue-700, the product's .btn-primary) where the approver's avatar will be
      const ay = gy0 + gh / 2, bw = ph ? 68 : 78, bh = 28, bcx = gx + gw - (ph ? 36 : 44) - bw / 2;
      const btn = el('g', {}, g);
      el('rect', { x: -bw / 2, y: -bh / 2, width: bw, height: bh, rx: 6, class: 'fr-btn' }, btn);
      T(btn, 0, 4.5, 'Approve', { fs: 13, fw: 500, cls: 'fr-btn-t', anchor: 'middle' });
      const av = el('g', {}, g); tr(av, gx + gw - 44 - 11, ay);
      el('circle', { r: 11, class: 'f4-av' }, av); T(av, 0, 3.5, 'OB', { fs: 9, fw: 600, cls: 'f4-av-t', anchor: 'middle' });
      g.btn = [bcx, ay];
      g.apprBox = { x: gx, y: gy0, w: gw, h: gh };
      // the unlock (camera iteration): the approver lands with a ripple (11.15), a green light crosses the approval row (11.25 .. 11.75), and
      // only then does its wire light toward the target (11.6)
      const rip = ripple(g, gx + gw - 44 - 11, ay, 11, 30);
      const unlock = sweep(g, { x: gx, y: gy0, w: gw, h: gh }, 8, 'ok');
      // the target
      const ty0 = tyc - th / 2;
      el('rect', { x: tx + 0.5, y: ty0 + 0.5, width: tw - 1, height: th - 1, rx: 10, class: 'card', 'stroke-width': 1 }, g);
      const tm = mark(svg, g, tx + 22, ty0 + (ph ? 22 : 26), { r: 7 });
      T(g, tx + 38, ty0 + (ph ? 27 : 31), 'checkout-api', { fs: ph ? 15 : 16, fw: 600 });
      if (!ph) place(g, tx + 38, ty0 + 44, 'us-east-1');
      const ry = ty0 + (ph ? 58 : 96);
      const rn = T(g, tx + 38, ry, 'runs', { fs: 13, cls: 'mu' });
      const tv = ['4.46.0', '4.45.0'].map((s) => T(el('g', {}, g), tx + 38 + width(rn) + 6, ry + 1, s, { fs: ph ? 16 : 22, fw: 500, mono: true }).parentNode);
      const tvSw = swap(tv, [[0, 1], [12.6, 0]], 8);
      const TEV = [[0, 'pend'], [12.6, 'dep']];
      g.render = (t) => {
        cnt(t); tvSw(t);
        rows.forEach((r) => { const s = at(r.ev, t); r.m(s.cur, s.age, s.prev, { t }); });
        for (const [n, tp] of wires) { const t0 = tp === 11.15 ? 11.6 : tp + 0.05; attr(n, 'stroke-dashoffset', (1 - w(t, t0, t0 + 0.4, 'out')).toFixed(3)); }
        rip(t - 11.15); unlock(clamp((t - 11.25) / 0.5));
        const s = at(TEV, t); tm(s.cur, s.age, s.prev, { t });
        const press = t >= 10.95 && t < 11.15 ? 1 - 0.04 * Math.sin(Math.PI * clamp((t - 10.95) / 0.16)) : 1;
        op(btn, t < 11.1 ? 1 : 1 - E.out(clamp((t - 11.1) / 0.15))); tr(btn, bcx, ay, press);
        op(av, t >= 11.15 ? E.out(clamp((t - 11.15) / 0.12)) : 0); tr(av, gx + gw - 44 - 11, ay, t >= 11.15 ? 0.6 + 0.4 * pop(clamp((t - 11.15) / 0.4)) : 0.6);
      };
      return g;
    }

    // =============================================================================================================== PIPELINE (rollout page, Overview)
    function overPanel(p) {
      const g = el('g', {}, p);
      const BH = ph ? 150 : 80, SHIFT = BH + 16;   // Banner.svelte as it ships: 80 tall at 1440, 150 at 390 (its phone stack), mb-4
      const gb = (t) => (t < B ? 0 : spring(clamp((t - B) / 0.5)));
      const cardG = el('g', {}, g);
      // owner 2026-11-28: the Health checks are shown at all times, not only in the Check pane: their own card beside the pipeline
      // (desktop, 440 wide) or under it (phone, one row of mark pills so the pushed stack still ends above the tab bar)
      const HCW = 440, PX1 = ph ? X1 : X1 - 16 - HCW;
      const { c: card, HD } = cardHead(cardG, PY, 'Deployment pipeline', 'clock', X0, PX1);
      // the header's icon is the product's: a static 16 px clock outline (DeploymentPipelineCard: "State lives in the rollup + step
      // marks"; the film drew a live state mark there until 2026-12-07)
      const cnt = count(cardG, PY, HD, ['1/6', '2/6', '3/6', '4/6', '5/6', '6/6'], 'steps', [[0, 0], [17.65, 1], [19.65, 2], [21.25, 3], [22.35, 4], [OK, 5]], true, PX1);
      const ch = ph ? 47 + 68 + 92 : 348; attr(card, 'height', ch - 1);
      const S = [['Started', ''], ['Stage 1', '10%'], ['Test', 'smoke-test'], ['Stage 2', '50%'], ['Stage 3', '100%'], ['Check', '']];
      const SEV = [[[-100, 'ok']], [[0, 'wait'], [16.35, 'dep'], [17.65, 'ok']], [[0, 'wait'], [18.05, 'dep'], [19.65, 'ok']], [[0, 'wait'], [20.05, 'dep'], [21.25, 'ok']], [[0, 'wait'], [21.55, 'dep'], [22.35, 'ok']],
        [[0, 'wait'], [22.35, 'pend'], [D1, 'chk'], [F + 0.08, 'bad'], [A2 + 0.05, 'dep'], [D2, 'chk'], [OK, 'ok']]];
      // the smoke test is its own beat (Luka 2026-12-06: "i can barely notice that there was a test that ran"): it runs 18.05 .. 19.65 with the
      // test step's mark in the dashboard's running-test state (StatusMark checking: the clock hand) and its pane showing only the test row
      // (DeploymentPipelineCard's testList: name, state word); stages 2 and 3 start 0.4 s later, stage 3 takes the time from its hold
      // the canary's beats (Luka 2026-12-07: "on zoom, we're at 10% canary and then it changes immediately to test"), each camera move tied to
      // the event that motivates it: the page lands (15.84) and holds at 1x 0.5 s; traffic starts shifting to 10 % (16.35) as the push-in
      // starts, a 1.2 s dolly that reaches full zoom as 10 % lands (17.55); 10 % holds at full zoom (Stage 1 done 17.65); the Test step
      // starts (18.05): smoke-test Running, Passed 19.65 (1.6 s, as before); traffic steps to 50 % (20.05) as the pull-back starts. The
      // 0.65 s this adds comes from Check's quiet wait before its timer (22.0 -> 22.35) and Stage 2's 1.4 s run (now 1.2 s)
      const SEGT = [16.35, 18.05, 20.05, 21.55, 22.35];
      const ACT = [[0, 1], [18.05, 2], [20.05, 3], [21.55, 4], [22.35, 5]];
      const pie = (t) => (t >= D2 ? bar2(t) : bar1(t));
      // a running test is blue (Luka 2026-12-07, on feat/running-check-motion): the Test step's mark is StatusMark `deploying`, the
      // turning arc in the active tone (1.2 s a turn), from 18.05 until it passes (19.65, the done mark); the yellow pie is the bake's only
      // (the rewind's light on the pipeline rail: a short amber capsule with a soft tail, above the marks)
      const rewG = el('linearGradient', { id: 'f5-rew', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      [[0, 1], [0.35, 0.8], [1, 0]].forEach(([o, a]) => el('stop', { offset: o, class: 'f5-st-warn', 'stop-opacity': a }, rewG));
      let steps, selR, accents, segs, PX, PW, py0;
      const RH = 48, LW = 400;
      if (!ph) {
        const y0 = PY + HD;
        line(cardG, X0 + LW + 0.5, y0 + 1, X0 + LW + 0.5, PY + ch - 1);
        selR = rect(cardG, X0 + 1, 0, LW - 1, RH, 'f4-sel');
        accents = ['f4-acc-act', 'f4-acc-prog', 'f4-acc-bad'].map((c) => rect(cardG, X0 + 1, 0, 3, RH, c));
        const mx = X0 + 32;
        segs = SEGT.map((_, i) => {
          line(cardG, mx, y0 + RH * i + RH / 2 + 10, mx, y0 + RH * (i + 1) + RH / 2 - 10, 'wire');
          return rect(cardG, mx - 0.75, y0 + RH * i + RH / 2 + 10, 1.5, 0, 'fill-ok');
        });
        steps = S.map(([n, sub], i) => {
          const cy = y0 + RH * i + RH / 2, m = mark(svg, cardG, mx, cy, { pipe: true });
          const nn = T(cardG, mx + 22, cy + 5, n, { fs: 14, fw: 500 });
          if (sub) T(cardG, mx + 22 + width(nn) + 6, cy + 4.5, `· ${sub}`, { fs: 13, cls: 'mu' });
          return { m, ev: SEV[i], cy };
        });
        PX = X0 + LW + 32; PW = PX1 - 32 - PX; py0 = y0;
      } else {
        const y0 = PY + HD, my = y0 + 26, xs = S.map((_, i) => X0 + (CW * (i + 0.5)) / 6);
        selR = rect(cardG, 0, y0 + 6, 52, 56, 'f4-sel', 8);
        segs = SEGT.map((_, i) => {
          line(cardG, xs[i] + 11, my + 0.5, xs[i + 1] - 11, my + 0.5, 'wire');
          return rect(cardG, xs[i] + 11, my - 0.25, 0, 1.5, 'fill-ok');
        });
        steps = S.map(([n, sub], i) => {
          const m = mark(svg, cardG, xs[i], my, { pipe: true });
          T(cardG, xs[i], my + 26, i === 0 || i === 5 ? n : i === 2 ? 'Test' : sub, { fs: 11, fw: 500, cls: 'mu', anchor: 'middle' });
          return { m, ev: SEV[i], cx: xs[i] };
        });
        line(cardG, X0 + 1, y0 + 68.5, PX1 - 1, y0 + 68.5);
        PX = X0 + 14; PW = CW - 28; py0 = y0 + 68;
      }
      const rew = el('rect', { x: -2, y: -4, width: 4, height: ph ? 30 : 44, rx: 2, fill: 'url(#f5-rew)' }, cardG); op(rew, 0);
      // the right pane (desktop) / the pane under the stepper (phone): the active step's detail
      let titleSw = null;
      if (!ph) {
        const tn = ['Stage 1 · 10%', 'Test · smoke-test', 'Stage 2 · 50%', 'Stage 3 · 100%', 'Final check'].map((s) => T(el('g', {}, cardG), PX, py0 + 40, s, { fs: 16, fw: 600 }).parentNode);
        titleSw = swap(tn, ACT.map(([t, i]) => [t, i - 1]), 7);
      }
      const stageP = el('g', {}, cardG), testP = el('g', {}, cardG), checkP = el('g', {}, cardG);
      // stage pane: the traffic on the new build
      {
        const ty = py0 + (ph ? 30 : 82);
        T(stageP, PX, ty, 'Traffic on 4.46.0', { fs: 13, cls: 'mu' });
        const pc = ['0%', '10%', '50%', '100%'].map((s) => T(el('g', {}, stageP), PX + PW, ty, s, { fs: 14, fw: 600, anchor: 'end' }).parentNode);
        stageP.pcSw = swap(pc, [[0, 0], [17.3, 1], [20.45, 2], [21.95, 3]], 6);
        rect(stageP, PX, ty + 12, PW, 6, 'track', 3);
        const c = clipOf(); setR(c.r, { x: PX, y: ty + 12, w: PW, h: 6 }, 3);
        stageP.bf = rect(el('g', { 'clip-path': c.url }, stageP), PX, ty + 12, PW, 6, 'fill-act');
        // requests (camera iteration): dots ride the track left to right; the ones inside the new build's share run in its fill
        const pts = el('g', { 'clip-path': c.url }, stageP), NPT = ph ? 14 : 26;
        stageP.pt = Array.from({ length: NPT }, (_, i) => ({ n: el('circle', { cx: 0, cy: ty + 15, r: 1.5, class: 'f5-pt' }, pts), ph: (i + 0.37 * Math.sin(i * 7.1)) / NPT }));
        stageP.ptR = (t, share) => {
          const v = 0.42;   // track lengths per second
          for (const p_ of stageP.pt) { const q = (((p_.ph + t * v) % 1) + 1) % 1, x = PX + q * PW; attr(p_.n, 'cx', x.toFixed(1)); attr(p_.n, 'class', x < PX + PW * share ? 'f5-pt-on' : 'f5-pt'); }
        };
        {
          // the tests that let traffic reach a stage hang under that stage (the dashboard draws smoke-test under Stage 2, from Stage 2 on)
          const sy = ty + (ph ? 46 : 52), smG = el('g', {}, stageP); stageP.smG = smG;
          // (the product's testList row: the test's 16px mark, 12 px, the name; a passed test is the done mark)
          stageP.smM = mark(svg, smG, PX + 8, sy - 4.5, { pipe: true });
          T(smG, PX + 28, sy, 'smoke-test', { fs: 13, cls: 'mu' });
          T(smG, PX + PW, sy, 'Passed', { fs: 13, fw: 500, cls: 'mu', anchor: 'end' });
        }
        // the Test step's own pane: the test list alone (smoke-test, its state word: Pending, Running, Passed)
        {
          // the test row's own 16px mark (feat/running-check-motion): Pending the hollow ring, Running the turning arc in the active
          // tone in step with the step's, Passed the done mark; the name and the word stay as they were
          testP.m = mark(svg, testP, PX + 8, ty - 4.5, { pipe: true });
          T(testP, PX + 28, ty, 'smoke-test', { fs: 13, cls: 'mu' });
          const sw = ['Pending', 'Running', 'Passed'].map((s, j) => T(el('g', {}, testP), PX + PW, ty, s, { fs: 13, fw: 500, cls: 'mu', anchor: 'end' }).parentNode);
          testP.sw = swap(sw, [[0, 0], [18.05, 1], [19.65, 2]], 6);
        }
        g.testBox = ph ? { x: X0, y: PY, w: CW, h: HD + 68 + 40 } : { x: X0, y: PY, w: PX1 - X0, h: HD + 3 * RH };
      }
      const traffic = (t) => (t < 16.35 ? 0 : t < 20.05 ? 0.1 * E.io(clamp((t - 16.35) / 1.2)) : t < 21.55 ? 0.1 + 0.4 * E.out(clamp((t - 20.05) / 0.8)) : 0.5 + 0.5 * E.out(clamp((t - 21.55) / 0.8)));
      // check pane: Check timer (mark + timer) and its bar, then Health checks
      const ROW = ph ? 40 : 48;
      const cky = py0 + (ph ? 22 : 74);
      const chkMark = mark(svg, checkP, PX + 8, cky, { pipe: true });
      T(checkP, PX + 26, cky + 5, 'Check timer', { fs: 14, fw: 600 });
      const ofT = T(checkP, PX + PW, cky + 5, '/ 5m', { fs: 13, cls: 'sb', anchor: 'end', mono: true });
      const timer = T(checkP, PX + PW - width(ofT) - 7, cky + 5, '0m 0s', { fs: 13, fw: 500, anchor: 'end', mono: true });
      const BX = PX + 26, BW = PX + PW - BX, bby = cky + 16;
      rect(checkP, BX, bby, BW, 4, 'track', 2);
      const bc = clipOf(); setR(bc.r, { x: BX, y: bby, w: BW, h: 4 }, 2);
      const fills = ['fill-prog', 'fill-bad', 'fill-ok'].map((c) => rect(el('g', { 'clip-path': bc.url }, checkP), BX, bby, BW, 4, c));
      // the Health checks card (always on screen; the rows describe the running build)
      const CH = [['checkout-api', 'Kustomization', [[0, 'pend'], [H1[0], 'ok'], [A2 + 0.1, 'pend'], [H2[0], 'ok']]],
        ['HighLatency', 'Prometheus alert', [[0, 'pend'], [H1[1], 'ok'], [A2 + 0.16, 'pend'], [H2[1], 'ok']]],
        ['HighErrorRate', 'Prometheus alert', [[0, 'pend'], [F, 'bad'], [A2 + 0.22, 'pend'], [H2[2], 'ok']]]];
      const RIX = { pend: 0, ok: 1, bad: 2 };
      const hx0 = ph ? X0 : PX1 + 16, hy0 = ph ? PY + ch + 12 : PY;
      const { c: hcard, HD: HH } = cardHead(cardG, hy0, 'Health checks', 'heart', hx0, X1);
      {
        // (HealthChecksCard's rollup: "<n> failing" in ink, the rest muted, joined by " · ")
        const rs = ['3 pending', '1 healthy', '2 healthy', '1 failing · 2 healthy', '3 healthy'].map((s, j) => {
          const n = T(el('g', {}, cardG), X1 - 16, hy0 + HH / 2 + 4, j === 3 ? '' : s, { fs: 12, fw: 500, cls: 'mu', anchor: 'end' });
          if (j === 3) [['1 failing', 'fg'], [' · 2 healthy', 'mu']].forEach(([x, c]) => { const ts = el('tspan', { class: c }, n); ts.textContent = x; });
          return n.parentNode;
        });
        cardG.hcSw = swap(rs, [[0, 0], [H1[0], 1], [H1[1], 2], [F, 3], [A2 + 0.1, 0], [H2[2], 4]], 6);
      }
      let hrows, hgrow = () => {};
      // the failing check's reason: the Prometheus provider's message, as the dashboard prints it under the row
      const REASON = 'alert HighErrorRate is firing', RSN = ph ? 20 : 24;
      if (!ph) {
        const ROWH = 48, bx = hx0 + 16, bw = X1 - 16 - bx, by0 = hy0 + HH + 12;
        attr(hcard, 'height', (HH + 12 + 3 * ROWH + 12 - 1).toFixed(2));
        g.canaryBox = { x: X0 + 16, y: PY, w: CW - 32, h: Math.max(ch, HH + 12 + 3 * ROWH + 12) };
        const clip = rowsBox(cardG, bx, by0, bw, 3, ROWH);
        hrows = CH.map(([name, kind, ev], i) => {
          const y0 = by0 + ROWH * i, cy = y0 + ROWH / 2;
          if (i === 2) g.failBox = { x: hx0, y: hy0, w: X1 - hx0, h: HH + 12 + 3 * ROWH + RSN + 12 };
          const fl = rect(clip, bx, y0, bw, ROWH, 'row-ok'); op(fl, 0);
          const red = rect(clip, bx, y0, bw, ROWH + (i === 2 ? RSN : 0), 'row-bad'); op(red, 0);
          const rsn = i === 2 ? T(el('g', {}, cardG), bx + 44, y0 + ROWH + 4, REASON, { fs: 13, cls: 'mu' }).parentNode : null;
          const m = mark(svg, cardG, bx + 22, cy, { pipe: true });
          T(cardG, bx + 42, cy + 5, name, { fs: 14, fw: 500 });
          T(cardG, bx + 176, cy + 4.5, kind, { fs: 13, cls: 'mu' });
          const ws = ['Pending', 'Healthy', 'Failing'].map((s, j) => T(el('g', {}, cardG), bx + bw - 16, cy + 4.5, s, { fs: 13, fw: 500, cls: ['mu', 'mu', 'fg'][j], anchor: 'end' }).parentNode);
          return { fl, red, m, ev, rsn, sw: swap(ws, ev.map(([t, s]) => [t, RIX[s]]), 6) };
        });
        // the failing row hangs its reason under itself: the row, the list's frame and the card grow by one line while it fails
        hgrow = (k) => { const e = RSN * k; attr(hcard, 'height', (HH + 12 + 3 * ROWH + 12 - 1 + e).toFixed(2)); attr(clip.__fr, 'height', (3 * ROWH - 1 + e).toFixed(2)); attr(clip.__cr, 'height', (3 * ROWH - 2 + e).toFixed(2)); };
      } else {
        // phone: one row of mark pills (mark + name; the state is the mark and the pill's wash)
        const py_ = hy0 + HH + 10, ph_ = 30; let x = X0 + 10;
        attr(hcard, 'height', (HH + 10 + ph_ + 10 - 1).toFixed(2));
        g.canaryBox = { x: X0, y: PY, w: CW, h: hy0 + HH + 10 + ph_ + 10 - PY };
        hrows = CH.map(([name, , ev]) => {
          const gq = el('g', {}, cardG);
          const r0 = el('rect', { x: x + 0.5, y: py_ + 0.5, height: ph_ - 1, rx: ph_ / 2, class: 'inner', 'stroke-width': 1 }, gq);
          const nn = T(gq, x + 24, py_ + 19, name, { fs: 11, fw: 500 });
          const pw = 24 + width(nn) + 9; attr(r0, 'width', (pw - 1).toFixed(2));
          const fl = el('rect', { x: x + 1, y: py_ + 1, width: pw - 2, height: ph_ - 2, rx: ph_ / 2 - 1, class: 'row-ok' }, gq); op(fl, 0);
          const red = el('rect', { x: x + 1, y: py_ + 1, width: pw - 2, height: ph_ - 2, rx: ph_ / 2 - 1, class: 'row-bad' }, gq); op(red, 0);
          gq.insertBefore(fl, nn); gq.insertBefore(red, nn);
          const m = mark(svg, gq, x + 13, py_ + ph_ / 2, { r: 6, pipe: true });
          if (name === 'HighErrorRate') g.failBox = { x: X0, y: hy0, w: CW, h: HH + 50 + RSN };
          const rsn = name === 'HighErrorRate' ? T(el('g', {}, cardG), X0 + 12, py_ + ph_ + 14, REASON, { fs: 11, cls: 'mu' }).parentNode : null;
          x += pw + 4;
          return { fl, red, m, ev, rsn, sw: () => {} };
        });
        hgrow = (k) => attr(hcard, 'height', (HH + 10 + ph_ + 10 - 1 + RSN * k).toFixed(2));
      }
      // the banner: Banner v2 as it ships (Banner.svelte .bn--v2 with banner-anatomy.ts's auto-rolled-back kind, rollout page): the warning face
      // (the amber tint mixed into the surface, a 1 px amber line, neutral ink, a resting shadow), the undo glyph in a 24 px disc, the kind's
      // title 14/600 with "Details ›" (12/500 muted) after it, ONE facts row of three tokens and no labels ([4.46.0] → [4.45.0]  HighErrorRate
      // failed: version chips mono 12, the check's name 13/500 ink, "failed" 13/500 muted), ONE action ("Deploy anyway", secondary) centred at
      // the right. Phone (its container < 640): the same stack, Details at the title row's end, the tokens wrapping in reading order, the action
      // a full-width 44 row. The Details record is never opened here.
      const bnG = el('g', {}, g);
      const bnShadow = rect(bnG, X0 + 10, PY + 14, CW - 20, BH - 18, 'shd', 8); bnShadow.setAttribute('filter', blur(svg, 10));
      const bnBody = el('g', {}, bnG);
      // the resting shadow (box-shadow: 0 6px 10px -6px black 35%): only its foot shows under the banner
      { const rs = rect(bnBody, X0 + 6, PY + 12, CW - 12, BH - 12, 'f5-bn-shd', 8); rs.setAttribute('filter', blur(svg, 5)); }
      el('rect', { x: X0 + 0.5, y: PY + 0.5, width: CW - 1, height: BH - 1, rx: 8, class: 'bn', 'stroke-width': 1 }, bnBody);
      // 1 px border + 16 px inset: the disc at x0 + 17, the text column 12 px after it
      const discC = [X0 + 29, ph ? PY + 25 : PY + BH / 2];
      const disc = el('g', {}, bnBody); el('circle', { r: 12, class: 'f4-bn-disc' }, disc);
      const glyph = el('g', {}, disc);
      el('path', { d: 'M3 9h13a5 5 0 0 1 0 10H7M3 9l4-4M3 9l4 4', class: 'f5-bn-g', transform: 'translate(-7 -7) scale(0.5833)', 'stroke-width': 2 }, glyph);
      const btx = X0 + 53, ty1 = ph ? PY + 30 : PY + 34;
      const bnTitle = T(el('g', {}, bnBody), btx, ty1, 'Rolled back automatically', { fs: 14, fw: 600 });
      const detG = el('g', {}, bnBody);
      {
        const dx = ph ? X1 - 33 : btx + width(bnTitle) + 12;
        const dn = T(detG, dx, ty1 - 1, 'Details', { fs: 12, fw: 500, cls: 'mu', anchor: ph ? 'end' : 'start' });
        icon(detG, 'angle', ph ? dx + 4 : dx + width(dn) + 4, ty1 - 11, 12, 'f4-ic-mu');
      }
      // the facts row: 20 tall under the 24 px title row (4 px apart); chip padding 6 (4 on the phone), gaps 6 in a fact and 12 between facts (4 / 8)
      const r2 = ph ? PY + 41 : PY + 44, cp = ph ? 5 : 7, fg = ph ? 4 : 6, FG = ph ? 8 : 12;
      const bchip = (x0, s, cls = 'fg') => {
        const cg = el('g', {}, bnBody);
        const r = el('rect', { x: x0 + 0.5, y: r2 + 0.5, height: 19, rx: 4, class: 'bn-chip', 'stroke-width': 1 }, cg);
        const n = T(cg, x0 + cp, r2 + 14, s, { fs: 12, cls, mono: true }); const cw = width(n) + 2 * cp; attr(r, 'width', (cw - 1).toFixed(2));
        return { g: cg, w: cw };
      };
      const c1 = bchip(btx, '4.46.0', 'mu');
      const strike = el('path', { d: `M${btx + cp} ${r2 + 10.5}H${btx + c1.w - cp}`, class: 'bn-strike', 'stroke-opacity': 0.6 }, c1.g);
      const arX = btx + c1.w + fg;
      const arG = el('g', {}, bnBody); icon(arG, 'arrowR', arX, r2 + 3, 14, 'f4-ic');
      const c2 = bchip(arX + 14 + fg, '4.45.0');
      const failG = el('g', {}, bnBody);
      {
        const x1 = arX + 14 + fg + c2.w + FG;
        const probe = T(failG, 0, 0, 'HighErrorRate', { fs: 13, fw: 500 }), pw = width(probe); probe.remove();
        const fits = x1 + pw + fg + 40 <= X1 - (ph ? 17 : 17 + 129 + 16);
        const [fx, fy] = fits ? [x1, r2 + 14.5] : [btx, r2 + 24 + 14.5];
        const fn = T(failG, fx, fy, 'HighErrorRate', { fs: 13, fw: 500 });
        T(failG, fx + width(fn) + fg, fy, 'failed', { fs: 13, fw: 500, cls: 'mu' });
      }
      // the action: Banner's secondary button (surface, line-strong, radius 6, 14/500), 32 tall at its desktop column, 44 full-width on the phone
      const actG = el('g', {}, bnBody);
      {
        const bw = ph ? CW - 34 : 129, bh = ph ? 44 : 32, bxx = ph ? X0 + 17 : X1 - 17 - bw, byy = ph ? PY + 93 : PY + (BH - bh) / 2;
        el('rect', { x: bxx + 0.5, y: byy + 0.5, width: bw - 1, height: bh - 1, rx: 6, class: 'f4-bbtn', 'stroke-width': 1 }, actG);
        T(actG, bxx + bw / 2, byy + bh / 2 + 5, 'Deploy anyway', { fs: 14, fw: 500, anchor: 'middle' });
      }
      const bParts = [[disc, 0.1], [bnTitle.parentNode, 0.16], [detG, 0.22], [c1.g, 0.24], [arG, 0.3], [c2.g, 0.36], [failG, 0.44], [actG, 0.5]];
      g.render = (t) => {
        const k = gb(t);
        tr(cardG, 0, SHIFT * k);
        op(bnG, t >= B ? E.out(clamp((t - B) / 0.18)) : 0);
        tr(bnBody, 0, -12 * (1 - (t >= B ? spring(clamp((t - B) / 0.45)) : 0)));
        op(bnShadow, t >= B ? 0.22 * Math.max(0, 1 - clamp((t - B - 0.15) / 0.6)) : 0);
        const bAge = t - B;
        for (const [n, dt] of bParts) {
          const a = bAge - dt;
          if (n === disc) { op(n, E.out(clamp(a / 0.1))); tr(n, discC[0], discC[1], 0.4 + 0.6 * pop(clamp(a / 0.42))); tr(glyph, 0, 0, 1, -110 * (1 - spring(clamp((a - 0.05) / 0.5)))); }
          else { op(n, E.out(clamp(a / 0.16))); tr(n, 0, 6 * (1 - spring(clamp(a / 0.36)))); }
        }
        attr(strike, 'stroke-dasharray', `${(c1.w - 2 * cp) * w(bAge, 0.62, 0.9, 'out')} 999`);
        cnt(t);
        // header mark, steps, the selection
        let bp, fi;
        if (t >= OK) { bp = 1; fi = 2; } else if (t >= D2) { bp = bar2(t); fi = 0; }
        else if (t >= A2 + 0.05) { bp = bar1(F) * (1 - E.io(clamp((t - A2 - 0.05) / 0.3))); fi = 1; }
        else if (t >= F) { bp = bar1(F); fi = 1; } else { bp = bar1(t); fi = 0; }
        steps.forEach((st, i) => { const s = at(st.ev, t); st.m(s.cur, s.age, s.prev, { t, pie: bp }); });
        segs.forEach((n, i) => {
          const q = E.out(clamp((t - SEGT[i]) / 0.35));
          if (!ph) attr(n, 'height', Math.max(0, (RH - 20) * q).toFixed(2));
          else attr(n, 'width', Math.max(0, (steps[i + 1].cx - steps[i].cx - 22) * q).toFixed(2));
        });
        const a = at(ACT, t), sp = spring(clamp(a.age / 0.4));
        if (!ph) {
          const yy = lerp(steps[a.prev].cy, steps[a.cur].cy, sp) - RH / 2;
          tr(selR, 0, yy); const ci = a.cur < 5 ? 0 : fi === 1 && t < A2 + 0.05 ? 2 : 1;
          accents.forEach((n, j) => { tr(n, 0, yy); op(n, j === ci ? 1 : 0); });
          titleSw(t);
        } else tr(selR, lerp(steps[a.prev].cx, steps[a.cur].cx, sp) - 26, 0);
        // the panes swap when the active step changes kind (stage, test, check): the old one leaves up (0.18 s), the new one rises in
        const paneOf = (i) => (i === 5 ? checkP : i === 2 ? testP : stageP), pNew = paneOf(a.cur), pOld = paneOf(a.prev), sa = a.age;
        for (const pn of [stageP, testP, checkP]) {
          if (pn === pNew && (pOld === pNew || sa >= 0.6)) { op(pn, 1); tr(pn, 0, 0); }
          else if (pn === pNew) { op(pn, E.out(clamp((sa - 0.12) / 0.24))); tr(pn, 0, 10 * (1 - spring(clamp((sa - 0.12) / 0.45)))); }
          else if (pn === pOld && sa < 0.18) { op(pn, 1 - E.in(sa / 0.18)); tr(pn, 0, -8 * E.in(clamp(sa / 0.18))); }
          else op(pn, 0);
        }
        op(stageP.smG, a.cur >= 3 ? 1 : 0);
        stageP.pcSw(t); testP.sw(t);
        { const s = at(SEV[2], t); testP.m(s.cur, s.age, s.prev, { t }); stageP.smM('ok', 9, 'ok', { t }); }
        attr(stageP.bf, 'width', (PW * traffic(t)).toFixed(2)); if (t >= 15.0 && t < 24.5) stageP.ptR(t, traffic(t));
        // the check pane (the rollback clip)
        const cs = at(SEV[5], t);
        chkMark(cs.cur === 'wait' ? 'pend' : cs.cur, cs.age, cs.prev, { pie: bp, t });
        fills.forEach((n, i) => { op(n, i === fi ? 1 : 0); attr(n, 'width', Math.max(0, BW * bp).toFixed(2)); });
        const secs = t < D1 ? 0 : t >= OK ? BAKE : fi === 1 && t < A2 + 0.05 ? Math.round(bar1(F) * BAKE) : t >= A2 + 0.05 && t < D2 ? 0 : Math.round(bp * BAKE);
        txt(timer, `${Math.floor(secs / 60)}m ${secs % 60}s`);
        cardG.hcSw(t);
        // the rewind: a light runs the pipeline backwards, Check -> Started (28.05 .. 28.6)
        { const q = clamp((t - 28.05) / 0.55); if (q > 0 && q < 1) { const e = E.io(q), [x, y] = ph ? [lerp(steps[5].cx, steps[0].cx, e), steps[0].cy || (PY + HD + 26)] : [X0 + 32, lerp(steps[5].cy, steps[0].cy, e)]; op(rew, Math.sin(Math.PI * q) ** 0.5); attr(rew, 'transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${ph ? ' rotate(-90)' : ''}`); } else op(rew, 0); }
        hrows.forEach((r, i) => {
          const s = at(r.ev, t); r.m(s.cur, s.age, s.prev, { t }); r.sw(t); okFlash(r.fl, s);
          const redIn = i === 2 && t >= F && t < A2 + 0.2 ? E.out(clamp((t - F) / 0.25)) : i === 2 && t >= A2 + 0.2 && t < A2 + 0.6 ? 1 - E.io((t - A2 - 0.2) / 0.4) : 0;
          op(r.red, redIn * 0.75);
          if (r.rsn) { const on = t >= F && t < A2 + 0.22; op(r.rsn, on ? E.out(clamp((t - F - 0.06) / 0.15)) : 0); }
        });
        hgrow(t >= F && t < A2 + 0.22 ? E.out(clamp((t - F) / 0.22)) : t >= A2 + 0.22 && t < A2 + 0.47 ? 1 - E.io(clamp((t - A2 - 0.22) / 0.25)) : 0);
      };
      return g;
    }

    // =============================================================================================================== PROGRESS (the opener's canvas)
    // owner 2026-11-28: the Environments chapter is the App page's Progress tab (Stages.svelte, the wave canvas), recognisable by its stage
    // columns (DEV | STAGING | PROD over Wave 1-3), its tiles (one per stage, a row per place) and its connectors, "optimized way more for
    // the film": no release rail, no release line, no ages or authors; a row is the mark, the place's name and one state word (with the
    // version only where it matters); big type, generous spacing, the block centred on the dotted canvas. The rollup counts on. The release
    // (4.46.0, landed on Builds) drops into dev, deploys, goes healthy (ring and tick); runs the connector to staging, the same; runs on to
    // wave 1 and holds at prod's gate (the held mark on the connector, amber rings). Waves 2-3 stay quiet (dashed tiles, "Not reached").
    function progressPanel(p) {
      const g = el('g', {}, p);
      const cy0 = ph ? TY + 26 : TY + 36, cBot = ph ? FOOT - 10 : VH - 24;
      const { c: card, HD } = cardHead(g, cy0, 'Progress', 'dbl');
      attr(card, 'height', (cBot - cy0 - 1).toFixed(2));
      const dotsR = el('rect', { x: X0 + 1, y: cy0 + HD + 1, width: CW - 2, height: cBot - cy0 - HD - 2, rx: 7, fill: 'url(#f4-dots)' }, g);
      // the rollup: "N of 7 places on 4.46.0", the number rolls as each place goes healthy; the held place prints as its own part
      const HOLD = ENV_T.pk[2][1];
      {
        const rx = X1 - 16, by = cy0 + HD / 2 + 4;
        const held = T(el('g', {}, g), rx, by, '· 1 held', { fs: 12, fw: 500, cls: 'fg', anchor: 'end' }).parentNode;
        const hw = width(held.firstChild) + 4;
        const lay = [0, 1].map(() => el('g', {}, g));
        const sufs = [0, 1].map((k) => T(el('g', {}, lay[k]), rx - k * hw, by, ph ? 'of 7 on 4.46.0' : 'of 7 places on 4.46.0', { fs: 12, fw: 500, cls: 'mu', anchor: 'end' }).parentNode);
        const sw0 = width(sufs[0].firstChild) + 4;
        const nums = ['0', '1', '2'].map((s) => [0, 1].map((k) => T(el('g', {}, lay[k]), rx - k * hw - sw0, by, s, { fs: 12, fw: 600, cls: 'fg', anchor: 'end' }).parentNode));
        const NEV = [[0, 0], [ENV_T.dev[1], 1], [ENV_T.stg[1], 2]];
        const sws = [0, 1].map((k) => swap(nums.map((n) => n[k]), NEV, 7));
        g.rollup = (t) => {
          const hq = t >= HOLD ? E.out(clamp((t - HOLD) / 0.25)) : 0;
          sws.forEach((s) => s(t));
          // two copies of "N of 7 ..." (without and with the held part, which pushes it left); they cross-fade as the hold lands
          [0, 1].forEach((k) => op(lay[k], k ? hq : 1 - hq));
          op(held, hq);
        };
      }
      // geometry
      // desktop: the gap into wave 1 is wider (prod's gate sits on that connector)
      const RH = ph ? 40 : 100, GXS = [32, 72, 32, 32], PADX = ph ? 12 : 28;
      const TW = ph ? CW - 2 * PADX : (CW - 2 * PADX - GXS.reduce((a, b) => a + b, 0)) / 5;
      const COLS = [['DEV', 'dev', 0, [['dev', 0]]], ['STAGING', 'stg', 0, [['staging', 1]]], ['PROD', 'prod', 1, [['us-east-1', 2]]],
        ['PROD', 'prod', 2, [['eu-west-1', 3], ['us-east-2', 4]]], ['PROD', 'prod', 3, [['ap-southeast-2', 5], ['eu-central-1', 6]]]];
      const bigTag = (x, y, s, k, sc) => { const q = el('g', {}, g); tag(q, 0, 0, s, k); tr(q, x, y, sc); return q; };
      let tiles;
      if (!ph) {
        const CHS = 1.35, chH = 20 * CHS, block = chH + 26 + 20 + 22 + 2 * RH, top = cy0 + HD + (cBot - cy0 - HD - block) / 2 - 8;
        const cx = (i) => X0 + PADX + i * TW + GXS.slice(0, i).reduce((a, b) => a + b, 0), wvY = top + chH + 26, tY = wvY + 20 + 22;
        [[0, 0, 'DEV', 'dev'], [1, 1, 'STAGING', 'stg'], [2, 4, 'PROD', 'prod']].forEach(([a, b, s, k]) => {
          const q = bigTag(cx(a), top, s, k, CHS); const w_ = q.firstChild.__w * CHS;
          line(g, cx(a) + w_ + 14, top + chH / 2 + 0.5, cx(b) + TW, top + chH / 2 + 0.5);
        });
        [2, 3, 4].forEach((c, i) => T(g, cx(c), wvY + 15, `Wave ${i + 1}`, { fs: 17, fw: 500, cls: 'mu' }));
        tiles = COLS.map((c, i) => ({ x: cx(i), y: tY, w: TW, c }));
      } else {
        let y = cy0 + HD + 14; const pos = {};
        [[0, 'DEV', 'dev'], [1, 'STAGING', 'stg'], [2, 'PROD', 'prod']].forEach(([ci, s, k]) => {
          tag(g, X0 + PADX, y, s, k); line(g, X0 + PADX + (s.length * 8 + 22), y + 10.5, X1 - PADX, y + 10.5); y += 20 + 6;
          for (const c of ci < 2 ? [ci] : [2, 3, 4]) {
            if (ci === 2) { T(g, X0 + PADX + 38, y + 11, `Wave ${c - 1}`, { fs: 12, fw: 500, cls: 'mu' }); y += 16; }
            pos[c] = y; y += COLS[c][3].length * RH + (ci === 2 ? 8 : 0);
          }
          y += 6;
        });
        tiles = COLS.map((c, i) => ({ x: X0 + PADX, y: pos[i], w: TW, c }));
      }
      // the rows: [word, class]; marks: wait (not reached), dep, ok, held
      const WORDS = [['Not reached', 'sb'], ['Deploying 4.46.0', 'mu'], ['Healthy on 4.46.0', 'mu'], ['Held by a rule', 'fg']];
      const MST = ['wait', 'dep', 'ok', 'held'];
      const PEV = [[[0, 0], [ENV_T.dev[0], 1], [ENV_T.dev[1], 2]], [[0, 0], [ENV_T.stg[0], 1], [ENV_T.stg[1], 2]], [[0, 0], [HOLD, 3]]];
      const FS = ph ? 14 : 21, FS2 = ph ? 11 : 16, MR = ph ? 7 : 11, MX = ph ? 20 : 30, TX = ph ? 38 : 54;
      const rows = [], tileR = [];
      for (const tl of tiles) {
        const places = tl.c[3], h = places.length * RH;
        const glow = el('rect', { x: tl.x - 4, y: tl.y - 4, width: tl.w + 8, height: h + 8, rx: 12, class: 'f5-live-glow', filter: blur(svg, 8) }, g); op(glow, 0);
        el('rect', { x: tl.x + 0.5, y: tl.y + 0.5, width: tl.w - 1, height: h - 1, rx: 10, class: 'card', 'stroke-width': 1 }, g);
        const quiet = el('rect', { x: tl.x + 0.5, y: tl.y + 0.5, width: tl.w - 1, height: h - 1, rx: 10, class: 'f5-quiet', 'stroke-width': 1 }, g);
        const liveL = el('rect', { x: tl.x + 0.5, y: tl.y + 0.5, width: tl.w - 1, height: h - 1, rx: 10, class: 'f5-live', 'stroke-width': 1.5 }, g); op(liveL, 0);
        const evs = [];
        places.forEach(([name, pi], j) => {
          const ry = tl.y + j * RH, mx = tl.x + MX, my = ry + RH / 2;
          if (j) line(g, tl.x + 1, ry + 0.5, tl.x + tl.w - 1, ry + 0.5);
          const fl = rect(g, tl.x + 1, ry + 1, tl.w - 2, RH - 2, 'row-ok', 9); op(fl, 0);
          const m = mark(svg, g, mx, my, { r: MR }), hm = heldMark(g, mx, my, MR);
          const rings = [0, 1].map(() => el('circle', { cx: mx, cy: my, r: MR, class: 'f5-held-ring' }, g)); rings.forEach((c) => op(c, 0));
          const tx = tl.x + TX;
          const nm = ['fg', 'mu'].map((c) => T(el('g', {}, g), tx, my - (ph ? 1 : 4), name, { fs: FS, fw: 600, cls: c }).parentNode);
          const ws = WORDS.map(([s, c]) => T(el('g', {}, g), tx, my + (ph ? 13 : 23), s, { fs: FS2, fw: 500, cls: c }).parentNode);
          const ev = pi <= 2 ? PEV[pi] : [[0, 0]];
          evs.push(ev);
          rows.push({ m, hm, rings, fl, nm, ev, wsw: swap(ws, ev, 6), mx, my });
          if (name === 'us-east-1') g.useBox = { x: tl.x + 1, y: ry + 1, w: tl.w - 2, h: RH - 2, hot: [tx + 50, my + 2] };
        });
        tileR.push({ quiet, liveL, glow, evs, x: tl.x, y: tl.y, w: tl.w, h });
      }
      // the connectors (the product's: one line at the first row's mark centre, tile to tile) and the packets on them; the phone's list has
      // the same line down the mark column between tiles
      g.pk = [];
      const seg = (i) => (ph ? [[tileR[i].x + MX, tileR[i].y + tileR[i].h], [tileR[i + 1].x + MX, tileR[i + 1].y]] : [[tileR[i].x + tileR[i].w, tileR[i].y + RH / 2], [tileR[i + 1].x, tileR[i + 1].y + RH / 2]]);
      const wl = el('g', {}, g); g.insertBefore(wl, dotsR.nextSibling);
      // (desktop: the release enters dev from the canvas's edge)
      if (!ph) el('path', { d: `M${X0 + 1} ${tileR[0].y + RH / 2}H${tileR[0].x}`, class: 'wire', 'stroke-width': 1.5 }, wl);
      for (let i = 0; i < 4; i++) { const [[a, b], [c, d]] = seg(i); el('path', { d: `M${a} ${b}L${c} ${d}`, class: 'wire', 'stroke-width': 1.5 }, wl); }
      const okW = [0, 1].map((i) => { const [[a, b], [c, d]] = seg(i); return el('path', { d: `M${a} ${b}L${c} ${d}`, class: 'f4-wire-ok', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, wl); });
      // prod's gate: the held mark on the connector into wave 1
      const [[ga, gb_], [gc, gd]] = seg(1), gcx = ph ? ga : (ga + gc) / 2, gcy = ph ? tileR[2].y - 10 : gb_;
      const gate = el('g', {}, g); tr(gate, gcx, gcy);
      g.holdBox = ph ? { x: tileR[1].x, y: tileR[1].y, w: tileR[1].w, h: tileR[2].y + RH - tileR[1].y } : { x: tileR[1].x, y: tileR[1].y, w: tileR[2].x + tileR[2].w - tileR[1].x, h: RH };
      { const r = ph ? 11 : 18; g.gateBox = { x: gcx - r - 4, y: gcy - r - 4, w: 2 * r + 8, h: 2 * r + 8, hot: [gcx + 2, gcy + 3] }; }
      el('circle', { r: ph ? 11 : 18, class: 'card', 'stroke-width': 1 }, gate);
      const shield = icon(gate, 'chGates', ph ? -7 : -11, ph ? -7 : -11, ph ? 14 : 22, 'f4-ic-mu');
      const ghm = heldMark(gate, 0, 0, ph ? 9 : 15);
      const grings = [0, 1].map(() => el('circle', { cx: 0, cy: 0, r: ph ? 9 : 15, class: 'f5-held-ring' }, gate)); grings.forEach((c) => op(c, 0));
      // the packets: from the release (the tab, as it opens) into dev; dev -> staging; staging -> prod's gate (it stops there)
      const pt = (i, q, q1 = 1) => { const [[a, b], [c, d]] = seg(i); return [lerp(a, c, q * q1), lerp(b, d, q * q1)]; };
      g.pk.push([ENV_T.pk[0][0], ENV_T.pk[0][1], (q) => (ph ? [rows[0].mx, lerp(tileR[0].y - 30, rows[0].my, q)] : [lerp(X0 + 4, tileR[0].x + 6, q), rows[0].my]), null]);
      g.pk.push([ENV_T.pk[1][0], ENV_T.pk[1][1], (q) => pt(0, q), null]);
      const gq = ph ? ((gcy - gb_ - 16) / (gd - gb_)) : ((gcx - ga - 24) / (gc - ga));
      g.pk.push([ENV_T.pk[2][0], ENV_T.pk[2][1], (q) => pt(1, q, gq), null]);
      g.render = (t) => {
        g.rollup(t);
        for (const r of rows) {
          const s = at(r.ev, t), st = MST[s.cur], pst = MST[s.prev];
          if (st === 'held') { r.m('held', s.age, pst, { t }); r.hm(1, s.age); }
          else { r.m(st, s.age, pst === 'held' ? 'none' : pst, { t }); r.hm(0, pst === 'held' ? s.age : 9); }
          op(r.fl, s.cur === 2 && s.prev === 1 ? flashA(s.age) : 0);
          r.wsw(t);
          op(r.nm[0], s.cur === 0 ? 0 : 1); op(r.nm[1], s.cur === 0 ? 1 : 0);
          r.rings.forEach((c) => op(c, 0));
        }
        for (const tl of tileR) {
          const cur = tl.evs.map((e) => at(e, t)), quiet = cur.every((s) => s.cur === 0), live = cur.some((s) => s.cur === 1);
          const a = Math.min(...cur.map((s) => s.age));
          op(tl.quiet, quiet ? 1 : 1 - E.out(clamp(a / 0.25)));
          op(tl.liveL, live ? E.out(clamp(a / 0.2)) : 0); op(tl.glow, live ? 0.45 + 0.15 * Math.sin(t * 4) : 0);
        }
        // the connectors turn green behind the release as it passes
        okW.forEach((n, i) => attr(n, 'stroke-dashoffset', (1 - w(t, ENV_T.pk[i + 1][0], ENV_T.pk[i + 1][1], 'io') * (i === 1 ? gq : 1)).toFixed(3)));
        const ha = t - HOLD, on = ha >= 0;
        op(shield, on ? 1 - E.out(clamp(ha / 0.12)) : 1); ghm(on ? 1 : 0, on ? ha : 9);
        grings.forEach((c, i) => {
          const a = ha - i * 0.45, q = (a % 1.3) / 0.9;
          if (on && a >= 0 && q < 1) { op(c, 0.75 * (1 - E.out(q))); tr(c, 0, 0, 1 + 1.6 * E.out(q)); } else op(c, 0);
        });
      };
      return g;
    }

    // =============================================================================================================== DEPENDENCIES (the finale)
    /* The Dependency map, a Railway-style canvas (option 1 "card map laid out by dependency", the dashboard thread's default). Everything about
       the map's LOOK is here: LAYOUT (where a service sits), node() (a service card), edge() (a dependency wire), gate() (the contract on an
       edge). Option 2 (environment columns with gate bars) or 3 (zoom clusters) swap these four; the beats (DT) and the camera stay.
       Services: providers (what others depend on) on the left, their dependents to the right (phone: providers on top), so a release
       travels left to right (phone: downward) like everything else in the film (Luka 2026-12-06, option B). A gate is the dependent's
       contract on the dependency ("^6.0.0"), held (amber pause) until the dependency runs a build that satisfies it; its pill sits on the
       dependent's end of the edge. Releases flow from the dependency through the gate into the dependent. */
    function depMap(p) {
      const g = el('g', {}, p);
      // phone: the map is a wide drawing on a tall screen, so its card is 347 tall and the page's "Held" card (the gates still holding,
      // in words the phone can read) fills the rest
      // phone (owner 2026-11-28: "looks weird on mobile because it doesn't take full screen and we see the held cards"): the map is the
      // whole page between the top bar and the tab bar, no card around it; held gates show on the map only, as on desktop
      // desktop (owner 2026-11-28: no "Dependencies" crumb, no "Dependency map" card): the map is the whole page under the top bar and beside
      // the sidebar, edge to edge, as Railway's canvas
      const B = ph ? { x: 0, y: TBH + 1, w: VW, h: FOOT - TBH - 1 } : { x: SBW, y: TBH + 1, w: VW - SBW, h: VH - TBH - 1 };
      const cc = clipOf(); setR(cc.r, B, 0);
      const port = el('g', { 'clip-path': cc.url }, g);
      // the canvas dots stay put under the camera (perf 2026-12-06: a pattern that scales re-rasterises every frame of the pull-back; on
      // iPhone Safari that alone held the Grow chapter at ~26 fps)
      el('rect', { x: B.x, y: B.y, width: B.w, height: B.h, fill: 'url(#f4-dots)' }, port);
      const cam = el('g', { 'data-cam': '1' }, port);   // (the stability probe reports what the camera scales on its own)
      // the beats (story clock)
      // the release hop copies the dashboard's ?play=deps hop (ALIGNMENT.md 2026-11-28 foundation): travelling, held at the gate 0.7 s, arriving 0.8 s
      const DT = { grow: C.dep + 0.5, z0: C.dep + 1.6, z1: C.dep + 5.6, sp0: C.dep + 1.8, sp1: C.dep + 4.9, all: C.dep + 5.0,
        psDep: C.dep + 5.1, psOk: C.dep + 5.6, pk1: [C.dep + 5.6, C.dep + 6.3], chk: C.dep + 6.3, open: C.dep + 7.0, green: [C.dep + 7.05, C.dep + 7.65],
        // the exit (Railway's Evolve, railway-motion.md §3-4): after the hold the camera pulls back a little further (0.1 below the end scale) while the
        // map fades out over 0.4 s; the opener fades in after one empty beat
        out0: C.dep + 9.7, out1: C.dep + 10.1 };
      g.DT = DT;
      // ---- LAYOUT: [id, name, glyph, column, row, version]; edges [dependent, dependency, contract or null, held]
      // strict depth columns, left to right (Luka 2026-12-06: "layout could probably be a bit better"): 0 the foundations, 1 what builds
      // on them, 2 what builds on those, 3 the front ends (search-api depends on nothing; it sits beside its one dependent, storefront).
      // Each column is evenly spaced on one half-row grid, centred on checkout-api's row (0), and ordered for the fewest wire crossings
      // that keep checkout-api's three dependencies side by side (3; the unconstrained minimum is 2 and splits them)
      // grow-c (Luka 2026-12-06: "railway may have better laid out the new services that were added"): the depth columns stay a guide, but
      // every service sits on the row of what it connects to, so most wires run straight and a new service lands beside its neighbour:
      // a single provider on its dependent's row (inventory-svc / cart-service, session-store / identity-svc, ledger-core / payments-svc,
      // tax-svc / shipping-svc, recommender / storefront, orders-api / admin-portal), a service with two on the row between them (pricing-svc
      // and inventory-svc around cart-service, payments-svc and shipping-svc around orders-api, checkout-api and orders-api around
      // mobile-bff). One row pitch (140: 56 px between cards, Railway's open grid, grow-b had 40) and 192 px gutters, so the staggered pills
      // and the wires' bend lanes never share a gutter strip
      const N_ALL = [['sf', 'storefront', 'SF', 3, -1], ['mb', 'mobile-bff', 'MB', 3, 1], ['ap', 'admin-portal', 'AP', 3, 2],
        ['sa', 'search-api', 'SA', 2, -2], ['rc', 'recommender', 'RE', 2, -1], ['ca', 'checkout-api', 'CH', 2, 0], ['oa', 'orders-api', 'OA', 2, 2],
        ['cs', 'cart-service', 'CS', 1, -1], ['is', 'identity-svc', 'IS', 1, 0], ['ps', 'payments-svc', 'PS', 1, 1], ['ss', 'shipping-svc', 'SS', 1, 3],
        ['pr', 'pricing-svc', 'PR', 0, -2], ['iv', 'inventory-svc', 'IV', 0, -1], ['st', 'session-store', 'ST', 0, 0], ['lc', 'ledger-core', 'LC', 0, 1], ['fc', 'fraud-check', 'FC', 0, 2], ['tx', 'tax-svc', 'TX', 0, 3]];
      const VER = { sf: '12.4.0', mb: '3.2.1', ap: '1.8.0', sa: '2.4.1', rc: '0.9.3', ca: '4.45.0', oa: '3.8.0', ps: '5.9.2', cs: '2.1.0', is: '7.2.0', ss: '1.11.4', lc: '3.0.2', fc: '2.2.0', pr: '4.1.0', st: '1.4.2', iv: '6.3.0', tx: '2.0.1' };
      // phone: the estate it can still show as cards at the end of a 1.8x pull-back (12 services: shipping-svc's branch and the far rows
      // stay off; the held gate the phone shows is checkout-api's own)
      // phone (owner 2026-11-28: "looks weird on mobile ... tons of spacing"): its own dense layout shaped to the tall window, 10 services
      // on a 3-column grid (rows 175 apart): the same depth tiers top to bottom, providers on top; each row evenly spaced on one
      // half-column grid, centred on checkout-api's column, ordered for the fewest crossings, checkout-api's two dependencies above it
      const PH_POS = { pr: [0, 0], lc: [1, 0], cs: [0, 1], ps: [1, 1], ss: [2, 1], rc: [0, 2], ca: [1, 2], oa: [2, 2], sf: [0.5, 3], mb: [1.5, 3] };
      const PH_SET = new Set(Object.keys(PH_POS));
      const N = ph ? N_ALL.filter((n) => PH_SET.has(n[0])) : N_ALL;
      const EDGES_ALL = [['sf', 'sa'], ['sf', 'rc'], ['sf', 'ca'], ['mb', 'ca'], ['mb', 'oa'], ['ap', 'oa'], ['rc', 'cs'],
        ['ca', 'ps', '^6.0.0', 1], ['ca', 'cs', '^2.1.0'], ['ca', 'is', '^7.0.0'], ['oa', 'ps'], ['oa', 'ss', '^1.12.0', 1],
        ['ps', 'lc', '^3.0.0'], ['ps', 'fc'], ['cs', 'pr'], ['is', 'st'], ['cs', 'iv'], ['ss', 'tx']];
      const EDGES = EDGES_ALL.filter((e) => N.some((n) => n[0] === e[0]) && N.some((n) => n[0] === e[1]));
      // phone: the graph is drawn transposed (tiers top to bottom, 400 apart, so the whole estate has the screen's tall shape) and opens on
      // checkout-api and the two dependencies that fit whole at 1:1; identity-svc arrives first as the camera pulls back
      const FIRST = ph ? ['ca', 'ps', 'cs'] : ['ca', 'ps', 'cs', 'is'];
      const NW = ph ? 112 : 248, NH = ph ? 56 : 84, PX_ = ph ? 134 : 440, PY_ = ph ? 175 : 140;
      // graph units: desktop x = column, y = row; phone x = row, y = column
      const pos = (c, r, id) => (ph ? [PH_POS[id][0] * PX_, PH_POS[id][1] * PY_] : [c * PX_, r * PY_]);
      const nodes = {};
      const edgesL = el('g', {}, cam), leadL = el('g', {}, cam), gatesL = el('g', {}, cam), nodesL = el('g', {}, cam), flowL = el('g', {}, cam);
      const ns = { 'vector-effect': 'non-scaling-stroke' };
      // ---- node(): a service card (Railway's node card in the product's tokens: glyph + name; a hairline; the state mark, build, one word)
      function node(id, name, gl, x, y) {
        const ng = el('g', {}, nodesL);
        const glow = el('rect', { x: x - 4, y: y - 4, width: NW + 8, height: NH + 8, rx: 12, class: 'bloom-ok', filter: blur(svg, 8) }, ng); op(glow, 0);
        el('rect', { x: x + 0.5, y: y + 0.5, width: NW - 1, height: NH - 1, rx: 8, class: 'card', 'stroke-width': 1, ...ns }, ng);
        const gs = ph ? 16 : 22, gy = ph ? 7 : 10;
        el('rect', { x: x + (ph ? 8 : 12) + 0.5, y: y + gy + 0.5, width: gs - 1, height: gs - 1, rx: 5, class: 'f4-glyph', ...ns }, ng);
        T(ng, x + (ph ? 8 : 12) + gs / 2, y + gy + gs / 2 + (ph ? 3 : 3.5), gl, { fs: ph ? 7.5 : 9.5, fw: 700, cls: 'f4-glyph-t', anchor: 'middle' });
        T(ng, x + (ph ? 28 : 44), y + (ph ? 19.5 : 26), name, { fs: ph ? 11 : 15, fw: 600 });
        el('path', { d: `M${x + 1} ${y + (ph ? 30.5 : 42.5)}H${x + NW - 1}`, class: 'div', 'stroke-width': 1, ...ns }, ng);
        const my = y + (ph ? 45 : 63);
        const m = mark(svg, ng, x + (ph ? 15 : 22), my, { r: ph ? 6 : 7 });
        const held = heldMark(ng, x + (ph ? 15 : 22), my, ph ? 6 : 7);
        const vx = x + (ph ? 27 : 38), vy = my + (ph ? 4 : 4.5);
        const vers = (id === 'ps' ? ['5.9.2', '6.0.0'] : [VER[id]]).map((s) => T(el('g', {}, ng), vx, vy, s, { fs: ph ? 11 : 13, fw: 500, mono: true }).parentNode);
        let words = null;
        if (!ph) words = ['Deployed', 'Held', 'Deploying'].map((s, j) => T(el('g', {}, ng), x + NW - 14, vy, s, { fs: 13, fw: j ? 500 : 400, cls: ['mu', 'fg', 'mu'][j], anchor: 'end' }).parentNode);
        return { g: ng, glow, m, held, vers, words, x, y, cx: x + NW / 2, cy: y + NH / 2 };
      }
      for (const [id, name, gl, c, r] of N) { const [x, y] = pos(c, r, id); nodes[id] = node(id, name, gl, x, y); nodes[id].id = id; }
      // ports: incoming edges spread along the target's near side, outgoing along the source's far side, ordered by the other end
      const ins = {}, outs = {};
      EDGES.forEach((e) => { (outs[e[0]] = outs[e[0]] || []).push(e); (ins[e[1]] = ins[e[1]] || []).push(e); });
      const across = (n) => (ph ? n.cx : n.cy);
      for (const k in ins) ins[k].sort((a, b) => across(nodes[a[0]]) - across(nodes[b[0]]));
      for (const k in outs) outs[k].sort((a, b) => across(nodes[a[1]]) - across(nodes[b[1]]));
      const spread = (list, e, step) => (list.indexOf(e) - (list.length - 1) / 2) * step;
      // ---- edge(): an orthogonal wire with rounded elbows; returns its points (dependent -> dependency) and a d-builder. The wire leaves the
      // dependent's near (left / top) side straight, so its gate has room there, and bends near the dependency's far (right / bottom) side
      const dOf = (pts, r = 10) => {
        let d = `M${pts[0][0]} ${pts[0][1]}`;
        for (let i = 1; i < pts.length - 1; i++) {
          const [ax, ay] = pts[i - 1], [bx, by] = pts[i], [cx, cy] = pts[i + 1];
          const l1 = Math.hypot(bx - ax, by - ay), l2 = Math.hypot(cx - bx, cy - by), rr = Math.min(r, l1 / 2, l2 / 2);
          const p1 = [bx - ((bx - ax) / l1) * rr, by - ((by - ay) / l1) * rr], p2 = [bx + ((cx - bx) / l2) * rr, by + ((cy - by) / l2) * rr];
          d += `L${f2(p1[0])} ${f2(p1[1])}Q${bx} ${by} ${f2(p2[0])} ${f2(p2[1])}`;
        }
        const z = pts[pts.length - 1]; return d + `L${z[0]} ${z[1]}`;
      };
      const f2 = (v) => +v.toFixed(2);
      const CHIP_IN = ph ? 36 : 56;    // the gate sits this far before the dependent (on its left; phone: above it)
      // a service with several gates (checkout-api's three) staggers them along their own wires, each on the service's half of its wire,
      // never sharing a vertical line (phone: a horizontal line) or touching a pill or a bend: desktop steps them back from the card
      // top to bottom (42, 72, 102 px: grow-c's 192 px gutter gives the stair room; grow-b's 14 px steps stacked them), the ports spread so stacked pills keep a 12 px gap; phone steps each further up (36, 66 px)
      const OUT_STEP = ph ? 40 : 34, CHIP_UP = 30, CHIP_NEAR = ph ? CHIP_IN : 42;
      const chipIn = (e) => { const gs = outs[e[0]].filter((x) => x[2]); return gs.length < 2 ? CHIP_IN : CHIP_NEAR + CHIP_UP * gs.indexOf(e); };
      // a provider's lanes (where its wires bend): the dependent farthest away across the map takes the outer lane, so its long run
      // passes outside the nearer dependents' wires and their gates instead of through them
      const lane = (e) => { const b = e[1], d = (x) => Math.abs(across(nodes[x[0]]) - across(nodes[b])); return [...ins[b]].sort((p, q) => d(q) - d(p)).indexOf(e); };
      const edges = EDGES.map((e, i) => {
        const [a, b, contract, held] = e, A = nodes[a], Bn = nodes[b];
        let pts;
        if (!ph) {
          const y1 = A.cy + spread(outs[a], e, OUT_STEP), y2 = Bn.cy + spread(ins[b], e, 18), x1 = A.x, x2 = Bn.x + NW, xm = x2 + 22 + 12 * lane(e);
          pts = Math.abs(y1 - y2) < 0.5 ? [[x1, y1], [x2, y2]] : [[x1, y1], [xm, y1], [xm, y2], [x2, y2]];
        } else {
          const x1 = A.cx + spread(outs[a], e, OUT_STEP), x2 = Bn.cx + spread(ins[b], e, 16), y1 = A.y, y2 = Bn.y + NH, ym = y2 + 16 + 10 * lane(e);
          pts = Math.abs(x1 - x2) < 0.5 ? [[x1, y1], [x2, y2]] : [[x1, y1], [x1, ym], [x2, ym], [x2, y2]];
        }
        // drawn from the dependency to the dependent, so a wire draws in the direction releases travel
        const d = dOf([...pts].reverse());
        // (no non-scaling-stroke on dashed paths: Chrome then measures the dash in screen units, so pathLength no longer holds; the stroke
        // width follows the camera instead, set on the layer each frame)
        const wire = el('path', { d, class: 'wire', fill: 'none', pathLength: 1, 'stroke-dasharray': 1 }, edgesL);
        // the wire draws in with a short bright lead (the active hue) at its head
        const lead = el('path', { d, class: 'f5-lead', fill: 'none', pathLength: 1, 'stroke-dasharray': '0.1 2' }, leadL); op(lead, 0);
        const z = pts[0];
        const cin = chipIn(e);
        const gate = contract ? gateChip(ph ? z[0] : z[0] - cin, ph ? z[1] - cin : z[1], contract, held) : null;
        return { a, b, wire, lead, pts, d, gate, cin, held: !!held, i };
      });
      // ---- gate(): the contract on an edge, a pill with the gate's mark (held: amber pause; passed: the ok tick)
      function gateChip(x, y, s, held) {
        const gg = el('g', {}, gatesL); tr(gg, x, y);
        const tn = T(gg, 0, ph ? 3.5 : 4, s, { fs: ph ? 9.5 : 11, fw: 500, mono: true });
        const h = ph ? 18 : 22, wd = width(tn) + (ph ? 26 : 32), x0 = -wd / 2;
        attr(tn, 'x', (x0 + (ph ? 19 : 24)).toFixed(2));
        const bgs = ['f5-gate-held', 'f5-gate-ok'].map((c) => { const r = el('rect', { x: x0 + 0.5, y: -h / 2 + 0.5, width: wd - 1, height: h - 1, rx: h / 2, class: c, 'stroke-width': 1, ...ns }); gg.insertBefore(r, tn); return r; });
        const mx = x0 + (ph ? 10 : 12), r = ph ? 5 : 6;
        const m = mark(svg, gg, mx, 0, { r });
        const hm = heldMark(gg, mx, 0, r);
        const rings = [0, 1].map(() => el('circle', { cx: mx, cy: 0, r, class: 'f5-held-ring' }, gg));
        rings.forEach((c) => op(c, 0));
        return { g: gg, bgs, m, hm, x, y, wd, mx, rings };
      }
      // ---- camera: graph point (fx, fy) at the body's centre, scale s. Railway's Evolve: one steady pull-back while the estate grows
      // (1.35 -> the whole map's fit, ease-in-out over 4 s; phone: the opening group's widest fit -> the map's fit). It ends fitting every
      // service with a margin (1440: ~0.78, cards ~193 px wide, names ~11.7 px), and the arrivals are timed to it: a service lands once its
      // slot is in view, so the camera makes the room and the card fills it
      const boxOf = (ns_) => ({ x0: Math.min(...ns_.map((n) => n.x)), x1: Math.max(...ns_.map((n) => n.x)) + NW, y0: Math.min(...ns_.map((n) => n.y)), y1: Math.max(...ns_.map((n) => n.y)) + NH });
      const MX = ph ? 14 : 90, MY = ph ? 20 : 70;
      const fb = boxOf(FIRST.map((id) => nodes[id])), gb = boxOf(Object.values(nodes));
      const F0 = [(fb.x0 + fb.x1) / 2, (fb.y0 + fb.y1) / 2], F1 = [(gb.x0 + gb.x1) / 2, (gb.y0 + gb.y1) / 2];
      const S0 = ph ? Math.min((B.w - 24) / (fb.x1 - fb.x0), (B.h - 60) / (fb.y1 - fb.y0)) : 1.35;
      const S1 = Math.min((B.w - 2 * MX) / (gb.x1 - gb.x0), (B.h - 2 * MY) / (gb.y1 - gb.y0));
      // the pull-back runs z0 .. ZE (3 s, smoothstep), so the last slots are in view before the last arrival (sp1); after it the camera
      // keeps a gentle drift (4 % over the hold), then the exit takes it to 0.1 below the end scale
      const ZE = DT.z0 + 0.75 * (DT.z1 - DT.z0);
      // ONE path (Luka on the iPhone 2026-12-07: "it still moves a bit to one side and then starts moving to the other"): the camera's
      // translation is an affine function of its scale, from the opening framing (S0 on the opening group's centre) to the map's (S1 on its
      // centre), and the scale only ever falls (smoothstep to ZE, the 4 % drift over the hold, the exit). So every point on the map moves
      // in one direction per axis from the first frame of the pull-back to the last, and the drift and the exit carry on along the same
      // line instead of turning to zoom about the map's centre. (Before: the centre glided from one focus to the other while the scale
      // fell, with a clamp that kept the opening group in frame; a card's screen x is then quadratic in the progress, so the map drifted
      // one way and turned back, and the clamp first snapped by 2.6 px.) The opening group stays in frame on its own: its edges are affine
      // in the scale too, and it is in frame at both ends
      const CX = B.x + B.w / 2, CY = B.y + B.h / 2;
      const T0 = [CX - S0 * F0[0], CY - S0 * F0[1]], T1 = [CX - S1 * F1[0], CY - S1 * F1[1]];
      const camAt = (t) => {
        const x = clamp((t - DT.z0) / (ZE - DT.z0)), q = x * x * (3 - 2 * x);
        const drift = 1 - 0.04 * clamp((t - ZE) / (DT.out0 - ZE)), exit = lerp(1, (S1 - 0.1) / S1, E.in(clamp((t - DT.out0) / (DT.out1 - DT.out0))));
        const sc = lerp(S0, S1, q) * (t > ZE ? drift * exit : 1), u = S0 === S1 ? q : (sc - S0) / (S1 - S0);
        const tx = lerp(T0[0], T1[0], u), ty = lerp(T0[1], T1[1], u);
        return { s: sc, f: [(CX - tx) / sc, (CY - ty) / sc] };
      };
      const toRoot = (c, x, y) => [B.x + B.w / 2 + c.s * (x - c.f[0]), B.y + B.h / 2 + c.s * (y - c.f[1])];
      // ---- the arrivals: the first four are there when the page grows; the rest land one at a time, each in its slot beside a service
      // already on the map (its wire then draws in from that neighbour), in the order their slots come into view (24 px inside the frame; phone 10, its margin is 14),
      // so the map grows outward around what is there, nearest first. Nothing already placed ever moves
      const inView = (n, t, m = ph ? 10 : 24) => { const c = camAt(t), [x0, y0] = toRoot(c, n.x, n.y), [x1, y1] = toRoot(c, n.x + NW, n.y + NH); return x0 >= B.x + m && y0 >= B.y + m && x1 <= B.x + B.w - m && y1 <= B.y + B.h - m; };
      // (in view from then on: the first moment after which the slot never leaves the frame again)
      const tIn = {}; for (const id in nodes) { let t = DT.z1; while (t > DT.z0 && inView(nodes[id], t - 1 / 60)) t -= 1 / 60; tIn[id] = t; }
      const ORDER = [], seen = new Set(FIRST), nb = (id) => EDGES.filter((e) => e[0] === id || e[1] === id).map((e) => (e[0] === id ? e[1] : e[0]));
      const pool = Object.keys(nodes).filter((id) => !seen.has(id)).sort((a, b) => tIn[a] - tIn[b] || nodes[a].y - nodes[b].y);
      while (pool.length) { const k = pool.findIndex((id) => nb(id).some((x) => seen.has(x))); const id = pool.splice(k < 0 ? 0 : k, 1)[0]; ORDER.push(id); seen.add(id); }
      const born = {}; FIRST.forEach((id) => { born[id] = -100; });
      let prevB = -100;
      ORDER.forEach((id, i) => { prevB = born[id] = Math.max(DT.sp0 + ((DT.sp1 - DT.sp0) * i) / (ORDER.length - 1), tIn[id], prevB + 0.14); });
      // a wire draws once the later of its two cards has settled (0.22 s)
      edges.forEach((e) => { e.born = Math.max(born[e.a], born[e.b]) + (born[e.a] < 0 && born[e.b] < 0 ? 0 : 0.22); });
      // ---- the flow: payments-svc's 6.0.0 leaves it and reaches checkout-api's held gate; the gate checks and opens (the contract ^6.0.0 is
      // met; the wire turns green). checkout-api has nothing to roll: it stays on 4.45.0
      const eF = edges.find((e) => e.a === 'ca' && e.b === 'ps');
      const back = el('path', { d: dOf([...eF.pts].reverse()), fill: 'none', stroke: 'none' }, flowL);
      const okLine = el('path', { d: dOf([...eF.pts].reverse()), class: 'f4-wire-ok', fill: 'none', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, flowL);
      edgesL.appendChild(okLine);
      const LEN = back.getTotalLength(), qGate = (LEN - eF.cin - (ph ? 9 : eF.gate.wd / 2) - 7) / LEN;   // the release waits just before the gate's pill
      const flowAt = (t) => (t < DT.pk1[0] ? 0 : t < DT.pk1[1] ? qGate * E.io(clamp((t - DT.pk1[0]) / (DT.pk1[1] - DT.pk1[0]))) : qGate);
      const greenAt = (t) => (t < DT.green[0] ? flowAt(t) : qGate + (1 - qGate) * E.io(clamp((t - DT.green[0]) / (DT.green[1] - DT.green[0]))));
      const ptAt = (q, t) => { const p_ = back.getPointAtLength(LEN * q); return toRoot(camAt(t), p_.x, p_.y); };
      // one packet for the hop (it waits on the gate while the gate checks, and goes out as the gate opens): [t0, t1, -, -, position at t]
      g.pk = [[DT.pk1[0], DT.open + 0.1, null, null, (t) => ptAt(flowAt(t), t)]];
      // more releases flow at once, at other gates (Railway's busy estate, in kuberik's terms): ledger-core's passes payments-svc's gate,
      // shipping-svc's reaches orders-api's held gate and waits there (the gate pulses amber, it stays held), cart-service's reaches recommender
      const FL = [['ps', 'lc', C.dep + 5.4, C.dep + 6.2, 'pass'], ['oa', 'ss', C.dep + 6.0, C.dep + 6.5, 'hold'], ['rc', 'cs', C.dep + 7.3, C.dep + 8.0, 'pass']].filter(([a, b]) => edges.some((x) => x.a === a && x.b === b)).map(([a, b, t0, t1, mode]) => {
        const e = edges.find((x) => x.a === a && x.b === b);
        const bp = el('path', { d: dOf([...e.pts].reverse()), fill: 'none', stroke: 'none' }, flowL), len = bp.getTotalLength();
        const qEnd = mode === 'hold' ? (len - e.cin - (ph ? 9 : e.gate.wd / 2) - 7) / len : 1;
        const pg = el('g', {}, flowL); const gl = el('circle', { r: 7, class: 'packet-glow', filter: blur(svg, 3) }, pg); el('circle', { r: 3.5, class: 'packet' }, pg); op(gl, 0.45);
        return { e, bp, len, qEnd, pg, t0, t1, mode };
      });
      // states (story clock)
      const ST = {
        ps: { m: [[0, 'ok'], [DT.psDep, 'dep'], [DT.psOk, 'ok']], w: [[0, 0], [DT.psDep, 2], [DT.psOk, 0]], v: [[0, 0], [DT.psDep, 1]] },
        oa: { m: [[-100, 'held']], w: [[-100, 1]] }
      };
      for (const id in nodes) {
        const n = nodes[id], st = ST[id] || { m: [[-100, 'ok']], w: [[-100, 0]] };
        n.mS = st.m; n.wSw = n.words ? swap(n.words, st.w, 6) : null; n.vSw = n.vers.length > 1 ? swap(n.vers, st.v, 7) : null;
        if (!n.vSw) op(n.vers[0], 1);
      }
      const settledOk = (s) => (s.cur === 'ok' && s.prev === 'ok' ? 100 : s.age);
      g.render = (t) => {
        // the chapter's own clock: before it (the loop's other chapters) the map holds its end state
        const tt = t < C.dep - 0.01 ? LS - WRAP - 0.01 : t;
        const c = camAt(tt);
        op(g, 1 - E.io(clamp((tt - DT.out0) / (DT.out1 - DT.out0))));
        tr(cam, B.x + B.w / 2 - c.s * c.f[0], B.y + B.h / 2 - c.s * c.f[1], c.s);
        attr(edgesL, 'stroke-width', (1.25 / c.s).toFixed(3)); okLine.style.strokeWidth = (1.5 / c.s).toFixed(3); attr(leadL, 'stroke-width', (2.25 / c.s).toFixed(3));
        for (const id in nodes) {
          const n = nodes[id], b = born[id];
          if (b < 0) { op(n.g, 1); tr(n.g, 0, 0); }
          else {
            // a service lands (grow-c: a quiet place-in): it fades in over 150 ms and settles from 0.94 to its size over 270 ms, no glow;
            // its wires draw in after it has settled. It eases in and stops at its size: the ~1 % spring overshoot it had moved the card's
            // edges ~1 px back against their motion as it landed (iPhone 2026-12-07, the jitter as each service arrives)
            const a = tt - b; op(n.g, E.out(clamp(a / 0.15))); const k = 0.94 + 0.06 * E.out(clamp(a / 0.27)); tr(n.g, n.cx * (1 - k), n.cy * (1 - k), k);
            op(n.glow, 0);
          }
          const s = at(n.mS, tt);
          if (s.cur === 'held') { n.m('held', s.age, s.prev, { t: tt }); n.held(1, s.age); }
          else { n.m(s.cur, settledOk(s), s.prev === 'held' ? 'none' : s.prev, { t: tt }); n.held(0, s.prev === 'held' ? s.age : 9); }
          if (n.wSw) n.wSw(tt); if (n.vSw) n.vSw(tt);
        }
        for (const e of edges) {
          const a = tt - e.born, q = e.born < 0 ? 1 : E.io(clamp(a / 0.35));
          attr(e.wire, 'stroke-dashoffset', (1 - q).toFixed(3));
          if (q > 0 && q < 1) { op(e.lead, 1); attr(e.lead, 'stroke-dashoffset', (0.1 - q).toFixed(3)); } else op(e.lead, 0);
          if (e.gate) {
            const ga = tt - e.born - 0.2, gq = e.born < 0 ? 1 : clamp(ga / 0.3);
            op(e.gate.g, E.out(gq)); tr(e.gate.g, e.gate.x, e.gate.y, 0.85 + 0.15 * pop(clamp(ga / 0.45)));
            const open = !e.held || (e === eF && tt >= DT.open);
            op(e.gate.bgs[0], open ? (e === eF ? 1 - E.out(clamp((tt - DT.open) / 0.25)) : 0) : 1); op(e.gate.bgs[1], open ? (e === eF ? E.out(clamp((tt - DT.open) / 0.25)) : 1) : 0);
            // checkout-api's gate: held; the release reaches it and the gate checks (its pie fills, 0.7 s); it opens
            if (open) { const oa = e === eF ? tt - DT.open : 100; e.gate.m('ok', oa, e === eF ? 'chk' : 'none', { t: tt }); e.gate.hm(0, 9); }
            else if (e === eF && tt >= DT.chk) { const ca = tt - DT.chk; e.gate.m('chk', ca, 'none', { t: tt, pie: clamp(ca / (DT.open - DT.chk)) }); e.gate.hm(0, ca); }
            else { e.gate.m('none', 9, 'none', {}); e.gate.hm(1, 100); }
            e.gate.rings.forEach((r, i) => { const hf = FL.find((f) => f.e === e && f.mode === 'hold'); const q = hf ? clamp((tt - hf.t1 - i * 0.35) / 0.7) : 1;
              if (q > 0 && q < 1) { op(r, 0.75 * (1 - E.out(q))); tr(r, e.gate.mx * (1 - (1 + 1.6 * E.out(q))), 0, 1 + 1.6 * E.out(q)); } else op(r, 0); });
          }
        }
        attr(okLine, 'stroke-dashoffset', (1 - greenAt(tt)).toFixed(4));
        for (const f of FL) {
          const end = f.mode === 'hold' ? f.t1 + 0.9 : f.t1 + 0.1;
          if (tt < f.t0 - 0.05 || tt > end) { op(f.pg, 0); continue; }
          const q = f.qEnd * E.io(clamp((tt - f.t0) / (f.t1 - f.t0))), pt = f.bp.getPointAtLength(f.len * q);
          op(f.pg, w(tt, f.t0 - 0.05, f.t0 + 0.1) * (1 - w(tt, end - 0.2, end))); tr(f.pg, pt.x, pt.y, 1 / c.s);
        }
      };
      return g;
    }
    // the env pills' mark: the dashboard's WaveMark (Luka 2026-12-04, binding: no glyph badges in env pills): a 6 px dot in a 16 px slot, its
    // state's solid; deploying = a 50 % track with a sweeping quarter wedge (2.4 s), checking breathes inside the dot (1.6 s, 1 -> .45). No
    // rings, no "!", no tick. A healthy place on an older build is still a healthy dot (its word says how far behind). A state change
    // repaints the dot in place: the new colour fades in over 130 ms with a small 270 ms pop, nothing moves.
    const WK = { dot: 'done', wait: 'done', ok: 'done', dep: 'dep', chk: 'chk', pend: 'chk', bad: 'bad' };
    function waveDot(p, cx, cy) {
      const g = el('g', {}, p); tr(g, cx, cy);
      const L = {};
      for (const k of ['done', 'dep', 'chk', 'bad']) { L[k] = el('g', {}, g); op(L[k], 0); }
      el('circle', { r: 3, class: 'f5-wm-done' }, L.done);
      el('circle', { r: 3, class: 'f5-wm-dep', 'fill-opacity': 0.5 }, L.dep);
      const wedge = el('path', { d: 'M0 0L0 -3A3 3 0 0 1 3 0Z', class: 'f5-wm-dep' }, L.dep);
      const chk = el('circle', { r: 3, class: 'f5-wm-chk' }, L.chk);
      el('circle', { r: 3, class: 'f5-wm-bad' }, L.bad);
      return (state, age, prev, { t = 0 } = {}) => {
        const k = WK[state] || 'done', pk = WK[prev] || k, fresh = pk !== k && age < 0.3;
        for (const q of Object.keys(L)) {
          if (q === k) { op(L[q], fresh ? E.out(clamp(age / 0.13)) : 1); tr(L[q], 0, 0, fresh ? 0.7 + 0.3 * pop(clamp(age / 0.27)) : 1); }
          else if (q === pk && fresh) op(L[q], 1 - E.out(clamp(age / 0.13)));
          else op(L[q], 0);
        }
        if (k === 'dep') tr(wedge, 0, 0, 1, (t * 150) % 360);
        if (k === 'chk') op(chk, 1 - 0.55 * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 1.6)));
      };
    }
    // the held mark (the dashboard's `held`: a 16 px held-tint disc with the pause bars; it pops in like the failed mark)
    function heldMark(p, cx, cy, r = 8) {
      const g = el('g', {}, p); tr(g, cx, cy); const k = r / 8;
      el('circle', { r: 7.5 * k, class: 'f5-held' }, g);
      el('path', { d: `M${-1.6 * k} ${-2.6 * k}v${5.2 * k}M${1.6 * k} ${-2.6 * k}v${5.2 * k}`, class: 'f5-held-g', 'stroke-width': 1.6 * k }, g);
      op(g, 0);
      return (on, age) => {
        if (on) { op(g, E.out(clamp(age / 0.1))); tr(g, cx, cy, 0.55 + 0.45 * pop(clamp(age / 0.42))); }
        else { const q = clamp(age / 0.14); op(g, 1 - q); tr(g, cx, cy, 1 - 0.15 * q); }
      };
    }

    // =============================================================================================================== VIEWS
    // kind: 'app' | 'ro' (film4's pages, with their tabs and title row) | 'env' | 'dep' (whole pages, no tabs). Only app and ro show the strip.
    // =============================================================================================================== CHANGES (?open=pr: the opener)
    // the product's change rows (ChangeRow: glyph 20 | ChangeIdentity stack: title 14/500 over ONE meta line "app · #PR · avatar + name"
    // | word | age): #112 merges (0.35) and takes the top of the list (merged, not deployed yet: the product's word "Not deployed yet");
    // the rows under it make room. The App page then grows out of its row (0.75)
    function changesPanel(p) {
      const g = el('g', {}, p);
      const tl = T(g, X0, TY + (ph ? 6.5 : 8.5), 'Changes', { fs: ph ? 18 : 24, fw: 600 }); tl.style.letterSpacing = '-0.02em';
      const { c: card, HD } = cardHead(g, PY, 'Recent changes', 'pr');
      const RH = ph ? 60 : 64, top = PY + HD, MERGE = 0.35;
      const ROWS = [['new', 'Add Apple Pay to checkout', 'checkout-api', '#112', 'OB', 'Olivia Bennett', 'Not deployed yet', 'now'],
        ['a', 'Show saved cards first', 'checkout-api', '#108', 'DH', 'Daniel Hayes', 'Deployed', '2d'],
        ['b', 'Retry card tokenization on timeout', 'payments-svc', '#61', 'GM', 'Grace Miller', 'Deployed', '3d']];
      const rc = clipOf(); const rows = el('g', { 'clip-path': rc.url }, g);
      const items = ROWS.map(([id, title, app, pr, ini, who, word, age]) => {
        const r = el('g', {}, rows);
        const fl = rect(r, X0, 0, CW, RH, 'row-ok'); op(fl, 0);
        const gx = X0 + 16, gs = 20;
        el('rect', { x: gx + 0.5, y: RH / 2 - gs / 2 + 0.5, width: gs - 1, height: gs - 1, rx: 5, class: 'f4-glyph' }, r);
        T(r, gx + gs / 2, RH / 2 + 3.5, app === 'checkout-api' ? 'CH' : 'PS', { fs: 8.5, fw: 700, cls: 'f4-glyph-t', anchor: 'middle' });
        const tx = gx + gs + 12;
        T(r, tx, RH / 2 - 3, title, { fs: 14, fw: 500 });
        // the meta line: app · #PR · avatar + name (on the phone the person is their avatar)
        const my = RH / 2 + 15, mfs = ph ? 12 : 13; let x = tx;
        const an = T(r, x, my, app, { fs: mfs, cls: 'mu' }); x += width(an);
        const dot = () => { const d = T(r, x + 5, my, '·', { fs: mfs, cls: 'sb' }); x += 16; return d; };
        dot(); const pn = T(r, x, my, pr, { fs: mfs, cls: 'mu' }); x += width(pn); dot();
        const av = el('g', {}, r); tr(av, x + 8, my - 4.5); el('circle', { r: 8, class: 'f4-av' }, av); T(av, 0, 3, ini, { fs: 7, fw: 600, cls: 'f4-av-t', anchor: 'middle' }); x += 20;
        if (!ph) T(r, x, my, who, { fs: 13, cls: 'mu' });
        const rx = X1 - 16;
        const ag = T(r, rx, RH / 2 + (ph ? -3 : 4.5), age, { fs: 12, cls: 'sb', anchor: 'end' });
        T(r, ph ? rx : rx - 64, RH / 2 + (ph ? 15 : 4.5), word, { fs: ph ? 12 : 13, cls: word === 'Deployed' ? 'sb' : 'mu', anchor: 'end' });
        return { id, r, fl };
      });
      const lay = (on) => { const ys = {}; let y = top; for (const it of items) { if (it.id === 'new' && !on) continue; ys[it.id] = y; y += RH; } return { ys, h: y - PY + 8 }; };
      const L0 = lay(false), L1 = lay(true);
      g.rowBox = { x: X0, y: top, w: ph ? CW : Math.min(CW, 620), h: RH, hot: [X0 + 40, top + RH / 2] };
      g.render = (t) => {
        const a = t - MERGE, q = a <= 0 ? 0 : noBack(a / 0.5), L = a <= 0 ? L0 : L1;
        const h = lerp(L0.h, L1.h, q); attr(card, 'height', (h - 1).toFixed(2)); setR(rc.r, { x: X0 + 1, y: PY + HD + 1, w: CW - 2, h: h - HD - 2 }, 0);
        for (const it of items) {
          if (it.id === 'new') { op(it.r, a <= 0 ? 0 : E.out(clamp(a / 0.25))); tr(it.r, 0, L1.ys.new - 8 * (1 - noBack(a / 0.45))); op(it.fl, 0); }
          else { op(it.r, 1); tr(it.r, 0, lerp(L0.ys[it.id], L1.ys[it.id], q)); }
        }
      };
      return g;
    }

    function view(kind, active, panelFn) {
      const c = clipOf(); const g = el('g', { 'clip-path': c.url }, pagesL);
      // (a second rect in the same clip: the tab row, shown from the press on when a tab switch grows the panel under it; see render)
      c.r2 = el('rect', { width: 0, height: 0 }, c.r.parentNode);
      rect(g, PAGE.x, PAGE.y, PAGE.w, PAGE.h, 'ground');
      const ch = kind === 'ro' || kind === 'app' ? chrome(g, kind, active) : kind === 'env' ? chrome(g, 'app', 1) : { render: () => {} };
      const panel = panelFn(g);
      return { g, c, ch, panel, kind, strip: kind === 'app' || kind === 'ro' };
    }
    const vAppO = view('app', 0, buildsPanel), vEnv = view('env', 1, progressPanel), vGates = view('ro', 2, gatesPanel), vOver = view('ro', 0, overPanel), vDeps = view('dep', 0, depMap);
    const vChg = OPEN_PR ? view('chg', 0, changesPanel) : null;
    const VIEWS = [vAppO, vEnv, vGates, vOver, vDeps, ...(vChg ? [vChg] : [])];

    // =============================================================================================================== ENV STRIP (shared, over the pages)
    const stripG = el('g', {}, world);
    // the env pills are links (the product's 28 px pill, radius 6); an env without the newest build says "1 build behind" (behind.ts: a
    // build that failed is not counted, so it is 1 in the Fix chapter too); on a rollout page the prod pill is "here": neutral (surface,
    // line-strong), state hue only; the tier hue lives in the breadcrumb's PROD chip
    const PH_ = 28, py = scy - PH_ / 2, GAP = ph ? 18 : 40;
    const SW = ['Deployed', 'Deploying', '1 build behind'], SWC = ['mu', 'mu', 'sb'], SIX = { dot: 0, dep: 1, wait: 2 };
    const PW_ = ['Deployed', '1 build behind', 'Deploying', 'Checking', 'Failed'], PWC = ['mu', 'sb', 'mu', 'mu', 'fg'];
    const PWEV = [[0, 0], [REL, 1], [12.6, 2], [D1, 3], [F + 0.15, 4], [A2, 2], [D2, 3], [OK + 0.05, 0]];
    let sx = X0;
    const hitF = blur(svg, 2.5);
    const pill = (name, ev, prod = false) => {
      const g = el('g', {}, stripG), x0 = sx;
      const r = el('rect', { x: x0 + 0.5, y: py + 0.5, height: PH_ - 1, rx: 6, class: 'fr-pill', 'stroke-width': 1 }, g);
      const here = prod ? el('rect', { x: x0 + 0.5, y: py + 0.5, height: PH_ - 1, rx: 6, class: 'f4-here', 'stroke-width': 1 }, g) : null;
      const n = T(g, x0 + 11, scy + 4.5, name, { fs: 13, fw: 500 });
      const marks = [];
      // EnvRow: name, 8 px, one 16 px WaveMark slot per wave (2 px apart), 6 px, the word
      let cx = x0 + 11 + width(n) + 16;
      for (const e of ev) { marks.push({ m: waveDot(g, cx, scy), ev: e, cx }); cx += 18; }
      cx = cx - 18 + 5;
      let wsw = null;
      if (!ph) {
        const list = prod ? PW_ : SW, cls = prod ? PWC : SWC;
        const words = list.map((s, i) => T(el('g', {}, g), cx + 9, scy + 4.5, s, { fs: 13, fw: prod ? 500 : 400, cls: cls[i] }).parentNode);
        cx += 9 + Math.max(...words.map((q) => width(q.firstChild)));
        wsw = swap(words, prod ? PWEV : ev[0].map(([t, s]) => [t, SIX[s]]), 6);
      }
      const pw = cx + 11 - x0; attr(r, 'width', (pw - 1).toFixed(2)); if (here) attr(here, 'width', (pw - 1).toFixed(2));
      const hit = el('rect', { x: x0 + 0.5, y: py + 0.5, width: pw - 1, height: PH_ - 1, rx: 6, class: 'pill-hit', filter: hitF, opacity: 0 }, g);
      sx += pw;
      return { x0, x1: x0 + pw, marks, wsw, hit, here, box: { x: x0, y: py, w: pw, h: PH_, hot: [marks[0].cx + 4, scy + 3] } };
    };
    const wire = () => { line(stripG, sx, scy + 0.5, sx + GAP, scy + 0.5, 'wire'); sx += GAP; };
    const DEV = [[0, 'dot'], [REL, 'wait'], [ENV_T.dev[0], 'dep'], [ENV_T.dev[1], 'dot']];
    const STG = [[0, 'dot'], [REL, 'wait'], [ENV_T.stg[0], 'dep'], [ENV_T.stg[1], 'dot']];
    const W1 = [[0, 'dot'], [REL, 'wait'], [12.6, 'dep'], [D1, 'chk'], [F + 0.15, 'bad'], [A2, 'dep'], [D2, 'chk'], [OK + 0.05, 'dot']];
    // waves 2 and 3 stay on 4.45.0: one build behind while 4.46.0 is in flight, level again once it failed and rolled back (behind.ts)
    const W2 = [[0, 'dot'], [REL, 'wait'], [OK + 0.05, 'dot']], W3 = W2;
    const pDev = pill('dev', [DEV]); wire();
    const pStg = pill('staging', [STG]); wire();
    const pProd = pill('prod', [W1, W2, W3], true);
    // the wave to prod (camera iteration): once the last gate opens, a front of light runs the path dev -> staging -> prod (12.0 .. 12.85);
    // each pill lights as the front passes it, and prod's wave-1 dot starts deploying (12.6) as the front reaches it
    const FRONT = { t0: 12.1, tw: 12.6, t1: 12.9, xs: pDev.x0 - 60, xw: pProd.marks[0].cx, xe: pProd.x1 + 60 };
    const frontB = el('rect', { x: -45, y: py - 10, width: 90, height: PH_ + 20, fill: GR.act }, stripG); op(frontB, 0);
    const frontX = (t) => (t < FRONT.tw ? lerp(FRONT.xs, FRONT.xw, E.in(clamp((t - FRONT.t0) / (FRONT.tw - FRONT.t0)))) : lerp(FRONT.xw, FRONT.xe, E.out(clamp((t - FRONT.tw) / (FRONT.t1 - FRONT.tw)))));
    if (!ph) {
      const ae = T(stripG, X1 - 14, scy + 4, 'All environments', { fs: 12, fw: 500, anchor: 'end' });
      icon(stripG, 'angle', X1 - 12, scy - 6, 12, 'f4-ic-fg');
    }

    // =============================================================================================================== SHELL
    const shell = el('g', {}, world);
    const NAV = ['home', 'grid', 'pr', 'layers', 'rocket', 'clock'];
    let selY = null, tabOn = null;
    const logo = (p, x, y, s) => {
      const g = el('g', { transform: `translate(${x} ${y}) scale(${(s / 980).toFixed(5)})` }, p);
      el('path', { d: F5I.logoHat, fill: 'url(#f4-lg)' }, g); el('path', { d: F5I.logoFace, fill: 'url(#f4-lg)' }, g);
      for (const dx of [0, 236.62]) { const e = el('g', { transform: `translate(${dx} 0)` }, g); el('path', { d: F5I.logoGear, class: 'f4-eye' }, e); el('circle', { cx: 288.69, cy: 678.85, r: 36, class: 'f4-eye' }, e); }
    };
    { const lg = el('linearGradient', { id: 'f4-lg', x1: '95%', y1: '0%', x2: '5%', y2: '100%' }, defs); el('stop', { offset: '30%', 'stop-color': 'rgb(0,201,181)' }, lg); el('stop', { offset: '100%', 'stop-color': 'rgb(0,178,194)' }, lg); }
    if (!ph) {
      rect(shell, 0, 0, SBW, VH, 'ground'); line(shell, SBW - 0.5, 0, SBW - 0.5, VH);
      logo(shell, 28 - 9.8, 14, 24);
      rect(shell, 12.5, 60.5, 31, 35, 'f4-search', 6); icon(shell, 'search', 20, 70, 16, 'f4-ic');
      selY = rect(shell, 12, 0, 32, 36, 'f4-sel', 6);
      NAV.forEach((k, i) => icon(shell, k, 20, 112 + i * 38 + 10, 16, 'f4-ic'));
      tabOn = [1, 2, 3, 4].map((i) => icon(shell, NAV[i], 20, 112 + i * 38 + 10, 16, 'f4-ic-fg'));
      line(shell, 0, VH - 132.5, SBW - 1, VH - 132.5);
      T(shell, 28, VH - 100, 'UTC', { fs: 12, fw: 500, cls: 'sb', anchor: 'middle' });
      icon(shell, 'moon', 20, VH - 82, 16, 'f4-ic'); icon(shell, 'dbl', 20, VH - 46, 16, 'f4-ic');
    }
    // top bar: breadcrumb, avatar
    rect(shell, SBW, 0, VW - SBW, TBH, 'ground'); line(shell, SBW, TBH + 0.5, VW, TBH + 0.5);
    if (ph) logo(shell, 16, 14, 24);
    // the breadcrumb: Apps / checkout-api, or Rollouts / checkout-api / <the rollout> + its PROD chip (the tier hue lives here)
    const crumb = ['Apps', 'Rollouts', 'Changes'].map((s, i) => {
      const cg = el('g', {}, shell), x = ph ? 50 : X0;
      const a = T(cg, x, 31, s, { fs: 14, fw: 500, cls: i === 2 ? 'fg' : 'mu' });
      if (i === 2) return cg;   // (the Changes page: a section crumb only)
      T(cg, x + width(a) + 8, 31, '/', { fs: 14, cls: 'sb' });
      const n = T(cg, x + width(a) + 22, 31, 'checkout-api', { fs: 14, fw: 500 });
      if (i === 1) {
        let x2 = x + width(a) + 22 + width(n) + 8;
        if (!ph) { T(cg, x2, 31, '/', { fs: 14, cls: 'sb' }); const r = T(cg, x2 + 14, 31, 'checkout-api-us-east-1', { fs: 14, cls: 'mu' }); x2 += 14 + width(r) + 8; }
        tag(cg, x2, 16, 'PROD', 'prod');
      }
      return cg;
    });
    // film5: the Environments and Dependencies pages' crumbs (a section crumb only, as the product's Navbar draws them)
    { const a = el('g', {}, shell); tr(a, VW - (ph ? 16 : 24) - 13, 26); el('circle', { r: 13, class: 'f4-av' }, a); T(a, 0, 4, 'OB', { fs: 10, fw: 600, cls: 'f4-av-t', anchor: 'middle' }); }
    // phone: the bottom tab bar, then the chips' foot
    let ptabs = null;
    if (ph) {
      rect(shell, 0, FOOT, VW, VH - FOOT, 'ground'); line(shell, 0, FOOT + 0.5, VW, FOOT + 0.5);
      const PT = [['Home', 'home'], ['Rollouts', 'grid'], ['Apps', 'rocket'], ['Envs', 'layers'], ['Changes', 'pr']];
      ptabs = PT.map(([s, k], i) => {
        const cx = (VW * (i + 0.5)) / PT.length;
        const off = el('g', {}, shell), on = el('g', {}, shell);
        icon(off, k, cx - 10, FOOT + 9, 20, 'f4-ic'); T(off, cx, FOOT + 44, s, { fs: 11, fw: 500, cls: 'sb', anchor: 'middle' });
        icon(on, k, cx - 10, FOOT + 9, 20, 'f4-ic-fg'); T(on, cx, FOOT + 44, s, { fs: 11, fw: 500, cls: 'fg', anchor: 'middle' });
        return { off, on };
      });
      line(shell, 0, FOOT + 56.5, VW, FOOT + 56.5);
    }

    // =============================================================================================================== FX: press tint, the growing sheet's edge, packets, cursor
    // the focus dim (camera shots): the frame minus a rounded hole round the shot's subject, ground-coloured, under the cursor
    const dimL = el('path', { class: 'f5-dim', 'fill-rule': 'evenodd' }, world); op(dimL, 0);
    const fx = el('g', {}, world);
    const press = rect(fx, 0, 0, 10, 10, 'f4-press', 6);
    const sheet = el('rect', { class: 'f4-sheet', 'stroke-width': 1, fill: 'none' }, fx);
    const pkG = el('g', {}, fx);
    const trail = [0.1, 0.18, 0.32].map((o) => { const c = el('circle', { r: 3, class: 'packet' }, pkG); c.__o = o; return c; });
    const pkGlow = el('circle', { r: 7, class: 'packet-glow', filter: blur(svg, 3) }, pkG);
    const pk = el('circle', { r: 3.5, class: 'packet' }, pkG);
    const curG = el('g', {}, fx);
    el('path', { d: 'M0 0L0 15.5L3.9 11.8L6.6 18L9.2 16.9L6.6 10.8L11.8 10.8Z', class: 'cursor', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }, curG);
    const CUR_S = ph ? 1 : 1.3;

    // the view changes: press at tc + 0.4, the page grows from tc + 0.5
    const PANELR = (v) => PANEL, PAGER = () => PAGE;
    // the nav item a page lives under: sidebar index (desktop) / bottom tab (phone); Dependencies has none (reached from a rollout, not the nav)
    // (Grow has no crumb and no nav item: owner 2026-11-28, the map runs edge to edge under the top bar, Railway's canvas)
    // (the opener is the App page's Progress tab: Apps in the nav, "Apps / checkout-api" in the crumb)
    const NAVI = { ro: 1, app: 4, env: 4, dep: -1, chg: 2 }, PTAB = { ro: 1, app: 2, env: 2, dep: -1, chg: 4 }, CRUMB = { ro: 1, app: 0, env: 0, dep: -1, chg: 2 };
    // np: no press (a chapter cut that is not a person's act): the Dependency map grows out of the rollout page's title (Railway's
    // shared-element morph) after the rollback's healthy-again hold
    // the opener: the environment path at rest; the release travels it and holds at prod's gate; the gate is pressed and the rollout page
    // opens on Gates. The wrap: the map pulls back and fades out (Grow's exit), one empty beat, then the path fades in at rest on 4.45.0
    // (tc < 0: the pre-roll; fade, no press)
    const TR = [
      ...(OPEN_PR ? [{ tc: -WRAP - 0.5, v: vChg, src: PAGE, to: PAGER, np: true, fade: true }, { tc: 0.35, v: vAppO, src: vChg.panel.rowBox, to: PAGER, np: true }]
        : [{ tc: -WRAP - 0.5, v: vAppO, src: PAGE, to: PAGER, np: true, fade: true }]),
      { tc: PROG, v: vEnv, src: vAppO.ch.tabs[1], to: PANELR },
      { tc: C.gates, v: vGates, src: vEnv.panel.gateBox, to: PAGER },
      { tc: C.can, v: vOver, src: vGates.ch.tabs[0], to: PANELR },
      { tc: C.dep, v: vDeps, src: vOver.ch.titleBox, to: PAGER, np: true }
    ];
    const VEV = [[-100, TR.length - 1], ...TR.map((r, i) => [r.tc + 0.5, i])];
    const GROW = 0.34;
    // the grow's progress: the spring up to the moment it first reaches 1, then 1 (its overshoot and the dip after it made the page's edges
    // move back against their motion as a page arrived; growR also stops each edge at its box)
    const G1 = (() => { let x = 0; while (x < 1 && spring(x) < 1) x += 1 / 2000; return x; })();
    const growP = (age) => { const x = clamp(age / GROW); return x >= G1 ? 1 : spring(x); };
    const navY = (i) => 112 + i * 38;

    // packets (root coordinates)
    const along = (a, b) => (p) => [lerp(a.x1, b.x0, p), scy];
    const PK = [...vEnv.panel.pk, ...vDeps.panel.pk];   // (staging -> prod is the wave front now)

    // =============================================================================================================== CAMERA (camera iteration)
    // A shot pushes in on the one thing a beat is about, holds while it changes, and pulls back out to show what it caused (owner 2026-12-06,
    // after Railway's canvas: "zoom in and out on some actions"). in = [t0, t1] push, out = [t2, t3] pull; the subject box is framed at
    // scale s (never above 1.5, the film's ceiling), its centre eased toward the frame's centre and clamped so the frame never shows past
    // its own edge (on the phone the subject stays whole in the frame). The surroundings dim a little while the camera is in (dim).
    // Only the world group's transform moves: nothing is laid out again, text stays vector-crisp.
    const SMAX = 1.5;
    // ?open=new (Luka 2026-12-06: "zoom to releases, show new, zoom out"): the opener pushes in on Builds as 4.46.0 lands and its NEW chip
    // appears, holds a beat, and pulls back to the card's environment rows before the Progress tab is pressed (cursor 2.15; the tab
    // and the path run 0.5 s later in this variant, see OD). Its gate
    // push-in (5.45) is dropped there: the Gates chapter pushes in on that same gate's approval 4 s later, and two push-ins on one gate
    // read as a repeat; the hold still shows at 1x (held mark, amber rings, "Held by a rule")
    // the release frame (world top-left x, y at full zoom, scale s). Desktop 1.4: the frame is 1029 x 629 of the page from the sidebar's
    // edge (56) and the gutter under the tab row (104): the whole page title, the env strip and the Builds card top to foot (232 .. 605,
    // with 4.46.0) with its left edge and a 24 px gutter; the card spans 80 .. 1416, so at any push above 1.04 its right side leaves the
    // frame: the cut (x 1085) runs through the card's empty right half, past every row's last word (NEW ends ~900) and short of its count.
    // Phone 1.08: the landing window shows the phone frame to y 747 (the tab bar's foot), so the frame is 331.5 x 692 of the page: from
    // the top bar's foot (53: the top bar leaves whole) to 744.7 (the tab bar stays whole, its labels end at 737; the cut runs in its
    // bottom padding), x 14.9 .. 346.4 (the Builds card's own edges, 16 and 342, 1-2 px inside; the Changes label ends at 345.3). The
    // full-width card caps it: at 1.098 the cuts sit exactly on the card's edges but then cut the tab bar's labels and the Changes label;
    // above that they cut the card's sides. 1.08 is the phone's real zoom (minS lets it through the wobble floor)
    const REL_FR = ph ? { x: 14.9, y: 53, s: 1.08, minS: 1.05 } : { x: SBW, y: 104, s: 1.4 };
    const SHOTS = [
      // Environments: 4.46.0 runs the connector out of staging and prod's gate holds it (pk 5.6 .. 6.1, held 6.1)
      // ?open=pr: in on the merged change's row (0.05 .. 0.45); as the App page grows out of it (0.75) the camera hands over to Builds
      // (0.75 .. 1.15, same scale) where the change lands as 4.46.0 with NEW (story 1.45, 1.6); in screen time (this shot runs on the screen clock, see prS): push 0.05 .. 0.45, merge 0.35, hold,
      // the page grows 1.4 and the camera follows it to Builds 1.4 .. 2.0, 4.46.0 lands 2.0, NEW 2.15, hold, out 3.0 .. 3.7 (cursor 3.8)
      // ?open=pr / ?open=new (Luka 2026-12-07: "no zoom on new release?", "highlighting just a part of the div looks weird. it cuts things
      // off"): one real push-in on the Builds card as 4.46.0 slides in at its top, ~0.8 s held at full zoom, then the pull-back; no dim
      // and no highlight (the row sliding in and its NEW chip carry it), the frame's cuts only on component edges and gutters (REL_FR).
      // The push is at full zoom as the row lands, so the arrival light crosses it zoomed; hold 0.8 s. ?open=pr runs on the screen
      // clock: the page grows out of the merged change's row at 1x (1.4 .. 1.74), push 1.75 .. 2.2 (4.46.0 starts to appear 2.0 with
      // the light 2.0 .. 2.65, NEW 2.15), hold, out 3.0 .. 3.5, cursor 3.75. ?open=new (story clock): push 0.55 .. 1.0 (the row and
      // its light 0.8, NEW 1.0), hold, out 1.8 .. 2.25, cursor 2.4
      OPEN_PR ? { screen: true, fr: REL_FR, in: [1.75, 2.2], out: [3.0, 3.5], s: REL_FR.s, dim: 0 } :
      OPEN_NEW ? { fr: REL_FR, in: [0.55, 1.0], out: [1.8, 2.25], s: REL_FR.s, dim: 0 } : { box: vEnv.panel.holdBox, in: [5.45, 5.9], out: [6.6, 7.05], s: ph ? 1.3 : 1.4, dim: 0.6 },
      // Gates: the three automatic gates have passed; the person approves (press 10.95); the last wire lights and the build moves (12.6)
      { box: vGates.panel.apprBox, in: [9.95, 10.4], out: [11.75, 12.25], s: ph ? 1.3 : 1.45, dim: 0.6 },
      // Rollback: HighErrorRate fails (26.7); pulling back shows the system's answer, the banner (27.5)
      // Canary: a push-in on the canary stage, the pipeline card's head, Stage 1 · 10 % and its Test step with the step's pane (smoke-test:
      // Running, Passed), no dim; it holds while the test runs and passes, out as traffic steps to 50 %. Luka 2026-12-07: "zoom to canary is
      // weird. it barely zooms in at all" (it was 1.1 on the pipeline and Health checks together): the same strength as the other moments
      // (1.5, the ceiling: at it the frame is exactly the sidebar's edge to the gutter after the pipeline card, so the Health checks card is
      // wholly out of frame; at 1.4 a slice of it peeked in, and framing both cards whole is a 1.03 push). The frame's box: the stage's rows
      // high, its right edge 4 px into that gutter. The phone has no push (its card spans the frame, so the most it could take is 1.09, the
      // barely-there zoom): the beat is the test's Running -> Passed flip, held as long as on desktop
      // (2026-12-07 sequence, see SEGT: in 16.35 .. 17.55 as traffic shifts to 10 %, a slow dolly that eases in and lands with 10 %; held
      // through 10 % and the smoke test; out 20.05 .. 20.55 as traffic steps to 50 %. The phone keeps the same beats at 1x)
      ph ? { box: vOver.panel.testBox, in: [16.35, 17.55], out: [20.05, 20.55], s: 1, dim: 0 } :
      { box: (({ x, y, w: bw, h }) => ({ x: x + bw + 4 - VW / SMAX, y, w: VW / SMAX, h }))(vOver.panel.testBox), in: [16.35, 17.55], out: [20.05, 20.55], s: SMAX, fitW: 1, dim: 0, ein: E.io },
      { box: vOver.panel.failBox, in: [26.2, 26.65], out: [27.25, 27.75], s: ph ? 1.25 : 1.45, dim: 0.6 }
    ].map((q) => {
      // the subject stays whole: the scale never exceeds what fits it (96 % of the width, 90 % of the page height); a push under 1.12
      // reads as a wobble, so there the shot is the dim alone (the phone's full-width cards)
      const fitOf = (b) => Math.min((VW * (q.fitW || 0.96)) / b.w, ((ph ? FOOT : VH) * 0.9) / b.h);
      if (q.fr) return { ...q, s: q.s < (q.fr.minS || 1.12) ? 1 : Math.min(SMAX, q.s) };
      const fit = Math.min(fitOf(q.box), q.box2 ? fitOf(q.box2) : 9), s = Math.min(SMAX, q.s, fit);
      return { ...q, s: s < (q.minS || 1.12) ? 1 : s };   // (s 1: the shot is the dim alone)
    });
    // Railway's timing (railway.com 2026-12-06: a 424 ms push that decelerates, a held beat of ~1.1 s, a ~500 ms return), without its overshoot
    function camAt(ts, u = ts) {
      for (const q of SHOTS) {
        const t = q.screen ? u : ts;
        if (t < q.in[0] || t >= q.out[1]) continue;
        const p = (q.ein || E.out)(clamp((t - q.in[0]) / (q.in[1] - q.in[0]))) * (1 - E.io(clamp((t - q.out[0]) / (q.out[1] - q.out[0]))));
        const b = q.box2 && t >= q.pan[0] ? lerpR(q.box, q.box2, E.io(clamp((t - q.pan[0]) / (q.pan[1] - q.pan[0])))) : q.box;
        if (q.fr) { const s = 1 + (q.s - 1) * p, k = q.s / (q.s - 1); return { s, tx: k * q.fr.x * (1 - s), ty: k * q.fr.y * (1 - s), p, q, d: '' }; }
        const s = 1 + (q.s - 1) * p, fx_ = b.x + b.w / 2, fy_ = b.y + b.h / 2;
        // the subject's centre goes toward the frame's centre as the camera comes in; then the frame is clamped to the world
        const cx = lerp(fx_, VW / 2, p), cy = lerp(fy_, (ph ? FOOT : VH) / 2, p);
        const tx = clamp(cx - s * fx_, VW - s * VW, 0), ty = clamp(cy - s * fy_, VH - s * VH, 0);
        return { s, tx, ty, p, q, d: q.box2 && t >= q.pan[0] ? holeD(b) : q.d };
      }
      return null;
    }
    const holeD = (b, pad = 10, r = 12) => {
      const x = b.x - pad, y = b.y - pad, w_ = b.w + 2 * pad, h = b.h + 2 * pad;
      return `M-10 -10H${VW + 10}V${VH + 10}H-10Z M${x + r} ${y}H${x + w_ - r}A${r} ${r} 0 0 1 ${x + w_} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w_ - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
    };
    SHOTS.forEach((q) => { q.d = q.box ? holeD(q.box) : ''; });
    // the rewind's amber wash: one wide band crosses the whole frame right to left (27.95 .. 28.7), the direction of going back
    const wash = sweep(world, { x: 0, y: 0, w: VW, h: VH }, 0, 'warn', -1, VW * 0.7);

    // =============================================================================================================== render(t)
    return function render(rt) {
      // the story clock (film4's times; the last WRAP seconds are the next loop's pre-roll). ?open=pr: the screen clock u runs PR_EXT s
      // longer; the story freezes twice in the opener (F1: the merged change, story 0.8, 0.55 s, before the page grows at 0.85; F2: 4.46.0 with NEW, story 1.95, 0.8 s)
      const u = rt, LN = L + PR_EXT;
      const prS = (x) => (x <= 0.8 ? x : x <= 1.35 ? 0.8 : x <= 2.5 ? x - 0.55 : x <= 3.3 ? 1.95 : x - 1.35);
      const t = u > LN - WRAP ? u - LN : PR_EXT ? prS(u) : u;
      SCR = u > LN - WRAP ? u - LN : u;
      const s = at(VEV, t), cur = TR[s.cur], prv = TR[s.prev], age = s.age;
      const gp = growP(age);
      for (const v of VIEWS) {
        if (v === cur.v) {
          // a tab switch (the panel grows from the pressed tab to the panel under the tab row): the new view's tab row shows from the first
          // frame of the grow, and the growing rect never uncovers the band between them. Before (bug, live 2026-12-06): the rect started on the
          // tab, so the new underline showed, then its top moved below the tab row and the old underline came back, then the clip snapped to
          // the page and the new one returned: Overview -> Progress -> Overview -> Progress in 0.35 s
          const tab = cur.to === PANELR && age < GROW + 0.02 && !cur.fade;
          if (tab) { const b = growR(cur.src, cur.to(), gp), y = Math.min(b.y, PANEL.y); setR(v.c.r, { x: b.x, y, w: b.w, h: b.y + b.h - y }, lerp(8, 0, clamp(gp))); setR(v.c.r2, { x: PAGE.x, y: PAGE.y, w: PAGE.w, h: PANEL.y - PAGE.y }, 0); }
          else { setR(v.c.r2, { x: 0, y: 0, w: 0, h: 0 }, 0); if (age < GROW + 0.02 && !cur.fade) setR(v.c.r, growR(cur.src, cur.to(), gp), lerp(8, 0, clamp(gp))); else setR(v.c.r, PAGE, 0); }
          op(v.g, cur.fade ? E.out(clamp(age / WRAP)) : 1); if (pagesL.lastChild !== v.g) pagesL.appendChild(v.g);
          v.ch.render(t); v.panel.render(t);
        } else if (v === prv.v && age < GROW + 0.02 && !cur.fade) { setR(v.c.r, PAGE, 0); op(v.g, 1); v.ch.render(t); v.panel.render(t); }
        else op(v.g, 0);
      }
      // the sheet's edge and the press tint
      if (age >= 0 && age < GROW + 0.1 && !cur.fade) { const b = growR(cur.src, cur.to(), gp); setR(sheet, b, lerp(8, 0, clamp(gp))); op(sheet, 0.9 * (1 - clamp(age / (GROW + 0.1)))); } else op(sheet, 0);
      const tw = TR.find((r) => !r.np && t >= r.tc && t < r.tc + 1.15);
      if (tw) {
        const a = t - tw.tc, b = tw.src;
        const pr = a >= 0.4 && a < 0.56 ? 1 - 0.04 * Math.sin(Math.PI * (a - 0.4) / 0.16) : 1;
        setR(press, { x: b.x + (b.w * (1 - pr)) / 2, y: b.y + (b.h * (1 - pr)) / 2, w: b.w * pr, h: b.h * pr }, 6);
        op(press, w(a, 0.28, 0.38) * (1 - w(a, 0.5, 0.62)));
      } else op(press, 0);
      // strip: shown on the pages that have it
      const sOn = (v) => (v.strip ? 1 : 0);
      op(stripG, cur.fade && age < WRAP ? sOn(cur.v) * E.out(clamp(age / WRAP)) : age < GROW + 0.02 ? lerp(sOn(prv.v), sOn(cur.v), clamp(gp)) : sOn(cur.v));
      for (const p of [pDev, pStg, pProd]) {
        p.marks.forEach(({ m, ev }) => { const q = at(ev, t); m(q.cur, q.age, q.prev, { t, pie: q.cur === 'chk' ? (t >= D2 ? bar2(t) : bar1(t)) : 0 }); });
        if (p.wsw) p.wsw(t);
      }
      // shell: sidebar selection, breadcrumb, phone tabs (the selection slides between nav items; it fades where a page has none)
      const ks = age < 0.4 ? spring(clamp(age / 0.35)) : 1, moving = cur.v.kind !== prv.v.kind && age < 0.4;
      if (selY) {
        const ni = NAVI[cur.v.kind], pi = NAVI[prv.v.kind];
        if (!moving) { op(selY, ni < 0 ? 0 : 1); if (ni >= 0) tr(selY, 0, navY(ni)); }
        else if (ni >= 0 && pi >= 0) { op(selY, 1); tr(selY, 0, lerp(navY(pi), navY(ni), ks)); }
        else if (ni >= 0) { op(selY, ks); tr(selY, 0, navY(ni)); } else { op(selY, 1 - ks); tr(selY, 0, navY(pi)); }
        [1, 2, 3, 4].forEach((i, j) => op(tabOn[j], moving ? (i === ni ? ks : 0) + (i === pi ? 1 - ks : 0) : i === ni ? 1 : 0));
      }
      if (pProd.here) op(pProd.here, !moving ? (cur.v.kind === 'ro' ? 1 : 0) : lerp(prv.v.kind === 'ro' ? 1 : 0, cur.v.kind === 'ro' ? 1 : 0, ks));
      crumb.forEach((n, i) => {
        const want = CRUMB[cur.v.kind] === i, was = CRUMB[prv.v.kind] === i;
        if (!moving) { op(n, want ? 1 : 0); tr(n, 0, 0); }
        else if (want) { const q = clamp((age - 0.06) / 0.3); op(n, E.out(clamp(q * 1.8))); tr(n, 0, 7 * (1 - spring(q))); }
        else if (was) { const q = clamp(age / 0.14); op(n, 1 - E.in(q)); tr(n, 0, -7 * E.in(q)); }
        else op(n, 0);
      });
      if (ptabs) ptabs.forEach((p, i) => { const on = PTAB[cur.v.kind] === i ? 1 : 0; op(p.on, on); op(p.off, 1 - on); });
      // packets and what each one reaches
      let po = 0;
      for (const [t0, t1, path, , raw] of PK) if (t >= t0 - 0.05 && t <= t1 + 0.12) {
        po = w(t, t0 - 0.05, t0 + 0.1) * (1 - w(t, t1 - 0.08, t1 + 0.04));
        const pf = raw || ((tt) => path(E.io(clamp((tt - t0) / (t1 - t0)))));
        const [px, py2] = pf(t); tr(pk, px, py2); tr(pkGlow, px, py2);
        trail.forEach((c, i) => { const [qx, qy] = pf(t - 0.018 * (3 - i)); tr(c, qx, qy, 0.7 + 0.1 * i); op(c, c.__o); });
      }
      op(pkG, po);
      for (const p of [pDev, pStg, pProd]) {
        let h = 0;
        for (const [, t1, , to] of PK) if (to === p && t >= t1 - 0.05 && t < t1 + 0.6) h = Math.max(h, Math.sin(Math.PI * clamp((t - t1 + 0.05) / 0.65)));
        if (t >= FRONT.t0 && t < FRONT.t1 + 0.6) {
          // the pill lights as the front's centre crosses its first mark (dev and staging: their dot; prod: wave 1)
          let tc = FRONT.t0; const mx = p.marks[0].cx; while (tc < FRONT.t1 && frontX(tc) < mx) tc += 1 / 120;
          if (t >= tc - 0.05 && t < tc + 0.55) h = Math.max(h, Math.sin(Math.PI * clamp((t - tc + 0.05) / 0.6)));
        }
        op(p.hit, 0.9 * h);
      }
      if (t >= FRONT.t0 && t < FRONT.t1) { op(frontB, Math.sin(Math.PI * clamp((t - FRONT.t0) / (FRONT.t1 - FRONT.t0))) ** 0.4); attr(frontB, 'transform', `translate(${frontX(t).toFixed(1)} 0)`); } else op(frontB, 0);
      // the cursor: a view change (in, press at +0.4, away) or the approval (10.15 .. 11.8)
      let cxy = null, co = 0, cs = 1;
      if (tw) {
        const a = t - tw.tc, hot = tw.src.hot, st = [hot[0] + 70, hot[1] + 80], en = [hot[0] + 46, hot[1] + 64];
        const pIn = E.io(clamp((a - 0.05) / 0.3)), pOut = E.io(clamp((a - 0.75) / 0.3));
        cxy = [lerp(lerp(st[0], hot[0], pIn), en[0], pOut), lerp(lerp(st[1], hot[1], pIn), en[1], pOut)];
        cs = a >= 0.4 && a < 0.56 ? 1 - 0.1 * Math.sin(Math.PI * (a - 0.4) / 0.16) : 1;
        co = w(a, 0, 0.12) * (1 - w(a, 0.95, 1.12));
      } else if (t >= 10.15 && t < 11.8) {
        const gb_ = vGates.panel.btn, bxy = [gb_[0] + 6, gb_[1] + 4], st = [bxy[0] + 60, bxy[1] + 90], en = [bxy[0] + 50, bxy[1] + 70];
        const pIn = E.io(clamp((t - 10.3) / 0.45)), pOut = E.io(clamp((t - 11.4) / 0.32));
        cxy = [lerp(lerp(st[0], bxy[0], pIn), en[0], pOut), lerp(lerp(st[1], bxy[1], pIn), en[1], pOut)];
        cs = t >= 10.95 && t < 11.11 ? 1 - 0.1 * Math.sin(Math.PI * clamp((t - 10.95) / 0.16)) : 1;
        co = w(t, 10.15, 10.3) * (1 - w(t, 11.5, 11.75));
      }
      if (cxy) { tr(curG, cxy[0], cxy[1], cs * CUR_S); op(curG, co); } else op(curG, 0);
      wash(clamp((t - 27.95) / 0.75));
      // the camera
      const cm = camAt(t, u > LN - WRAP ? u - LN : u);
      if (cm) { tr(world, cm.tx, cm.ty, cm.s); attr(dimL, 'd', cm.d); op(dimL, cm.q.dim * cm.p); }
      else { tr(world, 0, 0, 1); op(dimL, 0); }
    };
  }
});
