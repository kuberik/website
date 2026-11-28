/* placeholder smoke scene (replaced by the gates scene) */
VC.def('gates', { loop: 4, rest: 3, vb: (ph) => (ph ? [326, 420] : [780, 380]), label: 'smoke',
  build(svg, ph, K) {
    const c = K.card(svg, 40, 40, 300, 120); const m = K.markEv(svg, 70, 100); const r = K.roll(svg, 100, 105, { fs: 14, mono: true });
    const wr = K.wire(svg, 'M340 100H600'); const pk = K.packet(svg);
    return (T) => { const t = T % 4, k = Math.floor(T / 4); m([[0, 'pend'], [1, 'ok']], t); r(`4.${45 + k}.0`, `4.${46 + k}.0`, t - 1); wr(K.w(t, 1, 1.5), 1); K.hop(pk, wr, 1, 1.5, t); };
  } });
