/* CANARY (vignettes-c). Claim: "Wave 2 starts when the canary in wave 1 has baked."
   One object: payments-svc's rollout plan as waves. Wave 1 is prod us-east-1, where OpenKruise shifts traffic to the new
   version in steps (10 %, 50 % with the canary test, 100 %) and then the bake runs; wave 2 (eu-west-1, us-east-2) waits on it
   and starts together the moment wave 1 has baked; wave 3 waits on wave 2. Nobody acts. Per cycle k (9 s), R = 3.(2+k).0:
     0.50  R arrives in wave 1: the version rolls, traffic 0 %, the steps re-arm; wave 2 re-arms (Waiting)
     1.00  step 10 % (the traffic bar springs), 1.90 step 50 % and the canary test runs, 2.90 test Passed,
     3.30  step 100 %, 3.60 the bake runs, 5.20 Baked (ring, tick, bloom)
     5.40  wave 2 starts together: both wires light with a packet each, 5.85 both deploy on one beat, 6.90 both Healthy.
   Hold to the next release (rest 8.2 is the poster). Before 0.50 every value is the previous release's end. */
VC.def('canary', {
  loop: 9, rest: 8.2, vb: (ph) => (ph ? [326, 440] : [630, 622]),
  label: 'payments-svc rolls out in waves: in wave 1 (prod us-east-1) OpenKruise shifts traffic to the new version in steps, runs the canary test and bakes; when wave 1 has baked, the two regions in wave 2 start together',
  build(svg, ph, K) {
    const { el, T, width, tr, op, attr, clamp, spring, E, w, at } = K;
    const L = 9, A = 0.5, S1 = 1.0, S2 = 1.9, T2 = 2.9, S3 = 3.3, B0 = 3.6, B1 = 5.2, W2 = 5.4, W2D = 5.85, W2OK = 6.9;
    const V = (n) => `3.${n}.0`;
    const g = el('g', {}, svg);
    const caps = (x, y, s) => T(g, x, y, s, { fs: 11, fw: 600, cls: 'mu', ls: '0.06em' });
    // ---- wave 1: the canary card
    const C = ph ? { x: 8, y: 22, w: 310, h: 222 } : { x: 40, y: 30, w: 550, h: 282 };
    caps(C.x + 2, C.y - 8, 'WAVE 1');
    K.card(g, C.x, C.y, C.w, C.h, { shadow: 0.14 });
    const X0 = C.x + (ph ? 16 : 22), XR = C.x + C.w - (ph ? 16 : 22);
    const HY = C.y + (ph ? 40 : 48);
    const nm = T(g, X0, C.y + (ph ? 25 : 30), 'payments-svc', { fs: ph ? 14 : 15, fw: 600 });
    // the version chip (the phone header has room for the name and the place only; there the traffic line names the version)
    let vroll = () => {};
    if (!ph) { const vchip = K.chip(g, X0 + width(nm) + 8, C.y + 15, '3.10.0'); vroll = K.roll(g, vchip.__x + 7, C.y + 29, { fs: 12, fw: 500, mono: true }, 5); vchip.__t.remove(); }
    const pl = K.place(g, 0, C.y + (ph ? 11 : 15), 'us-east-1'); tr(pl, XR - pl.__w, 0);
    K.divider(g, C.x, C.x + C.w, HY);
    // traffic: the big share and the bar
    const TY = HY + (ph ? 38 : 50);
    const pct = K.roll(g, X0, TY + (ph ? 8 : 10), { fs: ph ? 24 : 30, fw: 500, mono: true }, 8);
    const tlab = T(g, X0, TY + (ph ? 26 : 32), 'traffic to 3.10.0', { fs: ph ? 11 : 13, cls: 'mu' });
    const bx0 = X0 + (ph ? 104 : 170), bx1 = XR, BW = bx1 - bx0;
    K.rect(g, bx0, TY - 6, BW, 12, 'track', 6);
    const bar = K.rect(g, bx0, TY - 6, 0, 12, 'fill-act', 6);
    // the steps: four nodes on one wire, the labels under them
    const SY = TY + (ph ? 56 : 74);
    const sx = [0, 1, 2, 3].map((i) => (ph ? X0 + 14 : X0 + 30) + i * ((ph ? XR - X0 - 28 : XR - X0 - 60) / 3));
    const sw = K.wire(g, `M${sx[0]} ${SY}H${sx[3]}`);
    const SL = ['10%', '50%', '100%', 'Bake'];
    const steps = sx.map((x, i) => { const m = K.markEv(g, x, SY); T(g, x, SY + (ph ? 24 : 28), SL[i], { fs: ph ? 12 : 13, fw: 500, cls: 'fg', anchor: 'middle' }); return m; });
    const SEV = [[[A, 'wait'], [S1, 'ok']], [[A, 'wait'], [S2, 'chk'], [T2, 'ok']], [[A, 'wait'], [S3, 'ok']], [[A, 'wait'], [B0, 'chk'], [B1, 'ok']]];
    const SPIE = [null, [S2, T2], null, [B0, B1]];
    // the canary test
    const QY = SY + (ph ? 54 : 70);
    K.divider(g, C.x, C.x + C.w, QY - (ph ? 20 : 24));
    const qm = K.markEv(g, X0 + 8, QY);
    const qn = T(g, X0 + 24, QY + 5, 'Canary test', { fs: ph ? 13 : 14, fw: 500 });
    if (!ph) T(g, X0 + 24 + width(qn) + 8, QY + 5, 'smoke-test at 50%', { fs: 13, cls: 'mu' });
    const QEV = [[A, 'wait'], [S2, 'chk'], [T2, 'ok']];
    const qw = {}; [['wait', 'Pending', 'mu'], ['chk', 'Running', 'progf'], ['ok', 'Passed', 'okf']].forEach(([s, word, cls]) => { qw[s] = el('g', {}, g); T(qw[s], XR, QY + 4.5, word, { fs: ph ? 12 : 13, fw: 500, cls, anchor: 'end' }); });
    // ---- the fork to wave 2 and wave 3
    const W2C = ph
      ? [{ x: 8, y: 300, w: 151, h: 72 }, { x: 167, y: 300, w: 151, h: 72 }]
      : [{ x: 40, y: 380, w: 266, h: 84 }, { x: 324, y: 380, w: 266, h: 84 }];
    const W3C = ph
      ? [{ x: 8, y: 396, w: 151, h: 38 }, { x: 167, y: 396, w: 151, h: 38 }]
      : [{ x: 40, y: 522, w: 266, h: 64 }, { x: 324, y: 522, w: 266, h: 64 }];
    const fx = C.x + C.w / 2, fy0 = C.y + C.h, fy1 = W2C[0].y, fm = fy0 + (fy1 - fy0) * 0.5;
    const forks = W2C.map((c) => { const cx = c.x + c.w / 2, s = cx < fx ? -1 : 1; return K.wire(g, `M${fx} ${fy0}V${fm - 10}Q${fx} ${fm} ${fx + 10 * s} ${fm}H${cx - 10 * s}Q${cx} ${fm} ${cx} ${fm + 10}V${fy1}`); });
    const w23 = W2C.map((c, i) => K.wire(g, `M${c.x + c.w / 2} ${c.y + c.h}V${W3C[i].y}`));
    caps(W2C[0].x + 2, W2C[0].y - 8, 'WAVE 2');
    caps(W3C[0].x + 2, W3C[0].y - 8, 'WAVE 3');
    const pks = W2C.map(() => K.packet(g));
    const REG2 = ['eu-west-1', 'us-east-2'], REG3 = ['eu-central-1', 'ap-south-1'];
    const W2EV = [[A + 0.1, 'wait'], [W2D, 'dep'], [W2OK, 'ok']];
    const cards2 = W2C.map((c, i) => {
      K.card(g, c.x, c.y, c.w, c.h, { shadow: 0.1 });
      const px = c.x + (ph ? 12 : 16);
      T(g, px, c.y + (ph ? 22 : 27), REG2[i], { fs: ph ? 13 : 14, fw: 600 });
      const m = K.markEv(g, c.x + c.w - (ph ? 16 : 22), c.y + (ph ? 18 : 22));
      K.tag(g, px, c.y + (ph ? 32 : 40), 'PROD', 'prod');
      const ch = K.chip(g, px + (ph ? 44 : 48), c.y + (ph ? 32 : 40), '3.10.0');
      const vr = K.roll(g, ch.__x + 7, c.y + (ph ? 46 : 54), { fs: 12, fw: 500, mono: true }, 5); ch.__t.remove();
      const words = {}; [['wait', 'Waiting', 'mu'], ['dep', 'Deploying', 'actf'], ['ok', 'Healthy', 'okf']].forEach(([s, word, cls]) => {
        words[s] = el('g', {}, g); T(words[s], ph ? c.x + c.w - 12 : c.x + c.w - 16, ph ? c.y + 64 : c.y + 54, word, { fs: ph ? 11 : 13, fw: 500, cls, anchor: 'end' });
      });
      return { m, vr, words };
    });
    W3C.forEach((c, i) => {
      K.card(g, c.x, c.y, c.w, c.h, { shadow: 0.06 });
      const px = c.x + (ph ? 12 : 16);
      T(g, px, c.y + (ph ? 23 : 27), REG3[i], { fs: ph ? 12 : 14, fw: ph ? 500 : 600, cls: ph ? 'mu' : 'fg' });
      K.mark(g, c.x + c.w - (ph ? 16 : 22), c.y + (ph ? 19 : 22))('wait', 9, 'wait');
      if (!ph) T(g, px, c.y + 49, 'Waits for wave 2 to bake', { fs: 13, cls: 'mu' });
    });
    const PCT = [[A, 0], [S1, 10], [S2, 50], [S3, 100]];
    const LIT = [[A, 0], [S2, 1 / 3], [S3, 2 / 3], [B0, 1]];   // the step wire's lit share (to the step that runs)

    return (Tm) => {
      const k = Math.floor(Tm / L), t = Tm - k * L;
      const R = V(2 + k), Rp = V(1 + k);
      vroll(Rp, R, t - A);
      K.txt(tlab, `traffic to ${t < A ? Rp : R}`);
      const pc = at(PCT, t);
      pct(`${pc.prev}%`, `${pc.cur}%`, pc.age);
      const share = (pc.prev + (pc.cur - pc.prev) * spring(clamp(pc.age / 0.45))) / 100;
      attr(bar, 'width', (BW * clamp(share, 0, 1.02)).toFixed(2));
      steps.forEach((m, i) => m(SEV[i], t, { pie: SPIE[i] ? clamp((t - SPIE[i][0]) / (SPIE[i][1] - SPIE[i][0])) : 0 }));
      const li = at(LIT, t);
      const lf = li.cur < li.prev ? li.cur : li.prev + (li.cur - li.prev) * w(li.age, 0, 0.3, 'out');
      if (li.cur < li.prev) sw(li.prev, 1 - E.in(clamp(li.age / 0.2))); else sw(lf, 1);
      const q = qm(QEV, t, { pie: clamp((t - S2) / (T2 - S2)) });
      K.swap(qw, q.cur, q.prev, q.age, 5);
      // wave 2: quiet from A, lit together at W2 with a packet each; both start on one beat
      forks.forEach((f, i) => {
        if (t < A) f(1, 1); else if (t < A + 0.2) f(1, 1 - E.in(clamp((t - A) / 0.2))); else f(w(t, W2, W2D, 'io'), 1);
        if (t >= W2 - 0.05 && t <= W2D + 0.12) K.hop(pks[i], f, W2, W2D, t); else pks[i](() => [0, 0], t, 0);
        w23[i](0, 0);
        const c = cards2[i], a = c.m(W2EV, t);
        K.swap(c.words, a.cur, a.prev, a.age, 5);
        c.vr(Rp, R, t - W2D);
      });
    };
  }
});
