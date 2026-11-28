/* HEALTH (vignettes-c). Claim: "A release has to stay healthy for the whole bake."
   One object: payments-svc 3.1.0's bake in one prod region, with the three checks Kuberik watches from the deploy to the end of
   the bake as lanes: the Flux Kustomization (Ready, a bar) and two Datadog monitors (error-rate, latency-p99: the metric line under
   its dashed threshold). The bake's head sweeps the lanes; behind it every lane stays green. Nobody acts.
   Per cycle k (7 s) the release moves to the next region (us-east-1 -> eu-west-1 -> ap-south-1 ...):
     0.50  the next region: the region rolls, DEPLOYING (spinner); the lanes clear (they belong to the previous region)
     1.10  deployed: the checks come up healthy one by one (ring, tick, bloom); BAKING, the head starts sweeping (0m / 30m)
     4.60  the bake ends with every lane green: BAKED (ring, tick, bloom); hold (rest 6.4 is the poster).
   The seam: before 0.50 everything is the previous region's end (all lanes drawn, Baked). */
VC.def('health', {
  loop: 7, rest: 6.4, vb: (ph) => (ph ? [326, 350] : [430, 300]),
  label: 'payments-svc 3.1.0 bakes in prod, region after region: the Flux Kustomization stays Ready and the Datadog monitors stay under their thresholds from the deploy to the end of the 30 minute bake, then it is Baked',
  build(svg, ph, K) {
    const { el, T, width, tr, op, attr, txt, clamp, E, w, at } = K;
    const L = 7, A = 0.5, D = 1.1, BK = 4.6;
    const REG = ['us-east-1', 'eu-west-1', 'ap-south-1'];
    const C = ph ? { x: 8, y: 8, w: 310, h: 334 } : { x: 12, y: 12, w: 406, h: 276 };
    const X0 = C.x + 16, XR = C.x + C.w - 16;
    K.card(svg, C.x, C.y, C.w, C.h, { shadow: 0.14 });
    const g = el('g', {}, svg);
    // header: the release and where it bakes
    const HY = C.y + (ph ? 40 : 44);
    const nm = T(g, X0, C.y + (ph ? 25 : 28), 'payments-svc', { fs: 14, fw: 600 });
    if (!ph) K.chip(g, X0 + width(nm) + 8, C.y + (ph ? 11 : 14), '3.1.0');
    const tg = K.tag(g, ph ? XR - 70 : XR - 76, C.y + (ph ? 11 : 14), 'PROD', 'prod', 'end');
    const reg = K.roll(g, (ph ? XR - 70 : XR - 76) + 6, C.y + (ph ? 25 : 28), { fs: ph ? 12 : 13, cls: 'fg' }, 5);
    K.divider(g, C.x, C.x + C.w, HY);
    // the bake row
    const BY = HY + (ph ? 22 : 24);
    const bmk = K.markEv(g, X0 + 8, BY);
    T(g, X0 + 22, BY + 5, 'Bake', { fs: 14, fw: 600 });
    const timer = T(g, X0 + 62, BY + 4.5, '30m / 30m', { fs: 13, cls: 'mu', mono: true });
    const TAGS = { dep: ['DEPLOYING', 'act'], chk: ['BAKING', 'prog'], ok: ['BAKED', 'ok'] };
    const tags = {}; for (const s in TAGS) tags[s] = K.tag(el('g', {}, g), XR, BY - 10, TAGS[s][0], TAGS[s][1], 'end').parentNode;
    const BEV = [[A, 'dep'], [D, 'chk'], [BK, 'ok']];
    const LY = BY + (ph ? 22 : 24);
    K.divider(g, C.x, C.x + C.w, LY);
    // the lanes
    const lx0 = ph ? X0 + 124 : X0 + 134, lx1 = XR - 4, LW = lx1 - lx0;
    const LH = ph ? 70 : 54, ly0 = LY + (ph ? 38 : 32);
    const LANES = [['Kustomization', 'Flux', null], ['error-rate', 'Datadog', '1%'], ['latency-p99', 'Datadog', '300 ms']];
    const N = 48;   // samples per lane
    const lanes = LANES.map(([name, src, thr], i) => {
      const cy = ly0 + LH * i;
      const m = K.markEv(g, X0 + 8, cy - 1);
      T(g, X0 + 22, cy + 3.5, name, { fs: ph ? 12 : 13, fw: 500 });
      T(g, X0 + 22, cy + 15, src, { fs: 11, cls: 'mu' });
      const lg = el('g', {}, g);
      let line = null, area = null, ty = 0;
      if (thr) {
        ty = cy - (ph ? 15 : 13);
        el('path', { d: `M${lx0} ${ty}H${lx1}`, class: 'threshold' }, lg);
        T(lg, lx1, ty - 4, thr, { fs: 11, cls: 'mu', anchor: 'end' });
        el('path', { d: `M${lx0} ${cy + (ph ? 15 : 13)}H${lx1}`, class: 'w-q' }, lg);
        area = el('path', { class: 'spark-area' }, lg);
        line = el('path', { class: 'spark' }, lg);
      } else {
        K.rect(lg, lx0, cy - 3, LW, 6, 'track', 3);
        line = K.rect(lg, lx0, cy - 3, 0, 6, 'fill-ok', 3);
      }
      const ev = [[A + 0.05 * i, 'wait'], [D + 0.12 + 0.16 * i, 'ok']];
      return { cy, m, line, area, thr, ty, ev, base: i === 1 ? 0.3 : 0.55 };
    });
    // the head: where the bake is now
    const head = el('g', {}, g);
    el('path', { d: `M0 ${LY + 8}V${ly0 + LH * 2 + (ph ? 22 : 18)}`, class: 'f5-lead', 'stroke-width': 1.25 }, head);
    el('circle', { cy: LY + 8, r: 2.5, class: 'fill-act' }, head);
    // deterministic metric samples (per region, per lane), always well under the threshold
    const series = (k, i) => { const out = []; let s = (k * 7919 + i * 104729) % 233280 || 1; for (let j = 0; j <= N; j++) { s = (s * 9301 + 49297) % 233280; out.push(s / 233280); } return out; };
    const cache = new Map();
    const ser = (k, i) => { const key = k * 4 + i; if (!cache.has(key)) { if (cache.size > 12) cache.clear(); cache.set(key, series(k, i)); } return cache.get(key); };
    const drawLane = (ln, i, p, k) => {
      if (!ln.thr) { attr(ln.line, 'width', (LW * p).toFixed(2)); return; }
      if (p <= 0) { attr(ln.line, 'd', 'M0 0'); attr(ln.area, 'd', 'M0 0'); return; }
      const s = ser(k, i), H = ph ? 30 : 26, yb = ln.cy + (ph ? 15 : 13);
      const n = Math.max(1, Math.round(N * p));
      let d = '';
      for (let j = 0; j <= n; j++) { const x = lx0 + (LW * Math.min(j / N, p)); const v = ln.base + 0.26 * (s[j] - 0.5); d += `${j ? 'L' : 'M'}${x.toFixed(1)} ${(yb - H * v).toFixed(1)}`; }
      attr(ln.line, 'd', d);
      attr(ln.area, 'd', `${d}L${(lx0 + LW * p).toFixed(1)} ${yb}L${lx0} ${yb}Z`);
    };

    return (Tm) => {
      const k = Math.floor(Tm / L), t = Tm - k * L;
      const rNow = REG[k % 3], rPrev = REG[(k + 2) % 3];
      reg(rPrev, rNow, t - A);
      const b = at(BEV, t); K.swap(tags, b.cur, b.prev, b.age, 5);
      const p = t < A ? 1 : t < D ? 0 : clamp((t - D) / (BK - D));
      bmk(BEV, t, { pie: p });
      txt(timer, `${Math.round(p * 30)}m / 30m`);
      // lanes: the previous region's lines until A, they clear over 200 ms, then they draw behind the head
      const clr = t >= A && t < A + 0.2 ? 1 - E.in(clamp((t - A) / 0.2)) : null;
      lanes.forEach((ln, i) => {
        ln.m(ln.ev, t);
        if (clr != null) { drawLane(ln, i, 1, k - 1); op(ln.line, clr); if (ln.area) op(ln.area, clr); }
        else { op(ln.line, 1); if (ln.area) op(ln.area, 1); drawLane(ln, i, t < A ? 1 : p, t < A ? k - 1 : k); }
      });
      const hv = t >= D && t < BK + 0.25 ? (t < D + 0.14 ? E.out((t - D) / 0.14) : t > BK ? 1 - clamp((t - BK) / 0.25) : 1) : 0;
      op(head, hv); tr(head, lx0 + LW * p, 0);
    };
  }
});
