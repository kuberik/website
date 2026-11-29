/* RELEASES (vignettes-c). Claim: "Every new tag becomes a release you can trace."
   One object: the path of a tag. CI pushes a tag to the OCI registry; the ReleaseSource that watches it picks it up and records
   a release (newest version first) with its digest and the git commit it was built from. Nobody acts.
   Per cycle k (7 s), V = 3.(4+k).0:
     0.50  V is pushed: the registry's latest tag rolls to it (the tag glows)
     0.90  a packet runs to the ReleaseSource (it reads: spinner), 1.50 on to the releases
     1.90  the release springs in on top (the older ones step down, the oldest leaves the list), its digest and commit follow;
     2.60  the commit underlines: the release traces to its source. Hold (rest 5.6 is the poster).
   Before 0.50 every value is the previous tag's end. */
VC.def('releases', {
  loop: 7, rest: 5.6, vb: (ph) => (ph ? [326, 400] : [630, 330]),
  label: 'A ReleaseSource watches the OCI registry: each new tag of payments-svc becomes a release, newest version first, with its digest and the git commit it was built from',
  build(svg, ph, K) {
    const { el, T, width, tr, op, attr, txt, clamp, spring, E, w } = K;
    const L = 7, A = 0.5, P0 = 0.9, P1 = 1.3, Q0 = 1.5, INS = 1.9, TR = 2.6;
    const V = (n) => `3.${n}.0`;
    const hex = (n, salt, len) => { let s = (n * 2654435761 + salt * 40503) >>> 0, o = ''; for (let i = 0; i < len; i++) { s = (s * 1103515245 + 12345) >>> 0; o += '0123456789abcdef'[(s >>> 16) & 15]; } return o; };
    const MSG = ['Retry charges on timeouts', 'Cache exchange rates per region', 'Idempotency keys for refunds', 'Batch ledger writes', 'Raise the payout worker pool', 'Validate IBANs on payout'];
    const g = el('g', {}, svg);
    const wires = el('g', {}, g);
    // the registry
    const RG = ph ? { x: 8, y: 8, w: 310, h: 64 } : { x: 16, y: 16, w: 250, h: 76 };
    K.card(g, RG.x, RG.y, RG.w, RG.h, { shadow: 0.1 });
    K.icon(g, 'box', RG.x + 22, RG.y + 22, 15, 'f4-ic-mu');
    T(g, RG.x + 36, RG.y + 26.5, 'OCI registry', { fs: 12, cls: 'mu' });
    const rn = T(g, RG.x + 14, RG.y + (ph ? 50 : 54), 'payments-svc', { fs: 14, fw: 600 });
    const tg = el('g', {}, g);
    const tglow = el('rect', { y: 0, height: 26, rx: 7, class: 'glow-act', filter: K.blur(3) }, tg);
    const tch = K.chip(tg, 0, 0, '3.10.0', { box: 'bn-chip' });
    K.icon(tg, 'tag', 13, 10, 12, 'f4-ic-mu');
    const troll = K.roll(tg, 24, 14, { fs: 12, fw: 500, mono: true }, 5); tch.__t.remove();
    attr(tch.__r, 'width', (tch.__w + 10).toFixed(1)); attr(tglow, 'x', -3); attr(tglow, 'width', (tch.__w + 16).toFixed(1));
    if (ph) tr(tg, RG.x + RG.w - 14 - tch.__w - 10, RG.y + 36); else tr(tg, RG.x + 14 + width(rn) + 10, RG.y + 40);
    // the ReleaseSource
    const RS = ph ? { x: 163 - 74, y: 92, w: 148, h: 30 } : { x: 330, y: 39, w: 160, h: 30 };
    K.card(g, RS.x, RS.y, RS.w, RS.h, { r: 15, shadow: 0.08 });
    const rsm = K.markEv(g, RS.x + 17, RS.y + RS.h / 2, { r: 7 });
    T(g, RS.x + 30, RS.y + RS.h / 2 + 4.5, 'ReleaseSource', { fs: 13, fw: 600 });
    // the releases
    const LC = ph ? { x: 8, y: 146, w: 310, h: 246 } : { x: 16, y: 114, w: 598, h: 204 };
    K.card(g, LC.x, LC.y, LC.w, LC.h, { shadow: 0.14 });
    const HY = LC.y + 44;
    K.icon(g, 'layers', LC.x + 22, LC.y + 22, 15, 'f4-ic-fg');
    T(g, LC.x + 36, LC.y + 27, 'Releases', { fs: 14, fw: 600 });
    T(g, LC.x + LC.w - 16, LC.y + 27, 'newest first', { fs: 12, cls: 'mu', anchor: 'end' });
    K.divider(g, LC.x, LC.x + LC.w, HY);
    const w1 = K.wire(wires, ph ? `M163 ${RG.y + RG.h}V${RS.y}` : `M${RG.x + RG.w} ${RS.y + RS.h / 2}H${RS.x}`);
    const w2 = K.wire(wires, ph ? `M163 ${RS.y + RS.h}V${LC.y}` : `M${RS.x + RS.w / 2} ${RS.y + RS.h}V${LC.y}`);
    const pk1 = K.packet(g), pk2 = K.packet(g);
    // the rows (four nodes: the new one and the three it pushes down)
    const RH = ph ? 64 : 50, top = HY;
    const clip = K.clipRect(LC.x, HY + 1, LC.w, LC.h - (HY - LC.y) - 2, 0);
    const body = el('g', { 'clip-path': clip }, g);
    const rows = [0, 1, 2, 3].map(() => {
      const r = el('g', {}, body);
      const wash = el('rect', { x: LC.x + 1, y: 0, width: LC.w - 2, height: RH, class: 'row-act', opacity: 0 }, r);
      const m = K.mark(r, LC.x + 22, ph ? 22 : RH / 2);
      m('dot', 9, 'dot');
      const ver = T(r, LC.x + 38, (ph ? 22 : RH / 2) + 5, '3.10.0', { fs: 14, fw: 600, mono: true });
      const dg = el('g', {}, r);
      const dgx = ph ? LC.x + 38 : LC.x + 132;
      const dgy = (ph ? 46 : RH / 2) + 4.5;
      const dk = T(dg, dgx, dgy, 'sha256:', { fs: 12, cls: 'mu', mono: true });
      const dv = T(dg, dgx + width(dk), dgy, 'aaaaaaaa', { fs: 12, cls: 'fg', mono: true });
      const cm = el('g', {}, r);
      const cx = ph ? LC.x + LC.w - 16 - 74 : LC.x + 300;
      K.icon(cm, 'commit', cx + 7, dgy - 4.5, 14, 'f4-ic-mu');
      const cv = T(cm, cx + 18, dgy, 'aaaaaaa', { fs: 12, fw: 500, cls: 'fg', mono: true });
      const ul = el('path', { d: `M${cx + 18} ${dgy + 3.5}h${width(cv)}`, class: 'w-act', pathLength: 1, 'stroke-dasharray': '0 2' }, cm);
      const msg = ph ? null : T(cm, cx + 18 + width(cv) + 10, dgy, '', { fs: 13, cls: 'mu' });
      K.divider(r, LC.x + 16, LC.x + LC.w - 16, RH - 0.5);
      return { r, wash, ver, dg, dv, cm, cv, ul, msg };
    });

    return (Tm) => {
      const k = Math.floor(Tm / L), t = Tm - k * L;
      const vNew = V(4 + k), vPrev = V(3 + k);
      // the registry's latest tag
      troll(vPrev, vNew, t - A);
      op(tglow, t >= A ? 0.75 * Math.sin(Math.PI * clamp((t - A) / 0.9)) : 0);
      // the packets and the ReleaseSource
      if (t < A) w1(0, 0); else w1(w(t, P0, P1, 'io'), 1 - w(t, INS + 0.6, INS + 0.9));
      if (t < A) w2(0, 0); else w2(w(t, Q0, INS, 'io'), 1 - w(t, INS + 0.6, INS + 0.9));
      if (t >= P0 - 0.05 && t <= P1 + 0.12) K.hop(pk1, w1, P0, P1, t); else pk1(() => [0, 0], t, 0);
      if (t >= Q0 - 0.05 && t <= INS + 0.12) K.hop(pk2, w2, Q0, INS, t); else pk2(() => [0, 0], t, 0);
      rsm([[P1, 'dep'], [Q0 + 0.1, 'ok']], t);
      // the rows: before INS the previous three (versions 3+k, 2+k, 1+k); from INS the new one springs in on top
      const s = t < INS ? 0 : spring(clamp((t - INS) / 0.45));
      rows.forEach((R, r) => {
        const n = 4 + k - r;
        const pos = t < INS ? r - 1 : r - 1 + s;
        tr(R.r, 0, top + RH * pos);
        op(R.r, r === 0 ? (t < INS ? 0 : E.out(clamp((t - INS) / 0.2))) : r === 3 ? (t < INS ? 1 : 1 - E.in(clamp((t - INS) / 0.3))) : 1);
        txt(R.ver, V(n));
        txt(R.dv, hex(n, 1, 8)); txt(R.cv, hex(n, 2, 7)); if (R.msg) txt(R.msg, MSG[((n % MSG.length) + MSG.length) % MSG.length]);
        const fresh = r === 0 && t >= INS;
        const a = fresh ? t - INS : 9;
        op(R.dg, fresh ? E.out(clamp((a - 0.18) / 0.16)) : 1); tr(R.dg, fresh ? 6 * (1 - spring(clamp((a - 0.18) / 0.36))) : 0, 0);
        op(R.cm, fresh ? E.out(clamp((a - 0.3) / 0.16)) : 1); tr(R.cm, fresh ? 6 * (1 - spring(clamp((a - 0.3) / 0.36))) : 0, 0);
        op(R.wash, fresh ? 0.9 * (1 - clamp((a - 0.8) / 0.8)) : 0);
        // the trace: the newest release's commit underlines (it stays underlined until the next release arrives)
        const u = r === 0 ? (t >= TR ? w(t, TR, TR + 0.3, 'out') : 0) : r === 1 ? (t < INS ? 1 : 1 - clamp((t - INS) / 0.2)) : 0;
        attr(R.ul, 'stroke-dasharray', `${u.toFixed(3)} 2`); op(R.ul, u > 0 ? 1 : 0);
      });
    };
  }
});
