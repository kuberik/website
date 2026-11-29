/* AUTOMATIC ROLLBACK (vignettes-c, the film's rollback chapter on one card). Claim: "A failed release rolls itself back."
   One object: checkout-api's rollout card in prod us-east-1. Nobody acts. Per cycle k (9 s), G = 4.(47+2k).0, B = 4.(48+2k).0:
     0.35  G arrives: the previous cycle's banner lifts away, the version rolls to G, DEPLOYING (spinner), the bake row resets
     1.35  deployed: CHECKING, the three health checks run (pies) while the bake bar fills
     2.85  the bake passes: the checks turn Healthy one by one (ring, tick, bloom), BAKED, "Last baked" rolls to G
     3.75  B arrives: DEPLOYING, checks Pending, the bar drains
     4.70  CHECKING; the Kustomization turns Healthy, the alerts run
     5.75  HighErrorRate FAILS (pop + two pulses, the row turns red, the bar stops red): FAILED
     6.45  Kuberik rolls back by itself: "Rolled back automatically" springs in (B struck -> G, HighErrorRate failed), the version
           rolls back to the last baked build, DEPLOYING
     7.30  G is healthy again; hold to the next build (rest 8.6 is the poster).
   The seam: before 0.35 every value is the previous cycle's end (marks carry their last state with no replay). */
VC.def('stepin', {
  loop: 9, rest: 8.6, vb: (ph) => (ph ? [326, 254] : [840, 316]),
  label: "checkout-api's rollout card in prod us-east-1: a build deploys and bakes healthy; the next build fails its bake on HighErrorRate and Kuberik rolls back to the last build that baked on its own",
  build(svg, ph, K) {
    const { el, T, width, tr, op, attr, txt, clamp, pop, spring, E, w, at } = K;
    const L = 9, A = 0.35, D1 = 1.35, OK1 = 2.85, A2 = 3.75, D2 = 4.7, F = 5.75, B = 6.45, OK2 = 7.3;
    const BAKE = OK1 - D1;
    const V = (n) => `4.${n}.0`;
    // ---- geometry
    const C = ph ? { x: 12, y: 12, w: 302, h: 230 } : { x: 20, y: 16, w: 800, h: 284 };
    const X0 = C.x + (ph ? 12 : 20), XR = C.x + C.w - (ph ? 12 : 20);
    const HD = ph ? C.y + 40 : C.y + 52;                 // header divider
    const BD = ph ? 176 : 228;                           // bottom divider (the bake row / banner strip below it)
    const BC = ph ? 209 : 264;                           // the bake row's centre
    K.card(svg, C.x, C.y, C.w, C.h, { shadow: 0.14 });
    const g = el('g', {}, svg);
    // header: name, place, the status tag (one tag per state, swapped)
    const nm = T(g, X0, ph ? C.y + 25 : C.y + 31, 'checkout-api', { fs: ph ? 14 : 15, fw: 600 });
    const tagY = ph ? C.y + 10 : C.y + 16;
    if (ph) K.tag(g, X0 + width(nm) + 8, tagY, 'PROD', 'prod'); else K.place(g, X0 + width(nm) + 10, tagY, 'us-east-1');
    const TAGS = { dep: ['DEPLOYING', 'act'], chk: ['CHECKING', 'prog'], ok: ['HEALTHY', 'ok'], bad: ['FAILED', 'bad'] };
    const tags = {}; for (const s in TAGS) tags[s] = K.tag(el('g', {}, g), XR, tagY, TAGS[s][0], TAGS[s][1], 'end').parentNode;
    const TAGEV = [[A, 'dep'], [D1, 'chk'], [OK1, 'ok'], [A2, 'dep'], [D2, 'chk'], [F, 'bad'], [B, 'dep'], [OK2, 'ok']];
    K.divider(g, C.x, C.x + C.w, HD);
    // a crossfade with travel between a set of nodes (tags, status words): the current one enters on the spring, the previous lifts out
    const swap = (nodes, cur, prev, age, dy = 6) => {
      for (const s in nodes) {
        const n = nodes[s];
        if (s === cur) { op(n, E.out(clamp(age / 0.14))); tr(n, 0, dy * (1 - spring(clamp(age / 0.36)))); }
        else if (s === prev && age < 0.14) { const q = clamp(age / 0.12); op(n, 1 - E.in(q)); tr(n, 0, -dy * E.in(q)); }
        else op(n, 0);
      }
    };
    // ---- the build: mark + version (rolls) and the last build that baked
    const vY = ph ? HD + 28 : HD + 48;
    const mk = K.markEv(g, X0 + (ph ? 9 : 11), vY, { r: ph ? 9 : 11 });
    const ver = K.roll(g, X0 + (ph ? 26 : 32), vY + (ph ? 7 : 10), { fs: ph ? 20 : 28, fw: 500, mono: true }, ph ? 6 : 9);
    const MKEV = [[A, 'dep'], [D1, 'chk'], [OK1, 'ok'], [A2, 'dep'], [D2, 'chk'], [F, 'bad'], [B, 'dep'], [OK2, 'ok']];
    const lbY = ph ? vY - 10 : HD + 100;                // "Last baked" chip row (top of the 20 px chip)
    const lbG = el('g', {}, g);
    let lbX;
    if (ph) { const ch = K.chip(lbG, XR, lbY, '4.48.0', { anchor: 'end' }); lbX = ch.__x; ch.remove(); }
    const lbLabel = T(lbG, ph ? 0 : X0, lbY + 14, 'Last baked', { fs: ph ? 11 : 13, cls: 'mu' });
    let cx0;
    if (ph) { attr(lbLabel, 'x', (lbX - width(lbLabel) - 6).toFixed(1)); cx0 = lbX; } else cx0 = X0 + width(lbLabel) + 10;
    const lbGlow = el('rect', { x: cx0 - 3, y: lbY - 3, width: 64, height: 26, rx: 7, class: 'glow-ok', filter: K.blur(3) }, lbG);
    const lbChip = el('rect', { x: cx0 + 0.5, y: lbY + 0.5, height: 19, rx: 4, class: 'f4-region', 'stroke-width': 1 }, lbG);
    const lbRoll = K.roll(lbG, cx0 + 7, lbY + 14, { fs: 12, fw: 500, mono: true }, 5);
    lbRoll.a.textContent = '4.48.0'; const cw = width(lbRoll.a) + 14; attr(lbChip, 'width', (cw - 1).toFixed(1)); attr(lbGlow, 'width', (cw + 6).toFixed(1));
    // ---- health checks
    const RX0 = ph ? C.x : 400, RX1 = C.x + C.w;
    const ROW = ph ? 24 : 32, R0 = ph ? HD + 58 : HD + 64;
    if (!ph) {
      el('path', { d: `M${RX0 + 0.5} ${HD}V${BD}`, class: 'div', 'stroke-width': 1 }, g);
      T(g, RX0 + 20, HD + 30, 'Health checks', { fs: 13, fw: 600 });
    } else K.divider(g, C.x, C.x + C.w, R0 - ROW / 2 - 6);
    const CH = [['checkout-api', 'Kustomization'], ['HighLatency', 'Prometheus alert'], ['HighErrorRate', 'Prometheus alert']];
    const CHEV = [
      [[A, 'pend'], [D1, 'chk'], [OK1, 'ok'], [A2, 'pend'], [D2, 'chk'], [D2 + 0.45, 'ok'], [B, 'pend'], [OK2 - 0.08, 'ok']],
      [[A, 'pend'], [D1, 'chk'], [OK1 + 0.08, 'ok'], [A2, 'pend'], [D2, 'chk'], [B, 'pend'], [OK2, 'ok']],
      [[A, 'pend'], [D1, 'chk'], [OK1 + 0.16, 'ok'], [A2, 'pend'], [D2, 'chk'], [F, 'bad'], [B, 'pend'], [OK2 + 0.08, 'ok']]];
    const rows = CH.map(([name, kind], i) => {
      const cy = R0 + ROW * i;
      const red = el('rect', { x: RX0 + 1, y: cy - ROW / 2, width: RX1 - RX0 - 2, height: ROW, class: 'row-bad', opacity: 0 }, g);
      const m = K.markEv(g, RX0 + (ph ? 19 : 32), cy, { r: ph ? 7 : 8 });
      T(g, RX0 + (ph ? 33 : 50), cy + (ph ? 4.5 : 5), name, { fs: ph ? 13 : 14, fw: 500 });
      if (!ph) T(g, RX0 + 190, cy + 4.5, kind, { fs: 13, cls: 'mu' });
      const words = {}; [['pend', 'Pending', 'progf'], ['ok', 'Healthy', 'okf'], ['bad', 'Failed', 'badf']].forEach(([s, word, cls]) => {
        words[s] = el('g', {}, g); T(words[s], XR, cy + (ph ? 4 : 4.5), word, { fs: ph ? 12 : 13, fw: 500, cls, anchor: 'end' });
      });
      return { m, red, words, ev: CHEV[i] };
    });
    K.divider(g, C.x, C.x + C.w, BD);
    // ---- the bake row
    const bake = el('g', {}, g);
    T(bake, X0, BC + 4.5, 'Bake', { fs: ph ? 12 : 13, cls: 'mu' });
    const timer = T(bake, XR, BC + 4.5, '0m 00s / 5m', { fs: ph ? 11 : 13, fw: 500, mono: true, anchor: 'end' });
    const tx0 = X0 + (ph ? 38 : 50), tx1 = XR - width(timer) - (ph ? 12 : 20), TW = tx1 - tx0;
    K.rect(bake, tx0, BC - 3, TW, 6, 'track', 3);
    const fill = K.rect(bake, tx0, BC - 3, 0, 6, 'fill-prog', 3);
    // ---- the banner (the film's, staged the same way)
    const bnG = el('g', {}, g);
    const BX = C.x + (ph ? 8 : 12), BW = C.w - (ph ? 16 : 24), BY = BD + (ph ? 6 : 8), BH = ph ? 54 : 56;
    const bnBody = el('g', {}, bnG);
    el('rect', { x: BX + 0.5, y: BY + 0.5, width: BW - 1, height: BH - 1, rx: 6, class: 'bn', 'stroke-width': 1 }, bnBody);
    const dR = ph ? 9 : 10, discC = [BX + 14 + dR, ph ? BY + 19 : BY + BH / 2];
    const disc = el('g', {}, bnBody); el('circle', { r: dR, class: 'bn-disc' }, disc);
    const glyph = el('g', {}, disc);
    el('path', { d: KC.ICON.undo, class: 'bn-g', transform: `translate(${-dR * 0.6} ${-dR * 0.6}) scale(${(dR * 0.05).toFixed(3)})`, 'stroke-width': 4 }, glyph);
    const tx = discC[0] + dR + 12;
    const bnTitle = T(el('g', {}, bnBody), tx, ph ? BY + 24 : BY + BH / 2 + 5.5, 'Rolled back automatically', { fs: ph ? 14 : 16, fw: 600 });
    const r2 = ph ? BY + 30 : BY + BH / 2 - 10;
    const bchip = (x0) => {
      const cg = el('g', {}, bnBody);
      const r = el('rect', { x: x0 + 0.5, y: r2 + 0.5, height: 19, rx: 4, class: 'bn-chip', 'stroke-width': 1 }, cg);
      const n = T(cg, x0 + 6, r2 + 14, '4.48.0', { fs: 12, mono: true }); const cw2 = width(n) + 12; attr(r, 'width', (cw2 - 1).toFixed(2));
      return { g: cg, n, w: cw2 };
    };
    const cX = ph ? tx : tx + width(bnTitle) + 18;
    const c1 = bchip(cX); attr(c1.n, 'class', 'mu m');
    const strike = el('path', { d: `M${cX + 6} ${r2 + 10.5}H${cX + c1.w - 6}`, class: 'bn-strike' }, c1.g);
    const arX = cX + c1.w + 8;
    const arG = el('g', {}, bnBody); el('path', { d: `M${arX} ${r2 + 10}h11M${arX + 7} ${r2 + 6}l4 4-4 4`, class: 'bn-arrow' }, arG);
    const c2 = bchip(arX + 19);
    const failG = el('g', {}, bnBody);
    if (!ph) { const fx = arX + 19 + c2.w + 12; const fn = T(failG, fx, r2 + 14, 'HighErrorRate', { fs: 13, mono: true }); T(failG, fx + width(fn) + 5, r2 + 14, 'failed', { fs: 14, cls: 'mu' }); }
    const bParts = [[disc, 0.1], [bnTitle.parentNode, 0.16], [c1.g, 0.24], [arG, 0.3], [c2.g, 0.36], [failG, 0.44]];

    return (Tm) => {
      const k = Math.floor(Tm / L), t = Tm - k * L;
      const Gp = V(45 + 2 * k), G = V(47 + 2 * k), Bv = V(48 + 2 * k), Bp = V(46 + 2 * k);
      // header tag
      const ts = at(TAGEV, t); swap(tags, ts.cur, ts.prev, ts.age, 5);
      // the build
      mk(MKEV, t, { pie: bakeP(t) });
      if (t < A2) ver(Gp, G, t - A); else if (t < B) ver(G, Bv, t - A2); else ver(Bv, G, t - B);
      lbRoll(Gp, G, t - OK1 - 0.3);
      // the chip the rollback goes back to glows as the version rolls to it
      const gl = t >= B ? Math.sin(Math.PI * clamp((t - B) / 0.9)) : 0; op(lbGlow, 0.7 * gl);
      // checks
      for (const r of rows) {
        const a = r.m(r.ev, t, { pie: bakeP(t) });
        swap(r.words, a.cur === 'chk' ? 'pend' : a.cur, a.prev === 'chk' ? 'pend' : a.prev, a.cur === 'chk' && a.prev === 'pend' ? 1 : a.age, 5);
        op(r.red, a.cur === 'bad' ? 0.9 * E.out(clamp(a.age / 0.2)) : a.prev === 'bad' ? 0.9 * (1 - clamp(a.age / 0.3)) : 0);
      }
      // bake row: the fill, its colour and the timer
      const bp = bakeP(t);
      attr(fill, 'width', (TW * bp).toFixed(2));
      attr(fill, 'class', (t >= OK1 && t < A2) || t < A || t >= OK2 ? 'fill-ok' : t >= F && t < B ? 'fill-bad' : 'fill-prog');
      const s = Math.round(bp * 300); txt(timer, `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s / 5m`);
      // banner: in from B, out at the next build (A of the next cycle); before A it is the previous cycle's
      const bIn = t >= B ? t - B : t < A ? 9 : -1;          // age since it sprang in (9 = settled)
      const bOut = t >= A && t < B ? t - A : -1;              // age since it lifted away
      const v = bIn >= 0 ? 1 : bOut >= 0 && bOut < 0.2 ? 1 - E.in(clamp(bOut / 0.18)) : 0;
      op(bnG, bIn >= 0 ? E.out(clamp(bIn / 0.18)) : v);
      tr(bnBody, 0, bIn >= 0 ? -12 * (1 - spring(clamp(bIn / 0.45))) : -8 * E.in(clamp(bOut / 0.18)));
      for (const [n, dt] of bParts) {
        const a = bIn >= 0 ? bIn - dt : 9;
        if (n === disc) { op(n, E.out(clamp(a / 0.1))); tr(n, discC[0], discC[1], 0.4 + 0.6 * pop(clamp(a / 0.42))); tr(glyph, 0, 0, 1, -110 * (1 - spring(clamp((a - 0.05) / 0.5)))); }
        else { op(n, E.out(clamp(a / 0.16))); tr(n, 0, 6 * (1 - spring(clamp(a / 0.36)))); }
      }
      txt(c1.n, t < A ? Bp : Bv); txt(c2.n, t < A ? Gp : G);
      attr(strike, 'stroke-dasharray', `${((c1.w - 12) * (bIn >= 0 ? w(bIn, 0.62, 0.9, 'out') : 0)).toFixed(2)} 999`);
      // the bake row sits under the banner: it leaves as the banner springs in and comes back as the banner lifts
      op(bake, bIn >= 0 ? 1 - clamp(bIn / 0.12) : bOut >= 0 ? E.out(clamp((bOut - 0.12) / 0.2)) : 1);
    };
    function bakeP(t) {
      if (t < A) return 1;
      if (t < D1) return 0;
      if (t < OK1) return (t - D1) / BAKE;
      if (t < A2) return 1;
      if (t < D2) return 1 - E.io(clamp((t - A2) / 0.3));
      if (t < F) return (t - D2) / BAKE;
      return (F - D2) / BAKE;
    }
  }
});
