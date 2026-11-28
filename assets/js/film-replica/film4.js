/* FILM 4 (film-lab, replica v4): v3's engine and motion, drawn as THE WHOLE DASHBOARD WINDOW (owner 2026-11-28: "Railway still shows The
   dashboard. Our film now only displays maybe parts of it and looks highly modified").
   Desktop: viewBox 1440 x 900, a real 1440-wide app shown at ~0.76x in the lab's 1100 px frame (railway-motion.md §1, §13 rule 6).
   Phone: its own layout at 1:1 (358 x 720): top bar, page, the bottom tab bar, the chips under it. Never a desktop crop.
   The shell (collapsed sidebar with the product's icons, breadcrumb, avatar) stays; each chapter shows the real page:
     Release   0.0  App page (Overview, Builds): 4.46.0-46 arrives on top of Builds; dev, then staging move onto it
     Gates     7.0  the prod pill is pressed: the rollout page grows out of it on its Gates tab; gates pass; Approve is pressed
     Canary   15.0  the Overview tab is pressed: Deployment pipeline, Stage 1 -> Test -> Stage 2 -> Stage 3 -> Check
     Rollback 24.0  same page: HighErrorRate fails, "Rolled back automatically" springs in above the pipeline card, 4.45.0-45 comes back
     Fix      34.7  the app name is pressed: the App page grows out of it; 4.47.0-47 arrives and takes dev, staging, us-east-1
     All sites 41.0 the Progress tab is pressed: waves 2 and 3 take 4.47.0-47 node by node; 7 of 7
   A view change is a press (hover tint, a 4 % press) on a tab, pill or name, then the new page grows out of the pressed element's box
   (a clip that springs from that box to the page, 340 ms, with a hairline sheet edge that fades as it lands). No camera zoom, no dimming.
   Nothing reflows: every box is placed once at build; render(t) only sets transforms, opacities, path data and a few text nodes. */
/* the product's icons (flowbite-svelte-icons outline, 24 box, stroke 2) and the logo (src/lib/assets/logo-rotate-*.svg, 800 x 980) */
const F4I = {"home": "m4 12 8-8 8 8M6 10.5V19a1 1 0 0 0 1 1h3v-3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3h3a1 1 0 0 0 1-1v-8.5", "grid": "M9.143 4H4.857A.857.857 0 0 0 4 4.857v4.286c0 .473.384.857.857.857h4.286A.857.857 0 0 0 10 9.143V4.857A.857.857 0 0 0 9.143 4Zm10 0h-4.286a.857.857 0 0 0-.857.857v4.286c0 .473.384.857.857.857h4.286A.857.857 0 0 0 20 9.143V4.857A.857.857 0 0 0 19.143 4Zm-10 10H4.857a.857.857 0 0 0-.857.857v4.286c0 .473.384.857.857.857h4.286a.857.857 0 0 0 .857-.857v-4.286A.857.857 0 0 0 9.143 14Zm10 0h-4.286a.857.857 0 0 0-.857.857v4.286c0 .473.384.857.857.857h4.286a.857.857 0 0 0 .857-.857v-4.286a.857.857 0 0 0-.857-.857Z", "pr": "M6 8v8m0-8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm0 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm12 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm0 0V9a3 3 0 0 0-3-3h-3m1.5-2-2 2 2 2", "layers": "M5.005 11.19V12l6.998 4.042L19 12v-.81M5 16.15v.81L11.997 21l6.998-4.042v-.81M12.003 3 5.005 7.042l6.998 4.042L19 7.042 12.003 3Z", "rocket": "m10.051 8.102-3.778.322-1.994 1.994a.94.94 0 0 0 .533 1.6l2.698.316m8.39 1.617-.322 3.78-1.994 1.994a.94.94 0 0 1-1.595-.533l-.4-2.652m8.166-11.174a1.366 1.366 0 0 0-1.12-1.12c-1.616-.279-4.906-.623-6.38.853-1.671 1.672-5.211 8.015-6.31 10.023a.932.932 0 0 0 .162 1.111l.828.835.833.832a.932.932 0 0 0 1.111.163c2.008-1.102 8.35-4.642 10.021-6.312 1.475-1.478 1.133-4.77.855-6.385Zm-2.961 3.722a1.88 1.88 0 1 1-3.76 0 1.88 1.88 0 0 1 3.76 0Z", "clock": "M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z", "search": "m21 21-3.5-3.5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z", "star": "M11.083 5.104c.35-.8 1.485-.8 1.834 0l1.752 4.022a1 1 0 0 0 .84.597l4.463.342c.9.069 1.255 1.2.556 1.771l-3.33 2.723a1 1 0 0 0-.337 1.016l1.03 4.119c.214.858-.71 1.552-1.474 1.106l-3.913-2.281a1 1 0 0 0-1.008 0L7.583 20.8c-.764.446-1.688-.248-1.474-1.106l1.03-4.119A1 1 0 0 0 6.8 14.56l-3.33-2.723c-.698-.571-.342-1.702.557-1.771l4.462-.342a1 1 0 0 0 .84-.597l1.753-4.022Z", "code": "m8 8-4 4 4 4m8 0 4-4-4-4m-2-3-4 14", "cols": "M4 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5Zm16 14a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2ZM4 13a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6Zm16-2a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6Z", "hist": "M12 8v4l3 3M3.22302 14C4.13247 18.008 7.71683 21 12 21c4.9706 0 9-4.0294 9-9 0-4.97056-4.0294-9-9-9-3.72916 0-6.92858 2.26806-8.29409 5.5M7 9H3V5", "share": "M7.926 10.898 15 7.727m-7.074 5.39L15 16.29M8 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm12 5.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm0-11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z", "term": "m8 9 3 3-3 3m5 0h3M4 19h16a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1Z", "dbl": "m7 16 4-4-4-4m6 8 4-4-4-4", "moon": "M12 21a9 9 0 0 1-.5-17.986V3c-.354.966-.5 1.911-.5 3a9 9 0 0 0 9 9c.239 0 .254.018.488 0A9.004 9.004 0 0 1 12 21Z", "cal": "M4 10h16m-8-3V4M7 7V4m10 3V4M5 20h14a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1Zm3-7h.01v.01H8V13Zm4 0h.01v.01H12V13Zm4 0h.01v.01H16V13Zm-8 4h.01v.01H8V17Zm4 0h.01v.01H12V17Zm4 0h.01v.01H16V17Z", "user": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0 0a8.949 8.949 0 0 0 4.951-1.488A3.987 3.987 0 0 0 13 16h-2a3.987 3.987 0 0 0-3.951 3.512A8.948 8.948 0 0 0 12 21Zm3-11a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z", "angle": "m9 5 7 7-7 7", "logoHat": "M 132.662 368.503 Q 50.228 344.358 29.785 358.215 C 9.341 372.072 9.296 386.23 12.638 399.366 C 15.981 412.502 94.029 498.64 396.713 495.385 C 699.398 492.13 785.47 418.128 787.646 399.366 C 789.822 380.604 781.975 367.728 763.642 358.215 Q 745.308 348.702 664.194 368.503 L 664.194 169.607 Q 641.217 14.789 396.713 15.291 Q 152.21 15.794 132.662 169.607 L 132.662 368.503 Z", "logoFace": "M 677.911 738.861 C 676.561 798.182 610.792 968.417 396.713 965.19 C 182.634 961.964 122.726 804.633 122.374 738.861 Q 122.022 673.088 122.395 487.914 C 181.19 506.207 268.935 520.763 396.713 519.389 C 527.329 517.985 617.608 503.406 677.924 485.749 Q 679.261 679.54 677.911 738.861 Z", "logoGear": "M 215.315 603.094 L 215.474 603.311 L 225.391 616.899 L 219.059 624.508 Q 214.186 630.632 203.191 651.11 L 187.782 648.778 L 187.605 648.751 C 184.875 657.939 183.405 667.52 183.232 677.103 L 183.232 677.103 L 183.408 677.13 L 198.806 679.539 Q 203.025 702.406 205.913 709.662 L 205.913 709.662 L 209.654 718.848 L 196.251 728.738 C 194.871 729.749 210.421 751.658 213.148 752.079 L 213.148 752.079 L 226.727 742.149 L 234.347 748.483 Q 240.473 753.358 260.947 764.362 L 258.606 779.758 L 258.579 779.935 C 267.725 782.705 277.386 784.196 286.942 784.31 L 286.942 784.31 L 286.969 784.134 L 289.376 768.747 Q 312.244 764.517 319.501 761.63 L 319.501 761.63 L 328.687 757.888 L 338.574 771.302 C 340.751 771.638 347.004 766.615 348.276 765.756 C 348.276 765.756 361.905 754.404 361.905 754.404 L 361.905 754.404 L 351.988 740.815 L 358.321 733.195 Q 363.194 727.073 374.2 706.595 L 389.597 708.936 L 389.774 708.964 C 392.542 699.825 394.041 690.16 394.147 680.611 L 394.147 680.611 L 393.971 680.584 L 378.586 678.166 Q 374.357 655.302 371.468 648.041 L 371.468 648.041 L 367.725 638.866 L 381.13 628.966 L 364.243 605.637 L 364.243 605.637 L 350.654 615.555 L 343.032 609.232 Q 337.021 604.235 316.432 593.353 L 318.775 577.945 L 318.801 577.779 C 309.636 575.004 300.005 573.554 290.439 573.393 L 290.439 573.393 L 290.412 573.57 L 288.003 588.967 Q 265.139 593.186 257.88 596.074 L 257.88 596.074 L 248.703 599.828 L 238.805 586.412 C 237.231 584.264 217.224 601.292 215.315 603.094 L 215.315 603.094 Z M 304.876 615.687 C 336.458 623.61 357.431 654.983 353.381 687.157 C 348.861 723.078 314.458 748.782 278.758 743.275 C 276.617 742.944 274.469 742.561 272.366 742.034 C 248.097 735.957 229.126 715.277 224.553 690.793 C 215.992 644.963 259.443 604.183 304.876 615.687 L 304.876 615.687 Z"};
FR.def('film4', {
  L: 48.5, still: 48.2,
  chapters: [{ name: 'Release', t0: 0 }, { name: 'Gates', t0: 7.0 }, { name: 'Canary', t0: 15.0 }, { name: 'Rollback', t0: 24.0 }, { name: 'Fix', t0: 34.7 }, { name: 'All sites', t0: 41.0 }],
  label: 'The Kuberik dashboard delivering checkout-api: 4.46.0-46 is released and reaches dev and staging, passes the prod gates and a canary in us-east-1, fails its HighErrorRate health check and is rolled back automatically to 4.45.0-45; the fix 4.47.0-47 is released and rolls out to all seven places',
  vb: (ph) => (ph ? [358, 790] : [1440, 880]),
  build(svg, ph, K) {
    const { T, mark, swap, at, blur, tr, op, attr, txt, width, clamp, pop, spring, lerp } = K;
    const { el, E, w } = VG;
    const L = 48.5;
    const C = { rel: 0, gates: 7.0, can: 15.0, rb: 24.0, fix: 34.7, all: 41.0 };
    const D1 = 24.0, H1 = [24.8, 25.6], F = 26.7, B = 27.5, A2 = 28.7, D2 = 29.6, H2 = [30.2, 30.7, 31.2], OK = 31.9, BAKE = 300;
    const bar1 = (t) => clamp((t - D1) / 5.0), bar2 = (t) => clamp((t - D2) / (OK - D2));
    const REL = 1.6, FIXREL = C.fix + 1.6;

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
    const pat = el('pattern', { id: 'f4-dots', width: 16, height: 16, patternUnits: 'userSpaceOnUse' }, defs);
    el('circle', { cx: 2, cy: 2, r: 0.9, class: 'dot' }, pat);
    const icon = (p, k, x, y, s = 16, cls = 'f4-ic') => el('path', { d: F4I[k], class: cls, transform: `translate(${x} ${y}) scale(${(s / 24).toFixed(4)})` }, p);
    const rect = (p, x, y, w_, h, cls, rx = 0) => el('rect', { x, y, width: w_, height: h, rx, class: cls }, p);
    const line = (p, x1, y1, x2, y2, cls = 'div') => el('path', { d: `M${x1} ${y1}L${x2} ${y2}`, class: cls, 'stroke-width': 1 }, p);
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

    // ---- ground
    rect(svg, 0, 0, VW, VH, 'ground');
    const pagesL = el('g', {}, svg);

    // =============================================================================================================== CHROME
    // tabs row + title row of a page. kind 'app' (Overview | Progress) or 'ro' (Overview | History | Gates | Logs)
    const TABS = { app: [['Overview', 'cols'], ['Progress', 'dbl']], ro: [['Overview', 'cols'], ['History', 'hist'], ['Gates', 'share'], ['Logs', 'term']] };
    function chrome(p, kind, active) {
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
      // the title row
      const gs = ph ? 24 : 28, gy = TY - gs / 2;
      const glyph = el('g', {}, g);
      rect(glyph, X0 + 0.5, gy + 0.5, gs - 1, gs - 1, 'f4-glyph', 6);
      T(glyph, X0 + gs / 2, gy + gs / 2 + 4, 'CH', { fs: ph ? 10 : 11, fw: 700, cls: 'f4-glyph-t', anchor: 'middle' });
      const tl = T(g, X0 + gs + 10, TY + (ph ? 6.5 : 8.5), 'checkout-api', { fs: ph ? 18 : 24, fw: 600 }); tl.style.letterSpacing = '-0.02em';
      let x2 = X0 + gs + 10 + width(tl);
      const titleBox = { x: X0 - 6, y: TY - 20, w: x2 - X0 + 12, h: 40, hot: [X0 + gs / 2 + 2, TY + 2] };
      const VERS = ['4.47.0-47', '4.46.0-46', '4.45.0-45'];
      let verSw = null, bdgSw = null;
      // the product's page header on both pages: glyph, name, star, "/ <version>", the state chip; on a rollout page the version and the
      // chip follow the replay (the place's own build and state); the env and tier live in the breadcrumb
      if (!ph) { icon(g, 'star', x2 + 10, TY - 9, 18, 'f4-ic'); x2 += 38; T(g, x2, TY + 8, '/', { fs: 20, cls: 'sb' }); x2 += 16; }
      const vs = VERS.map((s) => T(el('g', {}, g), ph ? X1 : x2, TY + (ph ? 5 : 7.5), s, { fs: ph ? 14 : 20, fw: 500, mono: true, anchor: ph ? 'end' : 'start' }).parentNode);
      const bx = x2 + width(vs[0].firstChild) + 12;
      if (kind === 'app') {
        // the Progress view is still on screen across the loop wrap (0 .. 0.84 s): its events start with its chapter, so it holds the end state
        const isProg = active === 1;
        verSw = swap(vs, isProg ? [[38.95, 0]] : [[0, 2], [38.95, 0]], 8);
        if (!ph) {
          const bd = [tag(g, bx, TY - 10, 'DEPLOYED', 'ok'), tag(g, bx, TY - 10, 'DEPLOYING', 'act')];
          bdgSw = swap(bd, isProg ? [[41.8, 1], [45.2, 0]] : [[0, 0], [38.95, 1], [39.8, 0], [41.8, 1], [45.2, 0]], 5);
        }
      } else {
        verSw = swap(vs, [[0, 2], [12.6, 1], [A2, 2], [38.95, 0]], 8);
        if (!ph) {
          const bd = [['DEPLOYED', 'ok'], ['DEPLOYING', 'act'], ['CHECKING', 'prog'], ['FAILED', 'bad']].map(([s, k]) => tag(g, bx, TY - 10, s, k));
          bdgSw = swap(bd, [[0, 0], [12.6, 1], [D1, 2], [F + 0.15, 3], [A2, 1], [D2, 2], [OK + 0.05, 0], [38.95, 1], [39.8, 0]], 5);
        }
      }
      return { g, tabs, titleBox, render: (t) => { verSw(t); if (bdgSw) bdgSw(t); } };
    }

    // a card: border, header (icon, title, right count)
    function cardHead(p, y, title, ic) {
      const HD = 47;   // Card.svelte: min-height 47 at every width, px-4, icon h-4, gap-2, t-card-title 14/600, rounded-md (8)
      const c = el('rect', { x: X0 + 0.5, y: y + 0.5, width: CW - 1, height: 100, rx: 8, class: 'card', 'stroke-width': 1 }, p);
      icon(p, ic, X0 + 16, y + HD / 2 - 8, 16, 'f4-ic-mu');
      T(p, X0 + 40, y + HD / 2 + 5, title, { fs: 14, fw: 600 });
      line(p, X0 + 1, y + HD + 0.5, X1 - 1, y + HD + 0.5);
      return { c, HD };
    }
    // the Card's right-aligned rollup (t-ui-sm 12/500, one tone): "<n> <suffix>", the number rolls; neutral ink while counting,
    // the product's state green once it is complete (okLast)
    function count(p, y, HD, nums, suffix, ev, okLast = false) {
      const by = y + HD / 2 + 4, rx = X1 - 16, last = nums.length - 1;
      const sufs = ['mu', 'okf'].map((c) => T(el('g', {}, p), rx, by, suffix, { fs: 12, fw: 500, cls: c, anchor: 'end' }));
      const ns = nums.map((s, i) => T(el('g', {}, p), rx - width(sufs[0]) - 4, by, s, { fs: 12, fw: 500, cls: okLast && i === last ? 'okf' : 'mu', anchor: 'end' }).parentNode);
      const sw = swap(ns, ev, 6);
      return (t) => { sw(t); const done = okLast && at(ev, t).cur === last; op(sufs[0].parentNode, done ? 0 : 1); op(sufs[1].parentNode, done ? 1 : 0); };
    }
    const rowsBox = (p, x, y0, w_, n, rh) => {
      el('rect', { x: x + 0.5, y: y0 + 0.5, width: w_ - 1, height: rh * n - 1, rx: 8, class: 'inner', 'stroke-width': 1 }, p);
      const c = clipOf(); setR(c.r, { x: x + 1, y: y0 + 1, w: w_ - 2, h: rh * n - 2 }, 7.5);
      const clip = el('g', { 'clip-path': c.url }, p);
      for (let i = 1; i < n; i++) line(p, x + 1, y0 + rh * i + 0.5, x + w_ - 1, y0 + rh * i + 0.5);
      return clip;
    };

    // =============================================================================================================== BUILDS (App page, Overview)
    function buildsPanel(p) {
      const g = el('g', {}, p);
      const { c: card, HD } = cardHead(g, PY, 'Builds', 'code');
      const cnt = count(g, PY, HD, ['7 of 7', '0 of 7', '1 of 7', '2 of 7', '3 of 7'], ph ? 'on the newest' : 'places on the newest build',
        [[0, 0], [REL, 1], [3.9, 2], [5.8, 3], [C.fix, 1], [37.5, 2], [38.4, 3], [39.8, 4]]);
      const BR = ph ? 40 : 44, ER = ph ? 30 : 32, top = PY + HD + 6;
      const rc = clipOf(); const rows = el('g', { 'clip-path': rc.url }, g);
      const BUILDS = { b47: ['4.47.0-47', '#113 Retry Apple Pay tokens on timeout'], b46: ['4.46.0-46', '#112 Add Apple Pay to checkout'], b45: ['4.45.0-45', '#108 Show saved cards first'] };
      const BMARK = { b47: [[0, 'wait'], [37.5, 'dot']], b46: [[0, 'wait'], [3.9, 'dot'], [C.fix, 'wait']], b45: [[-100, 'dot']] };
      const NEWON = { b47: [[0, 1]], b46: [[0, 1], [C.fix, 0]], b45: [[0, 0]] };
      const items = {};
      for (const id of Object.keys(BUILDS)) {
        const r = el('g', {}, rows); const [ver, pr] = BUILDS[id];
        const fl = rect(r, X0, 0, CW, BR, 'row-ok'); op(fl, 0);
        const m = mark(svg, r, X0 + (ph ? 18 : 24), BR / 2, { r: 7 });
        const vn = T(r, X0 + (ph ? 34 : 44), BR / 2 + 5, ver, { fs: 14, fw: 500, mono: true });
        let nx = X0 + (ph ? 34 : 44) + width(vn) + 10;
        if (!ph) { const pn = T(r, X0 + 150, BR / 2 + 5, pr, { fs: 14 }); nx = X0 + 150 + width(pn) + 10; }
        const nw = tag(r, nx, BR / 2 - 10, 'NEW', 'ok');
        let rb = null;
        if (id === 'b46') rb = T(r, X1 - (ph ? 14 : 20), BR / 2 + 4.5, 'Rolled back', { fs: 13, cls: 'badf', anchor: 'end' });
        items[id] = { r, fl, m, nw, rb, h: BR, kind: 'b', id };
      }
      const ENV = [['dev', 'DEV', 'dev'], ['stg', 'STAGING', 'stg'], ['use1', 'us-east-1'], ['euw1', 'eu-west-1'], ['use2', 'us-east-2'], ['aps2', 'ap-southeast-2'], ['euc1', 'eu-central-1']];
      const WEV = { dev: [[0, 0], [3.0, 1], [3.9, 0], [C.fix, 0], [37.05, 1], [37.5, 0]], stg: [[0, 0], [4.85, 1], [5.8, 0], [C.fix, 0], [37.95, 1], [38.4, 0]], use1: [[0, 0], [38.95, 1], [39.8, 0]] };
      for (const [id, a, k] of ENV) {
        const r = el('g', {}, rows);
        const fl = rect(r, X0, 0, CW, ER, 'row-ok'); op(fl, 0);
        const m = mark(svg, r, X0 + (ph ? 40 : 52), ER / 2, { r: 6 });
        if (k) tag(r, X0 + (ph ? 54 : 68), ER / 2 - 10, a, k); else place(r, X0 + (ph ? 54 : 68), ER / 2 - 10, a);
        const wx = ph ? X1 - 14 : X0 + 360;
        const ws = ['Healthy', 'Deploying'].map((s, j) => T(el('g', {}, r), wx, ER / 2 + 4.5, s, { fs: 13, fw: j ? 500 : 400, cls: j ? 'actf' : 'fg', anchor: ph ? 'end' : 'start' }).parentNode);
        const ev = WEV[id] || [[-100, 0]];
        items[id] = { r, fl, m, sw: swap(ws, ev, 6), ev: ev.map(([t, s]) => [t, s ? 'dep' : 'dot']), h: ER, kind: 'e' };
      }
      const all = ['dev', 'stg', 'use1', 'euw1', 'use2', 'aps2', 'euc1'];
      const lay = (spec) => {
        const ys = {}; let y = top;
        for (const [b, envs] of spec) { ys[b] = y; y += BR; for (const e of envs) { ys[e] = y; y += ER; } }
        return { ys, h: y + 8 - PY };
      };
      const BL = [[0, [['b45', all]], 1], [REL, [['b46', []], ['b45', all]]], [3.0, [['b46', ['dev']], ['b45', all.slice(1)]]], [4.85, [['b46', ['dev', 'stg']], ['b45', all.slice(2)]]],
        [C.fix, [['b46', []], ['b45', all]], 1], [FIXREL, [['b47', []], ['b46', []], ['b45', all]]], [37.05, [['b47', ['dev']], ['b46', []], ['b45', all.slice(1)]]],
        [37.95, [['b47', ['dev', 'stg']], ['b46', []], ['b45', all.slice(2)]]], [38.95, [['b47', ['dev', 'stg', 'use1']], ['b46', []], ['b45', all.slice(3)]]]]
        .map(([t, s, snap]) => [t, { L: lay(s), snap: !!snap }]);
      g.from = [X0 + (ph ? 18 : 24), top + BR / 2];  // the newest build's mark (a packet leaves it)
      g.render = (t) => {
        cnt(t);
        const { cur, prev, age } = at(BL, t);
        const p_ = cur.snap ? 1 : spring(clamp(age / 0.5)), pa = cur.snap ? 1 : clamp(age / 0.25);
        const h = cur.snap ? cur.L.h : lerp(prev.L.h, cur.L.h, p_);
        attr(card, 'height', (h - 1).toFixed(2)); setR(rc.r, { x: X0 + 1, y: PY + HD + 1, w: CW - 2, h: h - HD - 2 }, 0);
        for (const id of Object.keys(items)) {
          const it = items[id], yc = cur.L.ys[id], yp = prev.L.ys[id];
          if (yc != null && (yp != null || cur.snap)) { op(it.r, 1); tr(it.r, 0, cur.snap ? yc : lerp(yp, yc, p_)); }
          else if (yc != null) { op(it.r, E.out(pa)); tr(it.r, 0, yc - 8 * (1 - spring(clamp(age / 0.45)))); }
          else if (yp != null && !cur.snap && age < 0.16) { op(it.r, 1 - E.in(clamp(age / 0.14))); tr(it.r, 0, yp); }
          else { op(it.r, 0); continue; }
          if (it.kind === 'b') {
            const s = at(BMARK[id], t); it.m(s.cur, s.age, s.prev, { t });
            op(it.nw, at(NEWON[id], t).cur);
            if (it.rb) op(it.rb, t >= C.fix ? 1 : 0);
            // a new build lands: its row flashes once
            op(it.fl, yc != null && yp == null && !cur.snap ? flashA(age - 0.1) : 0);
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
      // the target
      const ty0 = tyc - th / 2;
      el('rect', { x: tx + 0.5, y: ty0 + 0.5, width: tw - 1, height: th - 1, rx: 10, class: 'card', 'stroke-width': 1 }, g);
      const tm = mark(svg, g, tx + 22, ty0 + (ph ? 22 : 26), { r: 7 });
      T(g, tx + 38, ty0 + (ph ? 27 : 31), 'checkout-api', { fs: ph ? 15 : 16, fw: 600 });
      if (!ph) place(g, tx + 38, ty0 + 44, 'us-east-1');
      const ry = ty0 + (ph ? 58 : 96);
      const rn = T(g, tx + 38, ry, 'runs', { fs: 13, cls: 'mu' });
      const tv = ['4.46.0-46', '4.45.0-45'].map((s) => T(el('g', {}, g), tx + 38 + width(rn) + 6, ry + 1, s, { fs: ph ? 16 : 22, fw: 500, mono: true }).parentNode);
      const tvSw = swap(tv, [[0, 1], [12.6, 0]], 8);
      const TEV = [[0, 'pend'], [12.6, 'dep']];
      g.render = (t) => {
        cnt(t); tvSw(t);
        rows.forEach((r) => { const s = at(r.ev, t); r.m(s.cur, s.age, s.prev, { t }); });
        for (const [n, tp] of wires) attr(n, 'stroke-dashoffset', (1 - w(t, tp + 0.05, tp + 0.45, 'out')).toFixed(3));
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
      const { c: card, HD } = cardHead(cardG, PY, 'Deployment pipeline', 'cols');
      // the header's icon is the pipeline's state mark (the product draws a spinner there)
      const hm = mark(svg, cardG, X0 + 24, PY + HD / 2, { r: 7 });
      cardG.querySelectorAll('path.f4-ic-mu').forEach((n) => n.remove());
      const cnt = count(cardG, PY, HD, ['1/6', '2/6', '3/6', '4/6', '5/6', '6/6'], 'steps', [[0, 0], [17.0, 1], [18.6, 2], [20.4, 3], [22.0, 4], [OK, 5]], true);
      const HEV = [[0, 'dep'], [D1, 'chk'], [F + 0.08, 'bad'], [A2 + 0.05, 'dep'], [D2, 'chk'], [OK, 'ok']];
      const ch = ph ? 47 + 68 + 22 + 36 + 3 * 40 + 16 : 348; attr(card, 'height', ch - 1);
      const S = [['Started', ''], ['Stage 1', '10%'], ['Test', 'smoke-test'], ['Stage 2', '50%'], ['Stage 3', '100%'], ['Check', '']];
      const SEV = [[[-100, 'ok']], [[0, 'wait'], [15.6, 'dep'], [17.0, 'ok']], [[0, 'wait'], [17.4, 'dep'], [18.6, 'ok']], [[0, 'wait'], [19.0, 'dep'], [20.4, 'ok']], [[0, 'wait'], [20.8, 'dep'], [22.0, 'ok']],
        [[0, 'wait'], [22.0, 'pend'], [D1, 'chk'], [F + 0.08, 'bad'], [A2 + 0.05, 'dep'], [D2, 'chk'], [OK, 'ok']]];
      const SEGT = [15.6, 17.4, 19.0, 20.8, 22.0];
      const ACT = [[0, 1], [17.4, 2], [19.0, 3], [20.8, 4], [22.0, 5]];
      const pie = (t) => (t >= D2 ? bar2(t) : bar1(t));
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
          const cy = y0 + RH * i + RH / 2, m = mark(svg, cardG, mx, cy);
          const nn = T(cardG, mx + 22, cy + 5, n, { fs: 14, fw: 500 });
          if (sub) T(cardG, mx + 22 + width(nn) + 6, cy + 4.5, `· ${sub}`, { fs: 13, cls: 'mu' });
          return { m, ev: SEV[i], cy };
        });
        PX = X0 + LW + 32; PW = X1 - 32 - PX; py0 = y0;
      } else {
        const y0 = PY + HD, my = y0 + 26, xs = S.map((_, i) => X0 + (CW * (i + 0.5)) / 6);
        selR = rect(cardG, 0, y0 + 6, 52, 56, 'f4-sel', 8);
        segs = SEGT.map((_, i) => {
          line(cardG, xs[i] + 11, my + 0.5, xs[i + 1] - 11, my + 0.5, 'wire');
          return rect(cardG, xs[i] + 11, my - 0.25, 0, 1.5, 'fill-ok');
        });
        steps = S.map(([n, sub], i) => {
          const m = mark(svg, cardG, xs[i], my);
          T(cardG, xs[i], my + 26, i === 0 || i === 5 ? n : i === 2 ? 'Test' : sub, { fs: 11, fw: 500, cls: 'mu', anchor: 'middle' });
          return { m, ev: SEV[i], cx: xs[i] };
        });
        line(cardG, X0 + 1, y0 + 68.5, X1 - 1, y0 + 68.5);
        PX = X0 + 14; PW = CW - 28; py0 = y0 + 68;
      }
      // the right pane (desktop) / the pane under the stepper (phone): the active step's detail
      let titleSw = null;
      if (!ph) {
        const tn = ['Stage 1 · 10%', 'Test · smoke-test', 'Stage 2 · 50%', 'Stage 3 · 100%', 'Final check'].map((s) => T(el('g', {}, cardG), PX, py0 + 40, s, { fs: 16, fw: 600 }).parentNode);
        titleSw = swap(tn, ACT.map(([t, i]) => [t, i - 1]), 7);
      }
      const stageP = el('g', {}, cardG), checkP = el('g', {}, cardG);
      // stage pane: the traffic on the new build
      {
        const ty = py0 + (ph ? 30 : 82);
        T(stageP, PX, ty, 'Traffic on 4.46.0-46', { fs: 13, cls: 'mu' });
        const pc = ['0%', '10%', '50%', '100%'].map((s) => T(el('g', {}, stageP), PX + PW, ty, s, { fs: 14, fw: 600, anchor: 'end' }).parentNode);
        stageP.pcSw = swap(pc, [[0, 0], [15.9, 1], [19.4, 2], [21.2, 3]], 6);
        rect(stageP, PX, ty + 12, PW, 6, 'track', 3);
        const c = clipOf(); setR(c.r, { x: PX, y: ty + 12, w: PW, h: 6 }, 3);
        stageP.bf = rect(el('g', { 'clip-path': c.url }, stageP), PX, ty + 12, PW, 6, 'fill-act');
        {
          const sy = ty + (ph ? 46 : 52);
          T(stageP, PX, sy, 'smoke-test', { fs: 13, cls: 'mu' });
          const sw = ['Waiting', 'Running', 'Passed'].map((s, j) => T(el('g', {}, stageP), PX + PW, sy, s, { fs: 13, fw: 500, cls: ['sb', 'actf', 'okf'][j], anchor: 'end' }).parentNode);
          stageP.smSw = swap(sw, [[0, 0], [17.4, 1], [18.6, 2]], 6);
        }
      }
      const traffic = (t) => (t < 15.6 ? 0 : t < 19.0 ? 0.1 * E.out(clamp((t - 15.6) / 0.6)) : t < 20.8 ? 0.1 + 0.4 * E.out(clamp((t - 19.0) / 0.8)) : 0.5 + 0.5 * E.out(clamp((t - 20.8) / 0.8)));
      // check pane: Check timer (mark + timer) and its bar, then Health checks
      const ROW = ph ? 40 : 48;
      const cky = py0 + (ph ? 22 : 74);
      const chkMark = mark(svg, checkP, PX + 8, cky);
      T(checkP, PX + 26, cky + 5, 'Check timer', { fs: 14, fw: 600 });
      const ofT = T(checkP, PX + PW, cky + 5, '/ 5m', { fs: 13, cls: 'sb', anchor: 'end', mono: true });
      const timer = T(checkP, PX + PW - width(ofT) - 7, cky + 5, '0m 0s', { fs: 13, fw: 500, anchor: 'end', mono: true });
      const BX = PX + 26, BW = PX + PW - BX, bby = cky + 16;
      rect(checkP, BX, bby, BW, 4, 'track', 2);
      const bc = clipOf(); setR(bc.r, { x: BX, y: bby, w: BW, h: 4 }, 2);
      const fills = ['fill-prog', 'fill-bad', 'fill-ok'].map((c) => rect(el('g', { 'clip-path': bc.url }, checkP), BX, bby, BW, 4, c));
      const hy = ph ? cky + 36 : cky + 56;
      if (!ph) T(checkP, PX, hy, 'Health checks', { fs: 14, fw: 600 });
      const boxY = ph ? hy : hy + 12;
      const clip = rowsBox(checkP, PX, boxY, PW, 3, ROW);
      const CH = [['checkout-api', 'Kustomization', [[0, 'pend'], [H1[0], 'ok'], [A2 + 0.1, 'pend'], [H2[0], 'ok']]],
        ['HighLatency', 'Prometheus alert', [[0, 'pend'], [H1[1], 'ok'], [A2 + 0.16, 'pend'], [H2[1], 'ok']]],
        ['HighErrorRate', 'Prometheus alert', [[0, 'pend'], [F, 'bad'], [A2 + 0.22, 'pend'], [H2[2], 'ok']]]];
      const RIX = { pend: 0, ok: 1, bad: 2 };
      const hrows = CH.map(([name, kind, ev], i) => {
        const y0 = boxY + ROW * i, cy = y0 + ROW / 2;
        const fl = rect(clip, PX, y0, PW, ROW, 'row-ok'); op(fl, 0);
        const red = rect(clip, PX, y0, PW, ROW, 'row-bad'); op(red, 0);
        const m = mark(svg, checkP, PX + 22, cy);
        T(checkP, PX + 42, cy + 5, name, { fs: 14, fw: 500 });
        if (!ph) T(checkP, PX + Math.round(PW * 0.46), cy + 4.5, kind, { fs: 13, cls: 'mu' });
        const ws = ['Pending', 'Healthy', 'Failed'].map((s, j) => T(el('g', {}, checkP), PX + PW - 16, cy + 4.5, s, { fs: 13, fw: 500, cls: ['progf', 'okf', 'badf'][j], anchor: 'end' }).parentNode);
        return { fl, red, m, ev, sw: swap(ws, ev.map(([t, s]) => [t, RIX[s]]), 6) };
      });
      // the banner: Banner.svelte as it ships (warning face, the undo disc, title + "Details ›", the struck old -> new chips and the failed
      // check, "Deploy anyway" right-aligned; on the phone Details sits at the title row's end and the button is a full-width 44 row)
      const bnG = el('g', {}, g);
      const bnShadow = rect(bnG, X0 + 10, PY + 14, CW - 20, BH - 18, 'shd', 8); bnShadow.setAttribute('filter', blur(svg, 10));
      const bnBody = el('g', {}, bnG);
      el('rect', { x: X0 + 0.5, y: PY + 0.5, width: CW - 1, height: BH - 1, rx: 8, class: 'bn', 'stroke-width': 1 }, bnBody);
      const pad = ph ? 13 : 17, discC = [X0 + pad + 12, ph ? PY + 25 : PY + BH / 2];
      const disc = el('g', {}, bnBody); el('circle', { r: 12, class: 'f4-bn-disc' }, disc);
      const glyph = el('g', {}, disc);
      el('path', { d: 'M3 9h13a5 5 0 0 1 0 10H7M3 9l4-4M3 9l4 4', class: 'f4-bn-g', transform: 'translate(-7 -7) scale(0.5833)', 'stroke-width': 3.4 }, glyph);
      const btx = X0 + pad + 36, ty1 = ph ? PY + 30 : PY + 35;
      const bnTitle = T(el('g', {}, bnBody), btx, ty1, 'Rolled back automatically', { fs: 16, fw: 600 });
      const detG = el('g', {}, bnBody);
      {
        const dx = ph ? X1 - pad - 16 : btx + width(bnTitle) + 12;
        const dn = T(detG, dx, ty1 - 1, 'Details', { fs: 12, fw: 500, cls: 'mu', anchor: ph ? 'end' : 'start' });
        icon(detG, 'angle', ph ? dx + 3 : dx + width(dn) + 3, ty1 - 11, 12, 'f4-ic-mu');
      }
      const r2 = ph ? PY + 39 : PY + 43;
      const bchip = (x0, s, cls = 'fg') => {
        const cg = el('g', {}, bnBody);
        const r = el('rect', { x: x0 + 0.5, y: r2 + 0.5, height: 19, rx: 4, class: 'bn-chip', 'stroke-width': 1 }, cg);
        const n = T(cg, x0 + 6, r2 + 14, s, { fs: 12, cls, mono: true }); const cw = width(n) + 12; attr(r, 'width', (cw - 1).toFixed(2));
        return { g: cg, w: cw };
      };
      const c1 = bchip(btx, '4.46.0-46', 'mu');
      const strike = el('path', { d: `M${btx + 6} ${r2 + 10.5}H${btx + c1.w - 6}`, class: 'bn-strike' }, c1.g);
      const arX = btx + c1.w + 8;
      const arG = el('g', {}, bnBody); el('path', { d: `M${arX} ${r2 + 10}h11M${arX + 7} ${r2 + 6}l4 4-4 4`, class: 'bn-arrow' }, arG);
      const c2 = bchip(arX + 22, '4.45.0-45');
      const failG = el('g', {}, bnBody);
      const [fx, fy] = ph ? [btx, PY + 79] : [arX + 22 + c2.w + 12, r2 + 14];
      const fn = T(failG, fx, fy, 'HighErrorRate', { fs: 13, cls: 'fg', mono: true });
      T(failG, fx + width(fn) + 5, fy, 'failed', { fs: 14, cls: 'mu' });
      // the action: Banner's secondary button (surface, line-strong, radius 6, 14/500), 32 tall at its desktop column, 44 full-width on the phone
      const actG = el('g', {}, bnBody);
      {
        const bw = ph ? CW - 2 * pad : 129, bh = ph ? 44 : 32, bxx = ph ? X0 + pad : X1 - pad - bw, byy = ph ? PY + 93 : PY + (BH - bh) / 2;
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
        attr(strike, 'stroke-dasharray', `${(c1.w - 12) * w(bAge, 0.62, 0.9, 'out')} 999`);
        cnt(t);
        // header mark, steps, the selection
        let bp, fi;
        if (t >= OK) { bp = 1; fi = 2; } else if (t >= D2) { bp = bar2(t); fi = 0; }
        else if (t >= A2 + 0.05) { bp = bar1(F) * (1 - E.io(clamp((t - A2 - 0.05) / 0.3))); fi = 1; }
        else if (t >= F) { bp = bar1(F); fi = 1; } else { bp = bar1(t); fi = 0; }
        { const s = at(HEV, t); hm(s.cur, s.age, s.prev, { t, pie: bp }); }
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
        // the panes swap when Check becomes the active step
        const inCheck = a.cur === 5, sa = a.cur === 5 ? a.age : 9;
        if (inCheck) { op(checkP, E.out(clamp((sa - 0.12) / 0.24))); tr(checkP, 0, 10 * (1 - spring(clamp((sa - 0.12) / 0.45)))); op(stageP, sa < 0.18 ? 1 - E.in(sa / 0.18) : 0); tr(stageP, 0, -8 * E.in(clamp(sa / 0.18))); }
        else { op(checkP, 0); op(stageP, 1); tr(stageP, 0, 0); }
        stageP.pcSw(t); if (stageP.smSw) stageP.smSw(t);
        attr(stageP.bf, 'width', (PW * traffic(t)).toFixed(2));
        // the check pane (the rollback clip)
        const cs = at(SEV[5], t);
        chkMark(cs.cur === 'wait' ? 'pend' : cs.cur, cs.age, cs.prev, { pie: bp, t });
        fills.forEach((n, i) => { op(n, i === fi ? 1 : 0); attr(n, 'width', Math.max(0, BW * bp).toFixed(2)); });
        const secs = t < D1 ? 0 : t >= OK ? BAKE : fi === 1 && t < A2 + 0.05 ? Math.round(bar1(F) * BAKE) : t >= A2 + 0.05 && t < D2 ? 0 : Math.round(bp * BAKE);
        txt(timer, `${Math.floor(secs / 60)}m ${secs % 60}s`);
        hrows.forEach((r, i) => {
          const s = at(r.ev, t); r.m(s.cur, s.age, s.prev, { t }); r.sw(t); okFlash(r.fl, s);
          const redIn = i === 2 && t >= F && t < A2 + 0.2 ? E.out(clamp((t - F) / 0.25)) : i === 2 && t >= A2 + 0.2 && t < A2 + 0.6 ? 1 - E.io((t - A2 - 0.2) / 0.4) : 0;
          op(r.red, redIn * 0.75);
        });
      };
      return g;
    }

    // =============================================================================================================== PROGRESS (App page, Progress tab)
    function progPanel(p) {
      const g = el('g', {}, p);
      const y = ph ? scy - 14 : scy - 20;
      const { c: card, HD } = cardHead(g, y, 'Progress', 'dbl');
      const cnt = count(g, y, HD, ['3 of 7', '5 of 7', '7 of 7'], ph ? 'on 4.47.0-47' : 'places on 4.47.0-47', [[C.all, 0], [43.1, 1], [45.2, 2]], true);
      const N = [['dev', 'dev', null, 0, 0], ['stg', 'staging', null, 1, 0], ['use1', 'us-east-1', null, 2, 0], ['euw1', 'eu-west-1', [42.25, 43.0], 3, 0], ['use2', 'us-east-2', [42.4, 43.15], 3, 1],
        ['aps2', 'ap-southeast-2', [43.6, 45.0], 4, 0], ['euc1', 'eu-central-1', [43.75, 45.15], 4, 1]];
      const nodes = {};
      g.hits = [];
      if (!ph) {
        const ix = X0 + 20, iy = y + HD + 20, iw = CW - 40, ih = 268;
        el('rect', { x: ix + 0.5, y: iy + 0.5, width: iw - 1, height: ih - 1, rx: 8, class: 'f4-graph', 'stroke-width': 1 }, g);
        el('rect', { x: ix + 1, y: iy + 1, width: iw - 2, height: ih - 2, rx: 7.5, fill: 'url(#f4-dots)' }, g);
        attr(card, 'height', (iy + ih + 20 - y - 1).toFixed(2));
        const NW = 216, NH = 64, pitchX = 256, pitchY = 80, cx0 = ix + 24, ny0 = iy + 88;
        const colX = (c) => cx0 + c * pitchX;
        tag(g, colX(0), iy + 20, 'DEV', 'dev'); tag(g, colX(1), iy + 20, 'STAGING', 'stg'); tag(g, colX(2), iy + 20, 'PROD', 'prod');
        [2, 3, 4].forEach((c, i) => T(g, colX(c) + 2, iy + 66, `Wave ${i + 1}`, { fs: 12, fw: 500, cls: 'mu' }));
        // wires: column to column at row 0, elbows down to row 1
        const mid = (r) => ny0 + r * pitchY + NH / 2;
        for (let c = 0; c < 4; c++) {
          const x1 = colX(c) + NW, x2 = colX(c + 1);
          el('path', { d: `M${x1} ${mid(0)}H${x2}`, class: 'wire', 'stroke-width': 1.25 }, g);
          if (c >= 2) { const xm = (x1 + x2) / 2, r = 8; el('path', { d: `M${xm - r} ${mid(0)}Q${xm} ${mid(0)} ${xm} ${mid(0) + r}V${mid(1) - r}Q${xm} ${mid(1)} ${xm + r} ${mid(1)}H${x2}`, class: 'wire', 'stroke-width': 1.25, fill: 'none' }, g); }
        }
        for (const [id, name, tt, c, r] of N) {
          const x0 = colX(c), y0 = ny0 + r * pitchY;
          const ng = el('g', {}, g);
          el('rect', { x: x0 + 0.5, y: y0 + 0.5, width: NW - 1, height: NH - 1, rx: 8, class: 'card', 'stroke-width': 1 }, ng);
          const hit = el('rect', { x: x0 + 0.5, y: y0 + 0.5, width: NW - 1, height: NH - 1, rx: 8, class: 'pill-hit', filter: blur(svg, 2.5) }, ng); op(hit, 0);
          const m = mark(svg, ng, x0 + 20, y0 + 25, { r: 7 });
          T(ng, x0 + 36, y0 + 30, name, { fs: 14, fw: 600 });
          const ws = ['Not reached', 'Deploying', 'Deployed'].map((s, j) => T(el('g', {}, ng), x0 + 36, y0 + 49, s, { fs: 13, fw: j === 1 ? 500 : 400, cls: ['sb', 'actf', 'mu'][j] }).parentNode);
          const ev = tt ? [[C.all, 'wait'], [tt[0], 'dep'], [tt[1], 'ok']] : [[-100, 'ok']];
          nodes[id] = { m, ev, sw: swap(ws, tt ? [[C.all, 0], [tt[0], 1], [tt[1], 2]] : [[-100, 2]], 6), hit, tt, x0, y0 };
          if (tt) g.hits.push([hit, tt[0]]);
        }
        // packets: wave to wave along the wires (end at the node's edge)
        const pth = (d) => { const n = el('path', { d, fill: 'none', stroke: 'none' }, g); const len = n.getTotalLength(); return (q) => { const pt = n.getPointAtLength(len * q); return [pt.x, pt.y]; }; };
        const xA = colX(2) + NW, xB = colX(3), xm = (xA + xB) / 2, xC = colX(3) + NW, xD = colX(4), xm2 = (xC + xD) / 2;
        g.pk = [[41.85, 42.25, pth(`M${xA} ${mid(0)}H${xB}`)], [41.95, 42.4, pth(`M${xA} ${mid(0)}H${xm - 8}Q${xm} ${mid(0)} ${xm} ${mid(0) + 8}V${mid(1) - 8}Q${xm} ${mid(1)} ${xm + 8} ${mid(1)}H${xB}`)],
          [43.1, 43.6, pth(`M${xC} ${mid(0)}H${xD}`)], [43.25, 43.75, pth(`M${xC} ${mid(0)}H${xm2 - 8}Q${xm2} ${mid(0)} ${xm2} ${mid(0) + 8}V${mid(1) - 8}Q${xm2} ${mid(1)} ${xm2 + 8} ${mid(1)}H${xD}`)]];
      } else {
        const R2 = 40, y0 = y + HD + 12;
        const clip = rowsBox(g, X0 + 12, y0, CW - 24, 7, R2);
        attr(card, 'height', (y0 + 7 * R2 + 12 - y - 1).toFixed(2));
        const LBL = ['DEV', 'STAGING', 'Wave 1', 'Wave 2', null, 'Wave 3', null];
        N.forEach(([id, name, tt], i) => {
          const cy = y0 + R2 * i + R2 / 2;
          const fl = rect(clip, X0, y0 + R2 * i, CW, R2, 'row-ok'); op(fl, 0);
          if (LBL[i]) T(g, X0 + 26, cy + 4, LBL[i], { fs: 11, fw: 600, cls: 'sb' });
          const m = mark(svg, g, X0 + 100, cy, { r: 7 });
          T(g, X0 + 116, cy + 5, name, { fs: 14, fw: 500 });
          const ws = ['Not reached', 'Deploying', 'Deployed'].map((s, j) => T(el('g', {}, g), X1 - 28, cy + 4.5, s, { fs: 13, fw: 500, cls: ['sb', 'actf', 'okf'][j], anchor: 'end' }).parentNode);
          const ev = tt ? [[C.all, 'wait'], [tt[0], 'dep'], [tt[1], 'ok']] : [[-100, 'ok']];
          nodes[id] = { m, ev, sw: swap(ws, tt ? [[C.all, 0], [tt[0], 1], [tt[1], 2]] : [[-100, 2]], 6), fl };
        });
        g.pk = [];
      }
      g.render = (t) => {
        cnt(t);
        for (const id of Object.keys(nodes)) {
          const n = nodes[id], s = at(n.ev, t); n.m(s.cur, s.age, s.prev, { t }); n.sw(t);
          if (n.fl) okFlash(n.fl, s);
        }
        for (const [hit, ta] of g.hits) op(hit, t >= ta - 0.05 && t < ta + 0.6 ? 0.9 * Math.sin(Math.PI * clamp((t - ta + 0.05) / 0.65)) : 0);
      };
      return g;
    }

    // =============================================================================================================== VIEWS
    function view(kind, active, panelFn) {
      const c = clipOf(); const g = el('g', { 'clip-path': c.url }, pagesL);
      rect(g, PAGE.x, PAGE.y, PAGE.w, PAGE.h, 'ground');
      const ch = chrome(g, kind, active);
      const panel = panelFn(g);
      return { g, c, ch, panel, kind, strip: panelFn !== progPanel };
    }
    const vAppO = view('app', 0, buildsPanel), vProg = view('app', 1, progPanel), vGates = view('ro', 2, gatesPanel), vOver = view('ro', 0, overPanel);
    const VIEWS = [vAppO, vProg, vGates, vOver];

    // =============================================================================================================== ENV STRIP (shared, over the pages)
    const stripG = el('g', {}, svg);
    // the env pills are links (the product's 28 px pill, radius 6); an env without the newest build says "1 build behind" (behind.ts: a
    // build that failed is not counted, so it is 1 in the Fix chapter too); on a rollout page the prod pill is "here": neutral (surface,
    // line-strong), state hue only; the tier hue lives in the breadcrumb's PROD chip
    const PH_ = 28, py = scy - PH_ / 2, GAP = ph ? 18 : 40;
    const SW = ['Deployed', 'Deploying', '1 build behind'], SWC = ['mu', 'actf', 'sb'], SIX = { dot: 0, dep: 1, wait: 2 };
    const PW_ = ['Deployed', '1 build behind', 'Deploying', 'Checking', 'Failed'], PWC = ['okf', 'sb', 'actf', 'progf', 'badf'];
    const PWEV = [[0, 0], [REL, 1], [12.6, 2], [D1, 3], [F + 0.15, 4], [A2, 2], [D2, 3], [OK + 0.05, 0], [FIXREL, 1], [38.95, 2], [39.8, 0], [41.8, 2], [45.2, 0]];
    let sx = X0;
    const hitF = blur(svg, 2.5);
    const pill = (name, ev, prod = false) => {
      const g = el('g', {}, stripG), x0 = sx;
      const r = el('rect', { x: x0 + 0.5, y: py + 0.5, height: PH_ - 1, rx: 6, class: 'fr-pill', 'stroke-width': 1 }, g);
      const here = prod ? el('rect', { x: x0 + 0.5, y: py + 0.5, height: PH_ - 1, rx: 6, class: 'f4-here', 'stroke-width': 1 }, g) : null;
      const n = T(g, x0 + 11, scy + 4.5, name, { fs: 13, fw: 500 });
      const marks = [];
      let cx = x0 + 11 + width(n) + 14;
      for (const e of ev) { marks.push({ m: mark(svg, g, cx, scy), ev: e, cx }); cx += prod ? 17 : 0; }
      cx = prod ? cx - 17 + 4.25 : cx + 8;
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
    const wire = () => { el('path', { d: `M${sx} ${scy + 0.5}H${sx + GAP}`, class: 'wire', 'stroke-width': 1 }, stripG); sx += GAP; };
    const DEV = [[0, 'dot'], [REL, 'wait'], [3.0, 'dep'], [3.9, 'dot'], [FIXREL, 'wait'], [37.05, 'dep'], [37.5, 'dot']];
    const STG = [[0, 'dot'], [REL, 'wait'], [4.85, 'dep'], [5.8, 'dot'], [FIXREL, 'wait'], [37.95, 'dep'], [38.4, 'dot']];
    const W1 = [[0, 'dot'], [REL, 'wait'], [12.6, 'dep'], [D1, 'chk'], [F + 0.15, 'bad'], [A2, 'dep'], [D2, 'chk'], [OK + 0.05, 'dot'], [FIXREL, 'wait'], [38.95, 'dep'], [39.8, 'dot']];
    const W2 = [[0, 'dot'], [REL, 'wait'], [41.8, 'dep'], [43.1, 'dot']], W3 = [[0, 'dot'], [REL, 'wait'], [43.6, 'dep'], [45.2, 'dot']];
    const pDev = pill('dev', [DEV]); wire();
    const pStg = pill('staging', [STG]); wire();
    const pProd = pill('prod', [W1, W2, W3], true);
    if (!ph) {
      T(stripG, X1 - 14, scy + 4, 'All environments', { fs: 12, fw: 500, anchor: 'end' });
      icon(stripG, 'angle', X1 - 12, scy - 6, 12, 'f4-ic-fg');
    }

    // =============================================================================================================== SHELL
    const shell = el('g', {}, svg);
    const NAV = ['home', 'grid', 'pr', 'layers', 'rocket', 'clock'];
    let selY = null, tabOn = null;
    const logo = (p, x, y, s) => {
      const g = el('g', { transform: `translate(${x} ${y}) scale(${(s / 980).toFixed(5)})` }, p);
      el('path', { d: F4I.logoHat, fill: 'url(#f4-lg)' }, g); el('path', { d: F4I.logoFace, fill: 'url(#f4-lg)' }, g);
      for (const dx of [0, 236.62]) { const e = el('g', { transform: `translate(${dx} 0)` }, g); el('path', { d: F4I.logoGear, class: 'f4-eye' }, e); el('circle', { cx: 288.69, cy: 678.85, r: 36, class: 'f4-eye' }, e); }
    };
    { const lg = el('linearGradient', { id: 'f4-lg', x1: '95%', y1: '0%', x2: '5%', y2: '100%' }, defs); el('stop', { offset: '30%', 'stop-color': 'rgb(0,201,181)' }, lg); el('stop', { offset: '100%', 'stop-color': 'rgb(0,178,194)' }, lg); }
    if (!ph) {
      rect(shell, 0, 0, SBW, VH, 'ground'); line(shell, SBW - 0.5, 0, SBW - 0.5, VH);
      logo(shell, 28 - 9.8, 14, 24);
      rect(shell, 12.5, 60.5, 31, 35, 'f4-search', 6); icon(shell, 'search', 20, 70, 16, 'f4-ic');
      selY = rect(shell, 12, 0, 32, 36, 'f4-sel', 6);
      NAV.forEach((k, i) => icon(shell, k, 20, 112 + i * 38 + 10, 16, 'f4-ic'));
      tabOn = [1, 4].map((i) => icon(shell, NAV[i], 20, 112 + i * 38 + 10, 16, 'f4-ic-fg'));
      line(shell, 0, VH - 132.5, SBW - 1, VH - 132.5);
      T(shell, 28, VH - 100, 'UTC', { fs: 12, fw: 500, cls: 'sb', anchor: 'middle' });
      icon(shell, 'moon', 20, VH - 82, 16, 'f4-ic'); icon(shell, 'dbl', 20, VH - 46, 16, 'f4-ic');
    }
    // top bar: breadcrumb, avatar
    rect(shell, SBW, 0, VW - SBW, TBH, 'ground'); line(shell, SBW, TBH + 0.5, VW, TBH + 0.5);
    if (ph) logo(shell, 16, 14, 24);
    // the breadcrumb: Apps / checkout-api, or Rollouts / checkout-api / <the rollout> + its PROD chip (the tier hue lives here)
    const crumb = ['Apps', 'Rollouts'].map((s, i) => {
      const cg = el('g', {}, shell), x = ph ? 50 : X0;
      const a = T(cg, x, 31, s, { fs: 14, fw: 500, cls: 'mu' });
      T(cg, x + width(a) + 8, 31, '/', { fs: 14, cls: 'sb' });
      const n = T(cg, x + width(a) + 22, 31, 'checkout-api', { fs: 14, fw: 500 });
      if (i === 1) {
        let x2 = x + width(a) + 22 + width(n) + 8;
        if (!ph) { T(cg, x2, 31, '/', { fs: 14, cls: 'sb' }); const r = T(cg, x2 + 14, 31, 'checkout-api-us-east-1', { fs: 14, cls: 'mu' }); x2 += 14 + width(r) + 8; }
        tag(cg, x2, 16, 'PROD', 'prod');
      }
      return cg;
    });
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
    const fx = el('g', {}, svg);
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
    const TR = [
      { tc: 0, v: vAppO, src: vProg.ch.tabs[0], to: PANELR },
      { tc: 7.0, v: vGates, src: pProd.box, to: PAGER },
      { tc: 15.0, v: vOver, src: vGates.ch.tabs[0], to: PANELR },
      { tc: 34.7, v: vAppO, src: vOver.ch.titleBox, to: PAGER },
      { tc: 41.0, v: vProg, src: vAppO.ch.tabs[1], to: PANELR }
    ];
    const VEV = TR.map((r, i) => [r.tc + 0.5, i]);
    const GROW = 0.34;
    const KIND = (v) => (v.kind === 'app' ? 1 : 0);   // 0 = Rollouts, 1 = Apps
    const navY = (k) => 112 + (k ? 4 : 1) * 38;

    // packets (root coordinates)
    const gx = ph ? 8 : (SBW + X0) / 2;
    const up = (from, to) => {
      const [sx0, sy] = from, r = 8;
      const n = el('path', { d: `M${sx0} ${sy}H${gx + r}Q${gx} ${sy} ${gx} ${sy - r}V${scy + r}Q${gx} ${scy} ${gx + r} ${scy}H${to.x0}`, fill: 'none', stroke: 'none' }, fx);
      const len = n.getTotalLength();
      return (p) => { const q = n.getPointAtLength(len * p); return [q.x, q.y]; };
    };
    const along = (a, b) => (p) => [lerp(a.x1, b.x0, p), scy];
    const PK = [[2.4, 3.0, up(vAppO.panel.from, pDev), pDev], [4.3, 4.85, along(pDev, pStg), pStg], [12.05, 12.6, along(pStg, pProd), pProd],
      [36.6, 37.05, up(vAppO.panel.from, pDev), pDev], [37.6, 37.95, along(pDev, pStg), pStg], [38.5, 38.95, along(pStg, pProd), pProd],
      ...vProg.panel.pk.map(([a, b, f]) => [a, b, f, null])];

    // =============================================================================================================== render(t)
    return function render(t) {
      const s = at(VEV, t), cur = TR[s.cur], prv = TR[s.prev], age = s.age;
      const gp = spring(clamp(age / GROW));
      for (const v of VIEWS) {
        if (v === cur.v) {
          if (age < GROW + 0.02) setR(v.c.r, lerpR(cur.src, cur.to(), gp), lerp(8, 0, clamp(gp)));
          else setR(v.c.r, PAGE, 0);
          op(v.g, 1); if (pagesL.lastChild !== v.g) pagesL.appendChild(v.g);
          v.ch.render(t); v.panel.render(t);
        } else if (v === prv.v && age < GROW + 0.02) { setR(v.c.r, PAGE, 0); op(v.g, 1); v.ch.render(t); v.panel.render(t); }
        else op(v.g, 0);
      }
      // the sheet's edge and the press tint
      if (age >= 0 && age < GROW + 0.1) { const b = lerpR(cur.src, cur.to(), gp); setR(sheet, b, lerp(8, 0, clamp(gp))); op(sheet, 0.9 * (1 - clamp(age / (GROW + 0.1)))); } else op(sheet, 0);
      const tw = TR.find((r) => t >= r.tc && t < r.tc + 1.15);
      if (tw) {
        const a = t - tw.tc, b = tw.src;
        const pr = a >= 0.4 && a < 0.56 ? 1 - 0.04 * Math.sin(Math.PI * (a - 0.4) / 0.16) : 1;
        setR(press, { x: b.x + (b.w * (1 - pr)) / 2, y: b.y + (b.h * (1 - pr)) / 2, w: b.w * pr, h: b.h * pr }, 6);
        op(press, w(a, 0.28, 0.38) * (1 - w(a, 0.5, 0.62)));
      } else op(press, 0);
      // strip: shown on the pages that have it
      const sOn = (v) => (v.strip ? 1 : 0);
      op(stripG, age < GROW + 0.02 ? lerp(sOn(prv.v), sOn(cur.v), clamp(gp)) : sOn(cur.v));
      for (const p of [pDev, pStg, pProd]) {
        p.marks.forEach(({ m, ev }) => { const q = at(ev, t); m(q.cur, q.age, q.prev, { t, pie: q.cur === 'chk' ? (t >= D2 ? bar2(t) : bar1(t)) : 0 }); });
        if (p.wsw) p.wsw(t);
      }
      // shell: sidebar selection, breadcrumb, phone tabs
      const k = KIND(cur.v), kp = KIND(prv.v), ks = age < 0.4 ? spring(clamp(age / 0.35)) : 1;
      if (selY) { tr(selY, 0, lerp(navY(kp), navY(k), ks)); op(tabOn[0], k ? 1 - ks : ks); op(tabOn[1], k ? ks : 1 - ks); if (k === kp) { op(tabOn[0], k ? 0 : 1); op(tabOn[1], k ? 1 : 0); } }
      if (pProd.here) op(pProd.here, k === kp || age >= 0.4 ? 1 - k : lerp(1 - kp, 1 - k, ks));
      crumb.forEach((n, i) => {
        const want = i === 0 ? k : 1 - k, was = i === 0 ? kp : 1 - kp;
        if (k === kp || age >= 0.4) { op(n, want); tr(n, 0, 0); }
        else if (want) { const q = clamp((age - 0.06) / 0.3); op(n, E.out(clamp(q * 1.8))); tr(n, 0, 7 * (1 - spring(q))); }
        else if (was) { const q = clamp(age / 0.14); op(n, 1 - E.in(q)); tr(n, 0, -7 * E.in(q)); }
      });
      if (ptabs) ptabs.forEach((p, i) => { const on = (i === 2 && k) || (i === 1 && !k) ? 1 : 0; op(p.on, on); op(p.off, 1 - on); });
      // packets and what each one reaches
      let po = 0;
      for (const [t0, t1, path] of PK) if (t >= t0 - 0.05 && t <= t1 + 0.12) {
        po = w(t, t0 - 0.05, t0 + 0.1) * (1 - w(t, t1 - 0.08, t1 + 0.04));
        const pf = (tt) => path(E.io(clamp((tt - t0) / (t1 - t0))));
        const [px, py2] = pf(t); tr(pk, px, py2); tr(pkGlow, px, py2);
        trail.forEach((c, i) => { const [qx, qy] = pf(t - 0.018 * (3 - i)); tr(c, qx, qy, 0.7 + 0.1 * i); op(c, c.__o); });
      }
      op(pkG, po);
      for (const p of [pDev, pStg, pProd]) {
        let h = 0;
        for (const [, t1, , to] of PK) if (to === p && t >= t1 - 0.05 && t < t1 + 0.6) h = Math.max(h, Math.sin(Math.PI * clamp((t - t1 + 0.05) / 0.65)));
        op(p.hit, 0.9 * h);
      }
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
    };
  }
});
