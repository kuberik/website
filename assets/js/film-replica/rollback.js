/* CHAPTER: AUTOMATIC ROLLBACK (film-lab, first replica chapter). ONE card: checkout-api's rollout in prod us-east-1 (wave 1), the chapter right
   after the canary passed. Story (coordinator, final 2026-11-28):
     0.15  the next build's packet runs along the env strip into wave 1; the previous loop's banner leaves; the checks go Pending
     1.90  the Check bakes, its timer runs
     2.70  checkout-api (Kustomization) becomes healthy; 3.50 HighLatency becomes healthy
     4.60  HighErrorRate crosses its threshold and fails (red pulse); the bake fails
     5.40  "Rolled back automatically" springs in directly above the Health checks (4.46.0-46 -> 4.45.0-45 · HighErrorRate failed);
           nothing else on the card moves
     6.60  4.45.0-45 deploys (the version rolls); the checks go Pending; 7.5 the bake; 8.1 / 8.6 / 9.1 each becomes healthy
     9.80  the bake passes; hold to 12.6, then the next build arrives (the loop never shows an empty frame)
   Waves 2 and 3 never got 4.46.0-46: quiet "behind" rings in the strip. The parts (card, strip, packet, banner, marks, swap) are the kit the
   later chapters (Release, Gates, Canary, Fix, All sites) reuse. */
FR.def('rollback', {
  L: 12.6, still: 12.5,
  label: 'The checkout-api rollout in prod us-east-1: version 4.46.0-46 bakes; two health checks become healthy, HighErrorRate fails, and Kuberik rolls back to 4.45.0-45 on its own; its checks run again and become healthy',
  vb: (ph) => (ph ? [358, 560] : [960, 560]),
  build(svg, ph, K) {
    const { T, mark, swap, at, clipRect, blur, tr, op, attr, txt, width, clamp, pop, spring, lerp } = K;
    const { el, E, w } = VG;
    const L = 12.6;
    const [VW, VH] = ph ? [358, 560] : [960, 560];
    // ---- timeline
    const P1 = [0.15, 1.0], A1 = 1.0, D1 = 1.9, H1 = [2.7, 3.5], F = 4.6, B = 5.4, A2 = 6.6, D2 = 7.5, H2 = [8.1, 8.6, 9.1], OK = 9.8;
    const BAKE = 300;                                   // the bake window, 5 minutes
    const bar1 = (t) => clamp((t - D1) / 5.0), bar2 = (t) => clamp((t - D2) / (OK - D2));
    const wrapAge = (t, a) => (t >= a ? t - a : t + L - a);

    // ---- geometry (card-local units; the card is the whole film)
    const CW = ph ? 342 : 760, CX = (VW - CW) / 2, CY = ph ? 12 : 24, pad = ph ? 16 : 24;
    const HH = ph ? 76 : 64;                            // header
    const SY = HH, SH = ph ? 60 : 68, scy = SY + SH / 2;  // env strip band and its centre line
    const CKY = SY + SH + (ph ? 12 : 16);               // the Check row (top)
    const BY = CKY + 52 + (ph ? 10 : 12);               // the banner's slot: directly above the Health checks
    const BH = ph ? 92 : 70, SHIFT = BH + (ph ? 14 : 16); // banner height; what it pushes the Health checks down by
    const GY = BY;                                      // the Health checks group (top, without the banner)
    const ROW = ph ? 46 : 48, NROW = 3;
    const IY = 28;                                      // inner box top inside the group
    const GH = IY + ROW * NROW;
    const H0 = GY + GH + pad;

    // ---- ground: the Progress tab's dot field, painted once
    const d = svg.querySelector('defs') || el('defs', {}, svg);
    const pat = el('pattern', { id: 'fr-dots', width: 16, height: 16, patternUnits: 'userSpaceOnUse' }, d);
    el('circle', { cx: 2, cy: 2, r: 0.9, class: 'dot' }, pat);
    el('rect', { x: 0, y: 0, width: VW, height: VH, class: 'ground' }, svg);
    el('rect', { x: 0, y: 0, width: VW, height: VH, fill: 'url(#fr-dots)', opacity: 0.8 }, svg);

    // ---- the card (its height springs when the banner enters: designed, the only box that resizes)
    const root = el('g', {}, svg); tr(root, CX, CY);
    const sa = el('rect', { x: 14, y: 16, width: CW - 28, rx: 10, class: 'shd', filter: blur(svg, 16) }, root);
    sa.style.opacity = 'var(--f-shd-a)';
    const sb = el('rect', { x: 0, y: 1, width: CW, rx: 10, class: 'shd', filter: blur(svg, 1) }, root);
    sb.style.opacity = 'var(--f-shd-b)';
    const card = el('rect', { x: 0.5, y: 0.5, width: CW - 1, rx: 9.5, class: 'card', 'stroke-width': 1 }, root);
    const setH = (h) => { attr(card, 'height', (h - 1).toFixed(2)); attr(sb, 'height', h.toFixed(2)); attr(sa, 'height', Math.max(4, h - 26).toFixed(2)); };

    // ---- header: checkout-api · PROD · us-east-1, the version on the right (it rolls)
    const hdr = el('g', {}, root);
    const title = T(hdr, pad, ph ? 31 : 39, 'checkout-api', { fs: ph ? 18 : 20, fw: 600 });
    title.style.letterSpacing = '-0.018em';
    const chip = (p, x, y, s) => {
      const g = el('g', {}, p);
      const r = el('rect', { x: x + 0.5, y: y + 0.5, height: 19, rx: 4, class: 'chip-prod', 'stroke-width': 1 }, g);
      const n = T(g, x + 7, y + 14, s, { fs: 11, fw: 600, cls: 'prodf' }); n.style.letterSpacing = '0.06em';
      const cw = width(n) + 14; attr(r, 'width', (cw - 1).toFixed(2)); return cw;
    };
    let hx, hy;
    if (ph) { hx = pad; hy = 42; } else { hx = pad + width(title) + 14; hy = 25; }
    const pw = chip(hdr, hx, hy, 'PROD');
    T(hdr, hx + pw + 10, hy + 15, 'us-east-1', { fs: ph ? 13 : 14, fw: 500, cls: 'mu' });
    const verG = el('g', { 'clip-path': clipRect(svg, CW - pad - 140, ph ? 12 : 18, 140, ph ? 28 : 32) }, hdr);
    const vers = ['4.46.0-46', '4.45.0-45'].map((s) => T(el('g', {}, verG), CW - pad, ph ? 31 : 39, s, { fs: ph ? 14 : 16, fw: 500, cls: 'fg', anchor: 'end', mono: true }));
    const verSwap = swap(vers.map((n) => n.parentNode), [[A1, 0], [A2, 1]], ph ? 16 : 18);
    el('path', { d: `M0 ${HH + 0.5}H${CW}`, class: 'div', 'stroke-width': 1 }, root);

    // ---- env strip: dev · staging · prod (wave 1, wave 2); the phone keeps staging and prod
    const strip = el('g', {}, root);
    const PH_ = 30, py = scy - PH_ / 2;
    const pills = [];
    let x = pad;
    const plain = (name, word) => {
      const g = el('g', {}, strip);
      const r = el('rect', { x, y: py, height: PH_, rx: 6, class: 'pill' }, g);
      const n = T(g, x + 11, scy + 4.5, name, { fs: 13, fw: 500 });
      let cx = x + 11 + width(n) + 10;
      el('circle', { cx: cx + 3, cy: scy, r: 3, class: 'mk-dot' }, g);
      const dotX = cx + 3; cx += 6;
      if (word) { const m = T(g, cx + 8, scy + 4.5, word, { fs: 13, fw: 400, cls: 'mu' }); cx += 8 + width(m); }
      const pw_ = cx + 11 - x; attr(r, 'width', pw_.toFixed(2));
      pills.push({ x, w: pw_, dotX }); x += pw_;
      return { dotX };
    };
    const wire = (x1, x2) => el('path', { d: `M${x1} ${scy + 0.5}H${x2}`, class: 'wire', 'stroke-width': 1 }, strip);
    const GAP = ph ? 18 : 22;
    let from;
    if (!ph) { plain('dev', 'Deployed'); wire(x, x + GAP); x += GAP; }
    from = plain('staging', ph ? null : 'Deployed');
    const pStart = x;                                   // the packet leaves staging's pill at its right edge
    wire(x, x + GAP); x += GAP;
    // prod: wave 1's done dot, wave 2's mark, the word
    const prodX = x, prodG = el('g', {}, strip);
    const prodR = el('rect', { x: x + 0.5, y: py + 0.5, height: PH_ - 1, rx: 6, class: 'pill-prod', 'stroke-width': 1 }, prodG);
    const pn = T(prodG, x + 11, scy + 4.5, 'prod', { fs: 13, fw: 500 });
    // wave 1 (us-east-1, this card) carries the state; waves 2 and 3 never got 4.46.0-46: quiet "behind" rings on 4.45.0-45 throughout
    const wX = x + 11 + width(pn) + 14;
    const wm = mark(svg, prodG, wX, scy);
    for (const dx of [17, 30]) el('circle', { cx: wX + dx, cy: scy, r: 4.25, class: 'mk-wait' }, prodG);
    const WORDS = ['Deploying', 'Checking', 'Failed', 'Deployed'], WCLS = ['actf', 'progf', 'badf', 'okf'];
    const wx = wX + 30 + 4.25 + 9;
    const envWords = WORDS.map((s, i) => T(el('g', {}, prodG), wx, scy + 4.5, s, { fs: 13, fw: 500, cls: WCLS[i] }));
    const ww = Math.max(...envWords.map(width));
    attr(prodR, 'width', (wx + ww + 11 - x - 1).toFixed(2));
    const WEV = [[A1, 'dep'], [D1, 'chk'], [F + 0.15, 'bad'], [A2, 'dep'], [D2, 'chk'], [OK + 0.05, 'dot']];
    const WIX = { dep: 0, chk: 1, bad: 2, dot: 3 };
    const envSwap = swap(envWords.map((n) => n.parentNode), WEV.map(([t, s]) => [t, WIX[s]]), 6);
    el('path', { d: `M0 ${SY + SH + 0.5}H${CW}`, class: 'div', 'stroke-width': 1 }, root);

    // ---- the Check row and the Health checks list (one group; the banner pushes it down)
    const ck = el('g', {}, root); tr(ck, 0, CKY);
    const chkMark = mark(svg, ck, pad + 8, 18);
    T(ck, pad + 26, 23, 'Check', { fs: 15, fw: 600 });
    const of = T(ck, CW - pad, 23, '/ 5m', { fs: 13, fw: 400, cls: 'sb', anchor: 'end', mono: true });
    const timer = T(ck, CW - pad - width(of) - 7, 23, '0m 0s', { fs: 13, fw: 500, cls: 'fg', anchor: 'end', mono: true });
    const BX = pad + 26, BW = CW - pad - BX;
    el('rect', { x: BX, y: 38, width: BW, height: 4, rx: 2, class: 'track' }, ck);
    const barC = el('g', { 'clip-path': clipRect(svg, BX, 38, BW, 4, 2) }, ck);
    const grp = el('g', {}, root);
    const fills = ['fill-prog', 'fill-bad', 'fill-ok'].map((c) => el('rect', { x: BX, y: 38, width: BW, height: 4, class: c }, barC));
    T(grp, pad, IY - 12, 'Health checks', { fs: 14, fw: 600 });
    const IX = pad, IW = CW - 2 * pad;
    el('rect', { x: IX + 0.5, y: IY + 0.5, width: IW - 1, height: ROW * NROW - 1, rx: 8, class: 'inner', 'stroke-width': 1 }, grp);
    const rowsC = el('g', { 'clip-path': clipRect(svg, IX + 1, IY + 1, IW - 2, ROW * NROW - 2, 7.5) }, grp);
    const CHECKS = [
      ['checkout-api', 'Kustomization', [[A1 + 0.1, 'pend'], [H1[0], 'ok'], [A2 + 0.1, 'pend'], [H2[0], 'ok']]],
      ['HighLatency', 'Prometheus alert', [[A1 + 0.16, 'pend'], [H1[1], 'ok'], [A2 + 0.16, 'pend'], [H2[1], 'ok']]],
      ['HighErrorRate', 'Prometheus alert', [[A1 + 0.22, 'pend'], [F, 'bad'], [A2 + 0.22, 'pend'], [H2[2], 'ok']]]
    ];
    const RWORDS = ['Pending', 'Healthy', 'Failed'], RCLS = ['progf', 'okf', 'badf'], RIX = { pend: 0, ok: 1, bad: 2 };
    const rows = CHECKS.map(([name, cls, ev], i) => {
      const y0 = IY + ROW * i, cy = y0 + ROW / 2;
      const flash = el('rect', { x: IX, y: y0, width: IW, height: ROW, class: 'row-ok', opacity: 0 }, rowsC);
      const red = el('rect', { x: IX, y: y0, width: IW, height: ROW, class: 'row-bad', opacity: 0 }, rowsC);
      if (i) el('path', { d: `M${IX + 1} ${y0 + 0.5}H${IX + IW - 1}`, class: 'div', 'stroke-width': 1 }, grp);
      const m = mark(svg, grp, IX + 22, cy);
      T(grp, IX + 42, cy + 5, name, { fs: 14, fw: 500 });
      if (!ph) T(grp, IX + Math.round(IW * 0.46), cy + 4.5, cls, { fs: 13, fw: 400, cls: 'mu' });
      const words = RWORDS.map((s, j) => T(el('g', {}, grp), IX + IW - 18, cy + 4.5, s, { fs: 13, fw: 500, cls: RCLS[j], anchor: 'end' }));
      return { flash, red, m, ev, sw: swap(words.map((n) => n.parentNode), ev.map(([t, s]) => [t, RIX[s]]), 6) };
    });
    const CHEV = [[A1 + 0.05, 'pend'], [D1, 'chk'], [F + 0.08, 'bad'], [A2 + 0.05, 'pend'], [D2, 'chk'], [OK, 'ok']];

    // ---- the banner (Banner.svelte, warning): disc + undo glyph, title, old -> new chips, the failed check
    const bnG = el('g', {}, root);
    const bnShadow = el('rect', { x: pad + 10, y: BY + 14, width: CW - 2 * pad - 20, height: BH - 18, rx: 8, class: 'shd', filter: blur(svg, 10) }, bnG);
    const bnBody = el('g', {}, bnG);
    el('rect', { x: pad + 0.5, y: BY + 0.5, width: CW - 2 * pad - 1, height: BH - 1, rx: 6, class: 'bn', 'stroke-width': 1 }, bnBody);
    const bx = pad + 16, discC = [bx + 10, BY + 24];
    const disc = el('g', {}, bnBody);
    el('circle', { r: 10, class: 'bn-disc' }, disc);
    const glyph = el('g', {}, disc);
    el('path', { d: 'M3 9h13a5 5 0 0 1 0 10H7M3 9l4-4M3 9l4 4', class: 'bn-g', transform: 'translate(-6 -6) scale(0.5)', 'stroke-width': 4 }, glyph);
    const tx = bx + 20 + 12;
    const bnTitle = T(el('g', {}, bnBody), tx, BY + 29, 'Rolled back automatically', { fs: ph ? 15 : 16, fw: 600 });
    bnTitle.style.letterSpacing = '-0.008em';
    const r2 = BY + 38;                                  // row 2 top (chips 20 tall)
    const bchip = (x0, y0, s) => {
      const g = el('g', {}, bnBody);
      const r = el('rect', { x: x0 + 0.5, y: y0 + 0.5, height: 19, rx: 4, class: 'bn-chip', 'stroke-width': 1 }, g);
      const n = T(g, x0 + 6, y0 + 14, s, { fs: 12, fw: 400, cls: 'fg', mono: true });
      const cw = width(n) + 12; attr(r, 'width', (cw - 1).toFixed(2));
      return { g, w: cw, n };
    };
    const c1 = bchip(tx, r2, '4.46.0-46');
    attr(c1.n, 'class', 'mu m');
    const strike = el('path', { d: `M${tx + 6} ${r2 + 10.5}H${tx + c1.w - 6}`, class: 'bn-strike' }, c1.g);
    const arG = el('g', {}, bnBody);
    const arX = tx + c1.w + 8;
    el('path', { d: `M${arX} ${r2 + 10}h11M${arX + 7} ${r2 + 6}l4 4-4 4`, class: 'bn-arrow' }, arG);
    const c2 = bchip(arX + 11 + 8, r2, '4.45.0-45');
    const failG = el('g', {}, bnBody);
    let fx = arX + 11 + 8 + c2.w + 12, fy = r2 + 14;
    if (ph) { fx = tx; fy = r2 + 20 + 4 + 15; }
    const fn = T(failG, fx, fy, 'HighErrorRate', { fs: 13, fw: 400, cls: 'fg', mono: true });
    T(failG, fx + width(fn) + 5, fy, 'failed', { fs: 14, fw: 400, cls: 'mu' });
    const bParts = [[disc, 0.1], [bnTitle.parentNode, 0.16], [c1.g, 0.24], [arG, 0.3], [c2.g, 0.36], [failG, 0.44]];

    // ---- the build packet: an active dot with a glow and a short trail
    const pkG = el('g', {}, root);
    const pkF = blur(svg, 3);
    const trail = [0.1, 0.18, 0.32].map((o) => { const c = el('circle', { r: 3, class: 'packet' }, pkG); c.__o = o; return c; });
    const pkGlow = el('circle', { r: 7, class: 'packet-glow', filter: pkF }, pkG);
    const pk = el('circle', { r: 3.5, class: 'packet' }, pkG);

    // ---- render(t)
    return function render(t) {
      // banner in/out: 0 .. 1 (spring in at B, out over 360 ms when the next loop's build arrives)
      const bAge = wrapAge(t, B);
      const gb = t >= B ? spring(clamp((t - B) / 0.5)) : t < A1 ? 1 : t < A1 + 0.36 ? 1 - E.io((t - A1) / 0.36) : 0;
      setH(H0 + SHIFT * gb);
      tr(grp, 0, GY + SHIFT * gb);
      const bo = t >= B ? E.out(clamp((t - B) / 0.18)) : t < A1 ? 1 : 1 - E.out(clamp((t - A1) / 0.2));
      op(bnG, bo);
      const bs = t >= B ? spring(clamp((t - B) / 0.45)) : 1;
      tr(bnBody, 0, -12 * (1 - bs), 1, 0);
      // depth: the banner lands with a soft shadow that settles to the product's flat banner
      op(bnShadow, t >= B ? 0.22 * Math.max(0, 1 - clamp((t - B - 0.15) / 0.6)) : 0);
      for (const [n, dt] of bParts) {
        const a = bAge - dt;
        if (n === disc) {
          const s = pop(clamp(a / 0.42)); op(n, E.out(clamp(a / 0.1)));
          tr(n, discC[0], discC[1], 0.4 + 0.6 * s);
          tr(glyph, 0, 0, 1, -110 * (1 - spring(clamp((a - 0.05) / 0.5))));
        } else { op(n, E.out(clamp(a / 0.16))); tr(n, 0, 6 * (1 - spring(clamp(a / 0.36)))); }
      }
      attr(strike, 'stroke-dasharray', `${(c1.w - 12) * w(bAge, 0.62, 0.9, 'out')} 999`);

      // version in the header; env strip word; wave 2's mark
      verSwap(t); envSwap(t);
      const ws = at(WEV, t);
      const pie = ws.cur === 'chk' ? (t >= D2 ? bar2(t) : bar1(t)) : 0;
      wm(ws.cur, ws.age, ws.prev, { pie, t });

      // the packet: the next build (4.46.0-46) runs along the strip into wave 1
      const pos1 = (tt) => { const p = E.io(clamp((tt - P1[0]) / (P1[1] - P1[0]))); return [lerp(pStart, wX, p), scy]; };
      let pf = null, po = 0;
      if (t >= P1[0] - 0.05 && t <= P1[1] + 0.12) { pf = pos1; po = w(t, P1[0] - 0.05, P1[0] + 0.1) * (1 - w(t, P1[1] - 0.06, P1[1] + 0.06)); }
      op(pkG, po);
      if (pf) {
        const [px, py_] = pf(t); tr(pk, px, py_); tr(pkGlow, px, py_);
        trail.forEach((c, i) => { const [qx, qy] = pf(t - 0.018 * (3 - i)); tr(c, qx, qy, 0.7 + 0.1 * i); op(c, c.__o); });
      }

      // the Check row: mark, timer, bar
      const cs = at(CHEV, t);
      let bp, fi;                                        // bar progress, fill index (prog | bad | ok)
      if (t >= OK || t < A1 + 0.05) { bp = 1; fi = 2; }
      else if (t >= D2) { bp = bar2(t); fi = 0; }
      else if (t >= A2 + 0.05) { bp = bar1(F) * (1 - E.io(clamp((t - A2 - 0.05) / 0.3))); fi = 1; }
      else if (t >= F) { bp = bar1(F); fi = 1; }
      else if (t >= D1) { bp = bar1(t); fi = 0; }
      else { bp = 1 - E.io(clamp((t - A1 - 0.05) / 0.3)); fi = 2; }
      chkMark(cs.cur, cs.age, cs.prev, { pie: bp, t });
      fills.forEach((n, i) => { op(n, i === fi ? 1 : 0); attr(n, 'width', Math.max(0, BW * bp).toFixed(2)); });
      const secs = fi === 2 && t >= OK ? BAKE : (t >= D2 && t < OK) || (t >= D1 && t < F) ? Math.round(bp * BAKE) : fi === 1 && t < A2 + 0.05 ? Math.round(bar1(F) * BAKE) : (t >= A1 + 0.05 && t < D1) || (t >= A2 + 0.05 && t < D2) ? 0 : BAKE;
      txt(timer, `${Math.floor(secs / 60)}m ${secs % 60}s`);

      // the checks
      rows.forEach((r, i) => {
        const s = at(r.ev, t);
        r.m(s.cur, s.age, s.prev, { t });
        r.sw(t);
        // a soft green wash as a check becomes healthy; the failed row keeps a red tint until 4.45 redeploys
        const okA = s.cur === 'ok' ? s.age : 9;
        op(r.flash, okA < 1 ? 0.7 * Math.sin(Math.PI * clamp(okA / 0.9)) : 0);
        const redIn = i === 2 && t >= F && t < A2 + 0.2 ? E.out(clamp((t - F) / 0.25)) : i === 2 && t >= A2 + 0.2 && t < A2 + 0.6 ? 1 - E.io((t - A2 - 0.2) / 0.4) : 0;
        op(r.red, redIn * 0.75);
      });
    };
  }
});
