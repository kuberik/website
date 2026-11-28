/* GATES (vignettes-c, the film's Gates tab as one object). Claim: "A build waits until every gate passes."
   The product's Gates graph: three gate rows (Business hours = the deploy window, STAGING = the environment before it,
   payments-svc = a service it depends on) wired into one junction; checkout-api's next build waits on the trunk before
   checkout-api in prod us-east-1. Nobody acts. Per cycle k (7 s), N = 4.(47+k).0 replaces 4.(46+k).0:
     0.60  N arrives on the trunk (spring); the gates re-arm for it (wires go quiet): Opens 09:00 (clock), Baking (pie),
           Deploying (spinner); 0/3 passed
     1.40  Business hours opens (ring, tick, bloom; its wire lights to the junction)          1/3
     2.20  STAGING has baked it                                                                 2/3
     3.10  payments-svc is healthy: the last gate                                               3/3
     3.30  the build moves by itself: the trunk lights, the build travels into the card (packet glow and trail),
     3.85  it deploys (spinner, the version rolls), 4.75 healthy (bloom); hold to the next build (rest 6.2 is the poster).
   The seam: before 0.60 everything is the previous cycle's end (all gates passed, the previous build running). */
VC.def('gates', {
  loop: 7, rest: 6.2, vb: (ph) => (ph ? [326, 420] : [780, 380]),
  label: "checkout-api's Gates in prod us-east-1: its next build waits while Business hours opens, staging bakes it and payments-svc turns healthy; when the last gate passes the build deploys on its own",
  build(svg, ph, K) {
    const { el, T, width, tr, op, attr, clamp, pop, spring, E, w, at } = K;
    const L = 7, A = 0.6, P1 = 1.4, P2 = 2.2, P3 = 3.1, GO = 3.3, ARR = 3.85, OK = 4.75;
    const V = (n) => `4.${n}.0`;
    // ---- frame: the Gates card, its header, the graph ground
    const C = ph ? { x: 8, y: 8, w: 310, h: 404 } : { x: 16, y: 16, w: 748, h: 348 };
    K.card(svg, C.x, C.y, C.w, C.h, { shadow: 0.14 });
    const g = el('g', {}, svg);
    const HY = C.y + (ph ? 42 : 50);
    K.icon(g, 'share', C.x + (ph ? 24 : 28), C.y + (ph ? 21 : 25), 15, 'f4-ic-fg');
    T(g, C.x + (ph ? 38 : 44), C.y + (ph ? 26 : 30), 'Gates', { fs: 14, fw: 600 });
    const cnt = K.roll(g, C.x + C.w - (ph ? 16 : 20), C.y + (ph ? 26 : 30), { fs: 13, cls: 'mu', anchor: 'end' }, 5);
    K.divider(g, C.x, C.x + C.w, HY);
    const GR = ph ? { x: C.x + 10, y: HY + 10, w: C.w - 20, h: C.y + C.h - HY - 20 } : { x: C.x + 16, y: HY + 16, w: C.w - 32, h: C.y + C.h - HY - 32 };
    el('rect', { x: GR.x + 0.5, y: GR.y + 0.5, width: GR.w - 1, height: GR.h - 1, rx: 8, class: 'f4-graph', 'stroke-width': 1 }, g);
    if (!ph) T(g, GR.x + 16, GR.y + 24, 'GATED BY · 3', { fs: 11, fw: 600, cls: 'mu', ls: '0.06em' });
    // ---- the gates
    const GW = ph ? 252 : 300, GH = ph ? 44 : 48;
    const gx0 = ph ? GR.x + 26 : GR.x + 16, gx1 = gx0 + GW;
    const gcy = ph ? [HY + 46, HY + 98, HY + 150] : [GR.y + 84, GR.y + 144, GR.y + 204];
    const J = ph ? null : [GR.x + 372, GR.y + 144];      // desktop junction (the gates' wires meet here)
    const GATES = [
      { name: 'Business hours', ic: 'cal', words: { pend: 'Opens 09:00', ok: 'Open' }, ev: [[A, 'pend'], [P1, 'ok']] },
      { name: null, ic: 'dbl', words: { chk: 'Baking', ok: 'Baked' }, ev: [[A + 0.08, 'chk'], [P2, 'ok']], pie: [A + 0.08, P2] },
      { name: 'payments-svc', ic: 'share', words: { dep: 'Deploying', ok: 'Healthy' }, ev: [[A + 0.16, 'dep'], [P3, 'ok']] }];
    const PASS = [P1, P2, P3];
    // wires first (under the rows)
    const wg = el('g', {}, g);
    const wires = gcy.map((cy) => K.wire(wg, ph
      ? `M${gx0} ${cy}H${gx0 - 8}Q${gx0 - 14} ${cy} ${gx0 - 14} ${cy + 6}V${HY + 190}`
      : `M${gx1} ${cy}C${gx1 + 44} ${cy} ${J[0] - 34} ${J[1]} ${J[0]} ${J[1]}`));
    // the trunk: junction -> the build's waiting place -> the card
    const TC = ph ? { x: C.x + 16, y: HY + 252, w: C.w - 32, h: 84 } : { x: GR.x + 494, y: GR.y + 90, w: 206, h: 108 };
    const trunk = K.wire(wg, ph
      ? `M${gx0 - 14} ${HY + 190}Q${gx0 - 14} ${HY + 204} ${gx0} ${HY + 204}H${C.x + C.w / 2 - 12}Q${C.x + C.w / 2} ${HY + 204} ${C.x + C.w / 2} ${HY + 216}V${TC.y}`
      : `M${J[0]} ${J[1]}H${TC.x}`);
    const WAIT = ph ? 0.8 : 0.45;                         // where the build waits along the trunk
    const rows = GATES.map((G, i) => {
      const cy = gcy[i], y0 = cy - GH / 2;
      const rg = el('g', {}, g);
      K.card(rg, gx0, y0, GW, GH, { shadow: 0.08 });
      K.icon(rg, G.ic, gx0 + 20, cy, 15, 'f4-ic-mu');
      if (G.name) T(rg, gx0 + 36, cy + 5, G.name, { fs: ph ? 13 : 14, fw: 500 });
      else K.tag(rg, gx0 + 36, cy - 10, 'STAGING', 'stg');
      const mk = K.markEv(rg, gx1 - (ph ? 18 : 20), cy);
      const words = {}; for (const s in G.words) { words[s] = el('g', {}, rg); T(words[s], gx1 - (ph ? 34 : 38), cy + 4.5, G.words[s], { fs: ph ? 12 : 13, cls: s === 'ok' ? 'okf' : 'mu', anchor: 'end' }); }
      return { ...G, mk, words };
    });
    // ---- the target: checkout-api in prod us-east-1
    const tg = el('g', {}, g);
    K.card(tg, TC.x, TC.y, TC.w, TC.h, { shadow: 0.12 });
    const tmk = K.markEv(tg, TC.x + 22, TC.y + 26);
    const tn = T(tg, TC.x + 38, TC.y + 31, 'checkout-api', { fs: 15, fw: 600 });
    if (ph) K.place(tg, TC.x + 38 + width(tn) + 10, TC.y + 16, 'us-east-1'); else K.place(tg, TC.x + 16, TC.y + 46, 'us-east-1');
    const RY = ph ? TC.y + 66 : TC.y + 92;
    T(tg, TC.x + 16, RY, 'runs', { fs: 13, cls: 'mu' });
    const ver = K.roll(tg, TC.x + 50, RY + 1, { fs: 20, fw: 500, mono: true }, 7);
    // ---- the build waiting on the trunk (a version chip with the packet's glow when it moves)
    const pk = K.packet(g);
    const bg = el('g', {}, g);
    const bchip = K.chip(bg, 0, -10, '4.47.0', { anchor: 'middle', box: 'bn-chip' });
    const SEND = 1 - (ph ? 14 : bchip.__w / 2 + 4) / trunk.L;   // the chip stops at the card's edge; the packet goes on in
    const TEV = [[ARR, 'dep'], [OK, 'ok']];
    const CNT = [[A, 0], [P1, 1], [P2, 2], [P3, 3]];

    return (Tm) => {
      const k = Math.floor(Tm / L), t = Tm - k * L;
      const N = V(47 + k), Np = V(46 + k);
      // counter
      const c = at(CNT, t); cnt(`${c.prev}/3 passed`, `${c.cur}/3 passed`, c.age);
      // gates and their wires: lit from before A (the previous build) until A, then from each pass
      rows.forEach((r, i) => {
        const a = r.mk(r.ev, t, { pie: r.pie ? clamp((t - r.pie[0]) / (r.pie[1] - r.pie[0])) : 0 });
        const cur = r.words[a.cur] ? a.cur : 'ok', prev = r.words[a.prev] ? a.prev : 'ok';
        K.swap(r.words, cur, prev, a.age, 5);
        if (t < A) wires[i](1, 1);
        else if (t < A + 0.22) wires[i](1, 1 - E.in(clamp((t - A - i * 0.08) / 0.2)));
        else wires[i](w(t, PASS[i], PASS[i] + 0.3, 'out'), 1);
      });
      // the trunk: lit for the running build; quiet from A; the lead runs to the waiting build at the last pass, then on into the card
      if (t < A) trunk(1, 1);
      else if (t < A + 0.22) trunk(1, 1 - E.in(clamp((t - A) / 0.2)));
      else if (t < GO) trunk(WAIT * w(t, P3 + 0.05, GO, 'out'), 1);
      else trunk(WAIT + (1 - WAIT) * w(t, GO, ARR, 'io'), 1);
      // the build: springs in at A, waits, travels at GO (80 ms anticipation back), arrives at ARR and folds into the card
      const s = t < GO ? WAIT - 0.02 * Math.sin(Math.PI * clamp((t - GO + 0.12) / 0.12)) * (t > GO - 0.12 ? 1 : 0) : WAIT + (SEND - WAIT) * E.io(clamp((t - GO) / (ARR - GO)));
      const [bx, by] = trunk.pt(s);
      const vis = t < A ? 0 : t < ARR - 0.06 ? 1 : 1 - clamp((t - ARR + 0.06) / 0.12);
      const sc = t < A + 0.4 ? 0.85 + 0.15 * pop(clamp((t - A) / 0.4)) : t > ARR - 0.06 ? 1 - 0.3 * clamp((t - ARR + 0.06) / 0.12) : 1;
      tr(bg, bx, by, sc); op(bg, t < A ? 0 : vis * E.out(clamp((t - A) / 0.14)));
      K.txt(bchip.__t, N);
      if (t >= GO - 0.05 && t <= ARR + 0.1) K.hop(pk, trunk, GO, ARR, t, { from: WAIT, to: 1 }); else pk(() => [0, 0], t, 0);
      // the target
      tmk(TEV, t);
      ver(Np, N, t - ARR);
    };
  }
});
