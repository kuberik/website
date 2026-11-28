/* GITOPS (vignettes-c). Claim: "Flux stays in charge of your cluster."
   One object: the hand-off. Kuberik's only wire goes to the Flux Kustomization; Flux's wires go to the cluster's objects
   (Deployment, Service, HPA). Kuberik never touches them. Nobody acts. Per cycle k (6.5 s), V = 3.(2+k).0:
     0.50  Kuberik writes: a packet runs its wire into the Kustomization
     0.95  the version rolls in substitute.version (the row washes), the Kustomization is Reconciling (spinner)
     1.30  Flux picks it up (its pill spins), 1.70 three packets fan out together, 2.20 the objects roll out (spinners)
     3.00  Deployment, Service, HPA Ready one by one (ring, tick, bloom); 3.45 the Kustomization Ready and Kuberik's wire goes
           quiet: Flux is in charge. Hold to the next version (rest 5.6 is the poster).
   Before 0.50 every value is the previous version's end. */
VC.def('gitops', {
  loop: 6.5, rest: 5.6, vb: (ph) => (ph ? [326, 300] : [430, 280]),
  label: 'Kuberik writes the new version into the Flux Kustomization and nothing else; Flux applies it to the Deployment, the Service and the HPA, which go Ready',
  build(svg, ph, K) {
    const { el, T, width, tr, op, attr, clamp, E, w, at } = K;
    const L = 6.5, A = 0.5, WR = 0.95, F0 = 1.3, F1 = 1.7, F2 = 2.2, R0 = 3.0, KR = 3.45;
    const V = (n) => `3.${n}.0`;
    const g = el('g', {}, svg);
    const wires = el('g', {}, g);
    // Kuberik
    const KP = ph ? { x: 8, y: 26, w: 100, h: 40 } : { x: 16, y: 34, w: 112, h: 40 };
    K.card(g, KP.x, KP.y, KP.w, KP.h, { shadow: 0.1 });
    K.kglyph(g, KP.x + 20, KP.y + KP.h / 2, 16);
    T(g, KP.x + 34, KP.y + KP.h / 2 + 5, 'Kuberik', { fs: ph ? 13 : 14, fw: 600 });
    const kglow = el('rect', { x: KP.x - 2, y: KP.y - 2, width: KP.w + 4, height: KP.h + 4, rx: 10, class: 'glow-act', filter: K.blur(4) }, g);
    g.insertBefore(kglow, g.firstChild);
    // the Kustomization
    const KC_ = ph ? { x: 124, y: 8, w: 194, h: 80 } : { x: 176, y: 16, w: 238, h: 84 };
    K.card(g, KC_.x, KC_.y, KC_.w, KC_.h, { shadow: 0.12 });
    const kx = KC_.x + 14;
    K.icon(g, 'layers', kx + 6, KC_.y + 20, 14, 'f4-ic-mu');
    T(g, kx + 18, KC_.y + 24.5, 'Kustomization', { fs: 12, cls: 'mu' });
    const kmk = K.markEv(g, KC_.x + KC_.w - 18, KC_.y + 20);
    T(g, kx, KC_.y + 46, 'payments-svc', { fs: 14, fw: 600 });
    const wash = el('rect', { x: KC_.x + 6, y: KC_.y + 54, width: KC_.w - 12, height: 22, rx: 4, class: 'row-act', opacity: 0 }, g);
    const key = T(g, kx, KC_.y + 69, ph ? 'version:' : 'substitute.version:', { fs: 12, cls: 'mu', mono: true });
    const ver = K.roll(g, kx + width(key) + 7, KC_.y + 69, { fs: 12, fw: 500, mono: true }, 5);
    // Kuberik's wire: to the Kustomization only
    const kw = K.wire(wires, `M${KP.x + KP.w} ${KP.y + KP.h / 2}H${KC_.x}`);
    const kpk = K.packet(g);
    // Flux
    const FP = ph ? { x: KC_.x + KC_.w / 2 - 36, y: 108, w: 72, h: 28 } : { x: KC_.x + KC_.w / 2 - 38, y: 120, w: 76, h: 28 };
    K.card(g, FP.x, FP.y, FP.w, FP.h, { r: 14, shadow: 0.08 });
    const fmk = K.markEv(g, FP.x + 16, FP.y + FP.h / 2, { r: 6.5 });
    T(g, FP.x + 28, FP.y + FP.h / 2 + 4.5, 'Flux', { fs: 13, fw: 600 });
    const fw0 = K.wire(wires, `M${FP.x + FP.w / 2} ${KC_.y + KC_.h}V${FP.y}`);
    const fpk0 = K.packet(g);
    // the cluster's objects
    const OBJ = [['Deployment', 'payments-svc'], ['Service', 'payments-svc'], ['HPA', 'payments-svc']];
    const OC = ph
      ? OBJ.map((_, i) => ({ x: 40, y: 160 + 46 * i, w: 278, h: 38 }))
      : OBJ.map((_, i) => ({ x: 16 + 136 * i, y: 200, w: 126, h: 58 }));
    const fx = FP.x + FP.w / 2, fy = FP.y + FP.h;
    const fan = OC.map((c, i) => K.wire(wires, ph
      ? `M${FP.x} ${FP.y + FP.h / 2}H34Q24 ${FP.y + FP.h / 2} 24 ${FP.y + FP.h / 2 + 10}V${c.y + c.h / 2 - 8}Q24 ${c.y + c.h / 2} 32 ${c.y + c.h / 2}H${c.x}`
      : `M${fx} ${fy}V${fy + 16}${Math.abs(c.x + c.w / 2 - fx) > 2 ? `Q${fx} ${fy + 24} ${fx + Math.sign(c.x + c.w / 2 - fx) * 8} ${fy + 24}H${c.x + c.w / 2 - Math.sign(c.x + c.w / 2 - fx) * 8}Q${c.x + c.w / 2} ${fy + 24} ${c.x + c.w / 2} ${fy + 32}` : ''}V${c.y}`));
    const fpks = OC.map(() => K.packet(g));
    const objs = OC.map((c, i) => {
      K.card(g, c.x, c.y, c.w, c.h, { shadow: 0.08 });
      const m = K.markEv(g, c.x + (ph ? 16 : c.w - 18), c.y + (ph ? c.h / 2 : 18));
      if (ph) { const n = T(g, c.x + 30, c.y + c.h / 2 + 4.5, OBJ[i][0], { fs: 13, fw: 500 }); T(g, c.x + 30 + width(n) + 8, c.y + c.h / 2 + 4.5, OBJ[i][1], { fs: 12, cls: 'mu' }); }
      else { T(g, c.x + 12, c.y + 23, OBJ[i][0], { fs: 13, fw: 500 }); T(g, c.x + 12, c.y + 43, OBJ[i][1], { fs: 12, cls: 'mu' }); }
      const words = {}; if (ph) [['dep', 'Progressing', 'actf'], ['ok', 'Ready', 'okf']].forEach(([s, word, cls]) => { words[s] = el('g', {}, g); T(words[s], c.x + c.w - 12, c.y + c.h / 2 + 4.5, word, { fs: 12, fw: 500, cls, anchor: 'end' }); });
      return { m, words, ev: [[F2 + 0.06 * i, 'dep'], [R0 + 0.15 * i, 'ok']] };
    });
    const KEV = [[WR, 'dep'], [KR, 'ok']], FEV = [[F0, 'dep'], [KR, 'ok']];

    return (Tm) => {
      const k = Math.floor(Tm / L), t = Tm - k * L;
      const v = V(2 + k), vp = V(1 + k);
      // Kuberik writes (its wire is lit from the write until Flux reports Ready)
      op(kglow, t >= A - 0.1 && t < WR + 0.2 ? 0.6 * Math.sin(Math.PI * clamp((t - A + 0.1) / (WR - A + 0.3))) : 0);
      if (t < A) kw(0, 0); else if (t < KR) kw(w(t, A, WR, 'io'), 1); else kw(1, 1 - E.in(clamp((t - KR) / 0.15)));
      if (t >= A - 0.05 && t <= WR + 0.12) K.hop(kpk, kw, A, WR, t); else kpk(() => [0, 0], t, 0);
      ver(vp, v, t - WR);
      op(wash, t >= WR && t < WR + 0.9 ? 0.9 * (1 - clamp((t - WR - 0.3) / 0.6)) : 0);
      kmk(KEV, t);
      // Flux takes it from the Kustomization and fans out
      fmk(FEV, t);
      if (t < A) fw0(1, 1); else if (t < A + 0.2) fw0(1, 1 - E.in(clamp((t - A) / 0.2))); else fw0(w(t, F0, F0 + 0.3, 'io'), 1);
      if (t >= F0 - 0.05 && t <= F0 + 0.42) K.hop(fpk0, fw0, F0, F0 + 0.3, t); else fpk0(() => [0, 0], t, 0);
      fan.forEach((f, i) => {
        if (t < A) f(1, 1); else if (t < A + 0.2) f(1, 1 - E.in(clamp((t - A) / 0.2))); else f(w(t, F1, F2, 'io'), 1);
        if (t >= F1 - 0.05 && t <= F2 + 0.12) K.hop(fpks[i], f, F1, F2, t); else fpks[i](() => [0, 0], t, 0);
        const o = objs[i], a = o.m(o.ev, t);
        if (ph) K.swap(o.words, a.cur, a.prev, a.age, 5);
      });
    };
  }
});
