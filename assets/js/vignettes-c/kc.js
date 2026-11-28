/* FEATURE VIGNETTES v2 KIT (vignettes-c): the hero film's motion vocabulary (fr.js, film5.js) for the seven feature cards, so the page
   reads as one product. Every primitive is the film's own, at the film's numbers:
   - StatusMark in every state with the film's transitions: ok = the ring draws (360 ms), the tick strokes in (240 ms), a green bloom;
     bad = the "!" pops (420 ms, 4 %) with two red pulses (the failing pulse); dep = the spinning arc with the soft active glow;
     chk = the progress pie; pend = the clock (a check waiting to run); wait = the hollow ring; dot = the done dot with a small bloom;
   - roll: a word that rolls to the next one (out 140 ms up, in 300 ms from below on the 3 % spring);
   - enter: a spring entrance (~3 % overshoot, 6-10 px travel, 130-270 ms windows);
   - packet: the film's packet (3.5 px core, 7 px blurred glow, three trail dots);
   - wire: a quiet hairline with a lit twin that draws along its length (the wire lead), in the product's graph-wire geometry;
   - card / tag / place: the dashboard's Card (surface, 1 px line, radius 8, the soft blurred shadow) and its 20 px tag chips.
   Paint is classes only (vignettes-c.css = film-replica.css re-scoped to .vc), so one drawing serves both themes and the posters.
   KC.kit(svg, id) -> K, handed to every scene's build(svg, ph, K). */
(() => {
  const { E } = VG;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => { const n = document.createElementNS(NS, tag); for (const a in attrs) if (attrs[a] != null) n.setAttribute(a, attrs[a]); if (parent) parent.appendChild(n); return n; };
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const pop = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-7 * p) * Math.cos(7 * p));   // ~4 % (marks, chips)
  const spring = E.spring;                                                                  // ~3 % (cards, rows)
  const lerp = (a, b, p) => a + (b - a) * p;
  const w = (t, a, b, e = 'io') => (t <= a ? 0 : t >= b ? 1 : E[e]((t - a) / (b - a)));
  const f = (v) => +v.toFixed(2);
  const tr = (n, x, y, s = 1, r = 0) => {
    const v = `translate(${f(x)} ${f(y)})${s !== 1 ? ` scale(${s.toFixed(4)})` : ''}${r ? ` rotate(${f(r)})` : ''}`;
    if (n.__tr !== v) { n.__tr = v; n.setAttribute('transform', v); }
  };
  const op = (n, v) => { const s = v <= 0.002 ? '0' : v >= 0.998 ? '1' : v.toFixed(3); if (n.__op !== s) { n.__op = s; n.setAttribute('opacity', s); } };
  const attr = (n, a, v) => { if (n['__' + a] !== v) { n['__' + a] = v; n.setAttribute(a, v); } };
  const txt = (n, s) => { if (n.textContent !== s) n.textContent = s; };
  const width = (n) => n.getComputedTextLength();
  /** events [[t, value], ...] sorted; before the first event the value is the LAST one (the loop wraps): -> {cur, prev, age} */
  function at(evs, t) {
    let cur = evs[evs.length - 1][1], prev = evs.length > 1 ? evs[evs.length - 2][1] : cur, t0 = -1e9;
    for (let i = 0; i < evs.length; i++) if (t >= evs[i][0]) { prev = i ? evs[i - 1][1] : evs[evs.length - 1][1]; cur = evs[i][1]; t0 = evs[i][0]; }
    return { cur, prev, age: t - t0 };
  }
  // the dashboard's outline icons (24 box, stroke 2): the gate kinds and a few page icons
  const ICON = {
    cal: 'M4 10h16M8 14h8m-4-7V4M7 7V4m10 3V4M5 20h14a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1Z',
    share: 'M7.926 10.898 15 7.727m-7.074 5.39L15 16.29M8 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm12 5.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm0-11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
    dbl: 'm7 16 4-4-4-4m6 8 4-4-4-4',
    search: 'm21 21-3.5-3.5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
    user: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0 0a8.949 8.949 0 0 0 4.951-1.488A3.987 3.987 0 0 0 13 16h-2a3.987 3.987 0 0 0-3.951 3.512A8.948 8.948 0 0 0 12 21Zm3-11a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    layers: 'M5.005 11.19V12l6.998 4.042L19 12v-.81M5 16.15v.81L11.997 21l6.998-4.042v-.81M12.003 3 5.005 7.042l6.998 4.042L19 7.042 12.003 3Z',
    pr: 'M6 8v8m0-8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm0 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm12 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm0 0V9a3 3 0 0 0-3-3h-3m1.5-2-2 2 2 2',
    undo: 'M3 9h13a5 5 0 0 1 0 10H7M3 9l4-4M3 9l4 4',
    clock: 'M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    code: 'm8 8-4 4 4 4m8 0 4-4-4-4m-2-3-4 14',
    angle: 'm9 5 7 7-7 7',
    tag: 'M15.583 8.445h.01M10.86 19.71l-6.573-6.63a.993.993 0 0 1 0-1.4l7.329-7.394A.98.98 0 0 1 12.31 4l5.734.007A1.968 1.968 0 0 1 20 5.983v5.5a.992.992 0 0 1-.316.727l-7.44 7.5a.974.974 0 0 1-1.384.001Z',
    commit: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0-6V3m0 18v-6',
    box: 'M10 21v-9m3-4H7.5a2.5 2.5 0 1 1 0-5c1.5 0 2.875 1.25 3.875 2.5M14 21v-9m-9 0h14v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8ZM4 8h16a1 1 0 0 1 1 1v3H3V9a1 1 0 0 1 1-1Zm12.155-5c-3 0-5.5 5-5.5 5h5.5a2.5 2.5 0 0 0 0-5Z',
    heart: 'M12.01 6.001C6.5 1 1 8 5.782 13.001L12.011 20l6.23-7C23 8 17.5 1 12.01 6.002Z'
  };
  // kuberik's glyph (static/logo.svg: the hat and the face), centred on cx, cy, `size` px tall
  const KG = ['M 132.6 368.5 Q 50.2 344.3 29.7 358.2 C 9.3 372.0 9.2 386.2 12.6 399.3 C 15.9 412.5 94.0 498.6 396.7 495.3 C 699.3 492.1 785.4 418.1 787.6 399.3 C 789.8 380.6 781.9 367.7 763.6 358.2 Q 745.3 348.7 664.1 368.5 L 664.1 169.6 Q 641.2 14.7 396.7 15.2 Q 152.2 15.7 132.6 169.6 L 132.6 368.5 Z',
    'M 677.9 738.8 C 676.5 798.1 610.7 968.4 396.7 965.1 C 182.6 961.9 122.7 804.6 122.3 738.8 Q 122.0 673.0 122.3 487.9 C 181.1 506.2 268.9 520.7 396.7 519.3 C 527.3 517.9 617.6 503.4 677.9 485.7 Q 679.2 679.5 677.9 738.8 Z'];

  function kit(svg, id) {
    let uid = 0;
    const defs = svg.querySelector('defs') || el('defs', {}, svg);
    const nid = (p) => `${id}-${p}${uid++}`;
    const blurs = {};
    const blur = (sd) => { if (blurs[sd]) return blurs[sd]; const i = nid('b'); const fl = el('filter', { id: i, x: '-200%', y: '-200%', width: '500%', height: '500%' }, defs); el('feGaussianBlur', { stdDeviation: sd }, fl); return (blurs[sd] = `url(#${i})`); };
    const clipRect = (x, y, w_, h, r = 0) => { const i = nid('c'); el('rect', { x, y, width: w_, height: h, rx: r }, el('clipPath', { id: i }, defs)); return `url(#${i})`; };
    function T(p, x, y, s, { fs = 14, fw = 400, cls = 'fg', anchor = 'start', mono = false, ls = null } = {}) {
      const n = el('text', { x, y, 'font-size': fs, 'font-weight': fw, class: `${cls}${mono ? ' m' : ''}`, 'text-anchor': anchor }, p);
      if (ls) n.style.letterSpacing = ls;
      n.textContent = s; return n;
    }
    const icon = (p, k, cx, cy, s = 16, cls = 'f4-ic') => el('path', { d: ICON[k], class: cls, transform: `translate(${f(cx - s / 2)} ${f(cy - s / 2)}) scale(${(s / 24).toFixed(4)})` }, p);
    const kglyph = (p, cx, cy, size = 14) => { const k = size / 980; const g = el('g', { class: 'kg', transform: `translate(${f(cx - 400 * k)} ${f(cy - 490 * k)}) scale(${k.toFixed(5)})` }, p); for (const d of KG) el('path', { d }, g); return g; };
    const rect = (p, x, y, w_, h, cls, rx = 0) => el('rect', { x, y, width: w_, height: h, rx, class: cls }, p);
    /** the dashboard's Card: surface, 1 px line, radius 8, the film's soft shadow (a blurred rect under it) */
    function card(p, x, y, w_, h, { r = 8, shadow = 0.16, cls = 'card' } = {}) {
      const g = el('g', {}, p);
      let shd = null;
      if (shadow) { shd = rect(g, x + 8, y + 10, w_ - 16, h - 12, 'shd', r); shd.setAttribute('filter', blur(9)); op(shd, shadow); }
      const body = el('rect', { x: x + 0.5, y: y + 0.5, width: w_ - 1, height: h - 1, rx: r - 0.5, class: cls, 'stroke-width': 1 }, g);
      return { g, body, shd, x, y, w: w_, h };
    }
    const divider = (p, x1, x2, y) => el('path', { d: `M${x1} ${y + 0.5}H${x2}`, class: 'div', 'stroke-width': 1 }, p);
    /** a tag chip (PROD, STAGING, DEPLOYED ...): 20 tall, 11/600 caps; kind: prod stg dev ok act prog bad. Returns the g with __w */
    function tag(p, x, y, s, kind, anchor = 'start') {
      const g = el('g', {}, p);
      const r = el('rect', { y: y + 0.5, height: 19, rx: 4, class: `f4-tag-${kind}`, 'stroke-width': 1 }, g);
      const n = T(g, 0, y + 14, s, { fs: 11, fw: 600, cls: `f4-tag-${kind}-t`, ls: '0.06em' });
      const cw = width(n) + 14, x0 = anchor === 'end' ? x - cw : anchor === 'middle' ? x - cw / 2 : x;
      attr(r, 'x', f(x0 + 0.5)); attr(r, 'width', (cw - 1).toFixed(2)); attr(n, 'x', f(x0 + 7));
      g.__w = cw; g.__x = x0; return g;
    }
    /** a plain value chip (a version, a region): surface, line, 12 px mono or sans */
    function chip(p, x, y, s, { mono = true, cls = 'fg', box = 'f4-region', anchor = 'start', fs = 12 } = {}) {
      const g = el('g', {}, p);
      const r = el('rect', { y: y + 0.5, height: 19, rx: 4, class: box, 'stroke-width': 1 }, g);
      const n = T(g, 0, y + 14, s, { fs, fw: 500, cls, mono });
      const cw = width(n) + 14, x0 = anchor === 'end' ? x - cw : anchor === 'middle' ? x - cw / 2 : x;
      attr(r, 'x', f(x0 + 0.5)); attr(r, 'width', (cw - 1).toFixed(2)); attr(n, 'x', f(x0 + 7));
      g.__w = cw; g.__x = x0; g.__t = n; g.__r = r; return g;
    }
    /** PROD + region, as the product draws a prod place */
    function place(p, x, y, region, tier = 'PROD', kind = 'prod') {
      const t1 = tag(p, x, y, tier, kind);
      const c = chip(p, x + t1.__w - 1, y, region, { mono: false, cls: 'mu' });
      const g = el('g', {}, p); g.appendChild(t1); g.appendChild(c); g.__w = t1.__w - 1 + c.__w; return g;
    }

    /** StatusMark in every state the film uses (fr.js mark, verbatim motion), centred at (cx, cy), 16 px box at r = 8.
        render(state, age, prev, {pie, t}) */
    function mark(p, cx, cy, { r = 8 } = {}) {
      const g = el('g', {}, p); tr(g, cx, cy);
      const k = r / 8;
      const bloomF = blur(+(4 * k).toFixed(2));
      const L = {};
      const layer = () => el('g', {}, g);
      L.bloom = el('circle', { r: 8 * k, class: 'bloom-ok', filter: bloomF }, layer());
      L.pulse = [0, 1].map(() => el('circle', { r: 8 * k, class: 'pulse-bad' }, g));
      L.glow = el('circle', { r: 9 * k, class: 'glow-act', filter: blur(+(3.5 * k).toFixed(2)) }, g);
      L.wait = layer(); el('circle', { r: 4.25 * k, class: 'mk-wait' }, L.wait);
      L.dep = layer(); el('circle', { r: 7.5 * k, class: 'mk-dep' }, L.dep);
      L.spin = el('path', { d: 'M0 -3.4a3.4 3.4 0 1 1 -3.4 3.4', class: 'mk-dep-g' }, el('g', { transform: `scale(${k})` }, L.dep));
      L.chk = layer(); el('circle', { r: 7.5 * k, class: 'mk-chk' }, L.chk);
      L.pie = el('path', { class: 'mk-chk-pie', transform: `scale(${k})` }, L.chk);
      L.ok = layer(); L.okDisc = el('circle', { r: 7.5 * k, class: 'mk-ok' }, L.ok);
      L.okRing = el('path', { class: 'mk-ok-ring' }, L.ok);
      L.tick = el('path', { d: 'M-3.1 0.2l2.1 2.1 4-4.3', class: 'mk-ok-g', transform: `scale(${k})`, pathLength: 1, 'stroke-dasharray': 1 }, L.ok);
      L.bad = layer(); el('circle', { r: 7.5 * k, class: 'mk-bad' }, L.bad);
      L.bang = el('g', {}, L.bad); el('path', { d: `M0 ${-3.3 * k}v${3.6 * k}M0 ${3 * k}h.01`, class: 'mk-bad-g' }, L.bang);
      L.dot = layer(); el('circle', { r: 3 * k, class: 'mk-dot' }, L.dot);
      L.pend = layer(); el('circle', { r: 7.5 * k, class: 'mk-chk' }, L.pend);
      el('path', { d: 'M12 7v5l3 2', class: 'mk-pend-g', transform: `scale(${(k * 16) / 24}) translate(-12 -12)` }, L.pend);
      L.held = layer(); el('circle', { r: 7.5 * k, class: 'f5-held' }, L.held);
      el('path', { d: `M${-1.8 * k} ${-3 * k}v${6 * k}M${1.8 * k} ${-3 * k}v${6 * k}`, class: 'f5-held-g', 'stroke-width': 1.6 }, L.held);
      const states = ['wait', 'dep', 'chk', 'ok', 'bad', 'dot', 'pend', 'held'];
      const render = function (state, age, prev, { pie = 0, t = 0 } = {}) {
        const fadeOut = clamp(age / 0.14);
        for (const s of states) {
          const n = L[s];
          if (s === state) {
            let o = 1, sc = 1;
            if (s === 'ok') {
              const ring = E.out(clamp(age / 0.36));
              attr(L.okRing, 'd', VG.arcPath(0, 0, 7.5 * k, 0, ring) || 'M0 0');
              op(L.okDisc, w(age, 0.14, 0.34));
              attr(L.tick, 'stroke-dashoffset', (1 - w(age, 0.22, 0.46, 'out')).toFixed(3));
              sc = 0.84 + 0.16 * pop(age / 0.55);
            } else if (s === 'bad') { sc = 0.55 + 0.45 * pop(age / 0.42); o = E.out(clamp(age / 0.1)); }
            else if (s === 'dot') { sc = 0.4 + 0.6 * pop(age / 0.4); o = E.out(clamp(age / 0.1)); }
            else { sc = 0.78 + 0.22 * pop(age / 0.36); o = E.out(clamp(age / 0.14)); }
            op(n, o); tr(n, 0, 0, sc);
          } else if (s === prev && fadeOut < 1) { op(n, 1 - fadeOut); tr(n, 0, 0, 1 - 0.15 * fadeOut); }
          else op(n, 0);
        }
        if (state === 'dep') { tr(L.spin.parentNode, 0, 0, k, (t * 300) % 360); op(L.glow, 0.75 + 0.25 * Math.sin(t * 4)); }
        else op(L.glow, 0);
        if (state === 'chk') attr(L.pie, 'd', VG.slice(0, 0, 4.25, 0, clamp(pie)) || 'M0 0');
        const bl = state === 'ok' ? clamp((age - 0.18) / 0.8) : state === 'dot' ? clamp((age - 0.05) / 0.7) : 1;
        if (bl > 0 && bl < 1) { op(L.bloom, (state === 'ok' ? 0.55 : 0.45) * Math.sin(Math.PI * Math.min(1, bl * 1.4)) * (1 - bl * 0.3)); tr(L.bloom, 0, 0, 1 + 1.6 * E.out(bl)); }
        else op(L.bloom, 0);
        L.pulse.forEach((c, i) => {
          const q = state === 'bad' ? clamp((age - 0.05 - i * 0.38) / 0.75) : 1;
          if (q > 0 && q < 1) { op(c, 0.7 * (1 - E.out(q))); tr(c, 0, 0, 1 + 1.9 * E.out(q)); } else op(c, 0);
        });
      };
      render.g = g;
      return render;
    }
    /** a mark driven by events [[t, state], ...] (state may be [state, pie]): ev(t, extra) renders it */
    function markEv(p, cx, cy, opts) {
      const m = mark(p, cx, cy, opts);
      const r = (evs, t, o = {}) => { const a = at(evs, t); m(a.cur, a.age, a.prev, { ...o, t }); return a; };
      r.g = m.g; return r;
    }
    /** a word that rolls to the next one: two text nodes at one baseline; render(from, to, age): out 140 ms up, in 300 ms from below */
    function roll(p, x, y, opts = {}, dy = 7) {
      const g = el('g', {}, p);
      const a = T(g, x, y, '', opts), b = T(g, x, y, '', opts);
      const r = (from, to, age) => {
        if (from === to || age >= 0.4 || age < 0) { txt(a, age < 0 ? from : to); op(a, 1); tr(a, 0, 0); op(b, 0); return; }
        txt(a, from); txt(b, to);
        const q = clamp(age / 0.14); op(a, 1 - E.in(q)); tr(a, 0, -dy * E.in(q));
        const pp = clamp((age - 0.06) / 0.3); op(b, E.out(clamp(pp * 1.8))); tr(b, 0, dy * (1 - spring(pp)));
      };
      r.g = g; r.a = a; r.b = b; return r;
    }
    /** a spring entrance: n fades in over 140 ms and travels dy px on the 3 % spring over 360 ms (age = time since it starts) */
    const enter = (n, age, dy = 8, dx = 0, s0 = 1) => {
      if (age <= 0) { op(n, 0); return; }
      const q = clamp(age / 0.36), sp = spring(q);
      op(n, E.out(clamp(age / 0.14)));
      const ox = n.__ox || 0, oy = n.__oy || 0;
      tr(n, ox + dx * (1 - sp), oy + dy * (1 - sp), s0 === 1 ? 1 : s0 + (1 - s0) * pop(clamp(age / 0.4)));
    };
    /** a wire: the quiet hairline and a lit twin drawn along its length; render(frac, litOpacity, cls?) */
    function wire(p, d, { lit = 'w-ok', quiet = 'w-q' } = {}) {
      const g = el('g', {}, p);
      const q = el('path', { d, class: quiet }, g);
      const l = el('path', { d, class: lit, pathLength: 1, 'stroke-dasharray': '1 1' }, g);
      const probe = el('path', { d }, defs); const L = probe.getTotalLength(); const T_ = [];
      for (let i = 0; i <= Math.ceil(L); i++) { const P = probe.getPointAtLength(Math.min(L, i)); T_.push([P.x, P.y]); } probe.remove();
      const pt = (s) => { const v = clamp(s) * L, i = Math.floor(v), fr = v - i, a = T_[i], b = T_[Math.min(T_.length - 1, i + 1)]; return [a[0] + (b[0] - a[0]) * fr, a[1] + (b[1] - a[1]) * fr]; };
      const r = (frac, o = 1, cls = null, from = 0) => {
        if (cls) attr(l, 'class', cls);
        attr(l, 'stroke-dasharray', `${Math.max(0, frac - from).toFixed(4)} 2`); attr(l, 'stroke-dashoffset', (-from).toFixed(4));
        op(l, frac > from ? o : 0);
      };
      r.g = g; r.q = q; r.l = l; r.pt = pt; r.L = L; return r;
    }
    /** the film's packet: core, blurred glow, three trail dots; render(pf, t, o): pf(time) -> [x, y] along its path */
    function packet(p, cls = 'packet') {
      const g = el('g', {}, p);
      const trail = [0.1, 0.18, 0.32].map((o) => { const c = el('circle', { r: 3, class: cls }, g); c.__o = o; return c; });
      const glow = el('circle', { r: 7, class: cls === 'packet' ? 'packet-glow' : cls, filter: blur(3) }, g);
      const core = el('circle', { r: 3.5, class: cls }, g);
      op(glow, 0.45);
      const r = (pf, t, o = 1) => {
        op(g, o); if (o <= 0) return;
        const [x, y] = pf(t); tr(core, x, y); tr(glow, x, y);
        trail.forEach((c, i) => { const [qx, qy] = pf(t - 0.018 * (3 - i)); tr(c, qx, qy, 0.7 + 0.1 * i); op(c, c.__o); });
      };
      r.g = g; return r;
    }
    /** one hop along a wire: from t0 to t1 eased (io), visible a little before and after; render(t) -> progress or -1 */
    function hop(pk, wr, t0, t1, t, { from = 0, to = 1 } = {}) {
      if (t < t0 - 0.05 || t > t1 + 0.12) return -1;
      const o = w(t, t0 - 0.05, t0 + 0.1) * (1 - w(t, t1 - 0.08, t1 + 0.04));
      const pf = (tt) => wr.pt(lerp(from, to, E.io(clamp((tt - t0) / (t1 - t0)))));
      pk(pf, t, o);
      return clamp((t - t0) / (t1 - t0));
    }
    /** a crossfade with travel over a set of nodes {key: g} (status words, tags): the current one enters on the 3 % spring
        (140 ms fade, 360 ms travel), the previous one lifts out (120 ms); every other one is hidden */
    const swap = (nodes, cur, prev, age, dy = 6) => {
      for (const s in nodes) {
        const n = nodes[s];
        if (s === cur) { op(n, E.out(clamp(age / 0.14))); tr(n, 0, dy * (1 - spring(clamp(age / 0.36)))); }
        else if (s === prev && age < 0.14) { const q = clamp(age / 0.12); op(n, 1 - E.in(q)); tr(n, 0, -dy * E.in(q)); }
        else op(n, 0);
      }
    };
    /** the pointer (a person acts): the film's cursor */
    function cursor(p) {
      const g = el('g', {}, p);
      el('path', { d: 'M0 0L0 15.5L3.9 11.8L6.6 18L9.2 16.9L6.6 10.8L11.8 10.8Z', class: 'cursor', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }, g);
      return g;
    }
    return { el, T, width, tr, op, attr, txt, clamp, pop, spring, lerp, E, w, k: VG.k, at, blur, clipRect, icon, kglyph, rect, card, divider, tag, chip, place, mark, markEv, roll, enter, wire, packet, hop, swap, cursor, defs, nid };
  }
  window.KC = { kit, ICON };
})();
