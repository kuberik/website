/* FILM REPLICA ENGINE (film-lab). One inline SVG per film host, drawn ONCE at build time (every box is measured and placed then) and
   animated by a pure function render(t): each frame sets transforms, opacities, path data and a few text nodes. Nothing is laid out by the
   browser after the build, so no box can resize or jump unless the scene draws it doing so.
   Reuses the feature vignettes' kit (assets/js/vignettes-b/vg.js): VG.E (the 3 % spring and the bezier eases), VG.k (keyframes),
   VG.w (eased windows), VG.el, VG.arcPath, VG.slice. Adds: pop (a ~4 % overshoot spring for marks), the swap helper (a word that rolls
   to the next word), the mark (StatusMark in every state, with the designed transitions between them), and the clock.
   Clock: rAF, real time; pauses when the host is under 25 % in view or the tab is hidden; prefers-reduced-motion (or ?fr-reduced=1)
   shows the scene's still frame and never runs. ?fr-t=<s> freezes at a time (captures); window.__fr = { set, play, pause, t, L }. */
(() => {
  const { E, w, el } = VG;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // ~4 % overshoot, settled by p = 1 (marks and chips "pop"); VG's spring is the ~3 % one for panels and the card
  const pop = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-7 * p) * Math.cos(7 * p));
  const spring = E.spring;
  const lerp = (a, b, p) => a + (b - a) * p;
  const f = (v) => +v.toFixed(2);
  const tr = (n, x, y, s = 1, r = 0) => {
    const v = `translate(${f(x)} ${f(y)})${s !== 1 ? ` scale(${s.toFixed(4)})` : ''}${r ? ` rotate(${f(r)})` : ''}`;
    if (n.__tr !== v) { n.__tr = v; n.setAttribute('transform', v); }
  };
  // a fully transparent node also leaves the render tree (display none): WebKit repaints the whole inline SVG on any change inside it,
  // and still walks (and filters) every opacity-0 node while it does; off the tree they cost nothing (perf 2026-12-06, iPhone Safari)
  const op = (n, v) => { const s = v <= 0.002 ? '0' : v >= 0.998 ? '1' : v.toFixed(3); if (n.__op !== s) { n.__op = s; n.setAttribute('opacity', s); if (s === '0') n.setAttribute('display', 'none'); else if (n.hasAttribute('display')) n.removeAttribute('display'); } };
  const attr = (n, a, v) => { if (n['__' + a] !== v) { n['__' + a] = v; n.setAttribute(a, v); } };
  const txt = (n, s) => { if (n.textContent !== s) n.textContent = s; };
  function T(p, x, y, s, { fs = 14, fw = 400, cls = 'fg', anchor = 'start', mono = false } = {}) {
    const n = el('text', { x, y, 'font-size': fs, 'font-weight': fw, class: `${cls}${mono ? ' m' : ''}`, 'text-anchor': anchor }, p);
    n.textContent = s; return n;
  }
  const width = (n) => n.getComputedTextLength();
  let uid = 0;
  const clipRect = (svg, x, y, w_, h, r = 0) => {
    const d = svg.querySelector('defs') || el('defs', {}, svg); const id = `frc${uid++}`;
    el('rect', { x, y, width: w_, height: h, rx: r }, el('clipPath', { id }, d));
    return `url(#${id})`;
  };
  const blur = (svg, sd) => {
    const d = svg.querySelector('defs') || el('defs', {}, svg); const id = `frb${uid++}`;
    const fl = el('filter', { id, x: '-200%', y: '-200%', width: '500%', height: '500%' }, d);
    el('feGaussianBlur', { stdDeviation: sd }, fl);
    return `url(#${id})`;
  };

  /** events [[t, value], ...] sorted; before the first event the value is the LAST one (the loop wraps): -> {cur, prev, age} */
  function at(evs, t) {
    let cur = evs[evs.length - 1][1], prev = evs.length > 1 ? evs[evs.length - 2][1] : cur, t0 = -1e9;
    for (let i = 0; i < evs.length; i++) if (t >= evs[i][0]) { prev = i ? evs[i - 1][1] : evs[evs.length - 1][1]; cur = evs[i][1]; t0 = evs[i][0]; }
    return { cur, prev, age: t - t0 };
  }

  /** a word that rolls to the next one: nodes[i] stacked at the same baseline; out 140 ms (up, fade), in 300 ms (from below, spring) */
  function swap(nodes, evs, dy = 7) {
    return (t) => {
      const { cur, prev, age } = at(evs, t);
      nodes.forEach((n, i) => {
        if (i === cur) { const p = clamp((age - 0.06) / 0.3); op(n, E.out(clamp(p * 1.8))); tr(n, 0, dy * (1 - spring(p))); }
        else if (i === prev && age < 0.16) { const p = clamp(age / 0.14); op(n, 1 - E.in(p)); tr(n, 0, -dy * E.in(p)); }
        else op(n, 0);
      });
    };
  }

  /** StatusMark in every state the film uses, centred at (cx, cy), 16 px box. render(state, age, prev, {pie, t}) draws a state and its
      entrance: wait = hollow ring; dep = active disc, spinning arc, a soft active glow (the product's --k-glow-active); chk = progress
      disc and its pie; pend = progress disc and the clock (a check waiting to run); ok = success disc: the ring draws (360 ms), the tick strokes in (240 ms), a green bloom; bad = danger disc, the
      "!" pops (420 ms, 4 %), two red pulses; dot = the done dot (6 px) with a small bloom. */
  function mark(svg, p, cx, cy, { r = 8, pipe = false } = {}) {
    const g = el('g', {}, p); tr(g, cx, cy);
    const k = r / 8;
    const bloomF = blur(svg, 4 * k);
    const L = {};
    const layer = () => el('g', {}, g);
    L.bloom = el('circle', { r: 8 * k, class: 'bloom-ok', filter: bloomF }, layer());
    L.pulse = [0, 1].map(() => el('circle', { r: 8 * k, class: 'pulse-bad' }, g));
    L.glow = el('circle', { r: 9 * k, class: 'glow-act', filter: blur(svg, 3.5 * k) }, g);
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
    // pipe: the dashboard's PipeMark (pipeline steps, test rows, the check timer, Health checks rows): done is a FILLED success disc
    // (16 px) with a white check (10 px, stroke 3.2 on a 24 box), popping in 260 ms from 0.6 / 0.4 opacity, no bloom
    L.done = layer(); el('circle', { r: 8 * k, class: 'mk-done' }, L.done);
    el('path', { d: 'M5.5 12.5l4.5 4.5 8.5-9.5', class: 'mk-done-g', transform: `scale(${(k * 10) / 24}) translate(-12 -12)` }, L.done);
    const states = ['wait', 'dep', 'chk', 'ok', 'bad', 'dot', 'pend', 'done'];
    return function render(state, age, prev, { pie = 0, t = 0 } = {}) {
      if (pipe) { if (state === 'ok') state = 'done'; if (prev === 'ok') prev = 'done'; }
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
          } else if (s === 'done') { const q = E.out(clamp(age / 0.26)); sc = 0.6 + 0.4 * q; o = 0.4 + 0.6 * q; }
          else if (s === 'bad') { sc = 0.55 + 0.45 * pop(age / 0.42); o = E.out(clamp(age / 0.1)); }
          else if (s === 'dot') { sc = 0.4 + 0.6 * pop(age / 0.4); o = E.out(clamp(age / 0.1)); }
          else { sc = 0.78 + 0.22 * pop(age / 0.36); o = E.out(clamp(age / 0.14)); }
          op(n, o); tr(n, 0, 0, sc);
        } else if (s === prev && fadeOut < 1) { op(n, 1 - fadeOut); tr(n, 0, 0, 1 - 0.15 * fadeOut); }
        else op(n, 0);
      }
      if (state === 'dep') { tr(L.spin.parentNode, 0, 0, k, (t * 300) % 360); op(L.glow, 0.75 + 0.25 * Math.sin(t * 4)); }
      else op(L.glow, 0);
      if (state === 'chk') attr(L.pie, 'd', VG.slice(0, 0, 4.25, 0, clamp(pie)) || 'M0 0');
      // bloom: ok and dot become healthy with a soft green light
      const bl = state === 'ok' ? clamp((age - 0.18) / 0.8) : state === 'dot' ? clamp((age - 0.05) / 0.7) : 1;
      if (bl > 0 && bl < 1) { op(L.bloom, (state === 'ok' ? 0.55 : 0.45) * Math.sin(Math.PI * Math.min(1, bl * 1.4)) * (1 - bl * 0.3)); tr(L.bloom, 0, 0, 1 + 1.6 * E.out(bl)); }
      else op(L.bloom, 0);
      // two red pulses as a check fails
      L.pulse.forEach((c, i) => {
        const q = state === 'bad' ? clamp((age - 0.05 - i * 0.38) / 0.75) : 1;
        if (q > 0 && q < 1) { op(c, 0.7 * (1 - E.out(q))); tr(c, 0, 0, 1 + 1.9 * E.out(q)); } else op(c, 0);
      });
    };
  }

  /** mount a scene into a host: scene = { L, still, label, build(svg, phone) -> render(t) } */
  function mount(host, scene) {
    const q = new URLSearchParams(location.search);
    const freeze = q.has('fr-t') ? parseFloat(q.get('fr-t')) : null;
    const reduced = q.get('fr-reduced') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const PHONE = matchMedia('(max-width: 640px)');
    let render = null, t = freeze != null ? freeze : 0, playing = false, inView = false, last = 0, raf = 0, manual = false;
    const L = scene.L;
    function build() {
      host.textContent = '';
      const ph = PHONE.matches;
      const vb = scene.vb(ph);
      const svg = el('svg', { viewBox: `0 0 ${vb[0]} ${vb[1]}`, role: 'img', 'aria-label': scene.label }, null);
      host.appendChild(svg);
      host.dataset.frPhone = ph ? '1' : '0';
      render = scene.build(svg, ph, { T, mark, swap, at, clipRect, blur, tr, op, attr, txt, width, clamp, pop, spring, lerp });
      chips = scene.chapters ? chipBar() : null;
      draw();
    }
    /* chapter chips (HTML, absolutely placed over the frame's foot): a progress fill sweeps the active chip (transform only, no reflow);
       a press seeks to the chapter's start and the film plays its own transition from there; pressing the active chip never seeks */
    let chips = null;
    function chipBar() {
      const nav = document.createElement('nav'); nav.className = 'fr-chips'; nav.setAttribute('aria-label', 'Film chapters');
      const list = scene.chapters.map((c, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'fr-chip';
        const fill = document.createElement('span'); fill.className = 'fr-chip-fill'; fill.setAttribute('aria-hidden', 'true');
        const lab = document.createElement('span'); lab.className = 'fr-chip-label';
        // c.short: a phone label (CSS shows one of the two); without it the chip is film4's plain label
        if (c.short) { for (const [k, s] of [['long', c.name], ['short', c.short]]) { const x = document.createElement('span'); x.className = `fr-chip-${k}`; x.textContent = s; lab.appendChild(x); } }
        else lab.textContent = c.name;
        // c.icon: a 24-box outline path drawn before the label (the dashboard's icon set); on phones the chip shows the icon only
        if (c.icon) {
          const NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg'), pa = document.createElementNS(NS, 'path');
          sv.setAttribute('class', 'fr-chip-ic'); sv.setAttribute('viewBox', '0 0 24 24'); sv.setAttribute('aria-hidden', 'true'); pa.setAttribute('d', c.icon);
          sv.appendChild(pa); b.append(fill, sv, lab); b.setAttribute('aria-label', c.name); b.title = c.name;
        } else b.append(fill, lab);
        nav.appendChild(b);
        b.addEventListener('click', () => { if (cur === i) return; t = c.t0 + 0.001; draw(); });
        return { b, fill, t0: c.t0, t1: i + 1 < scene.chapters.length ? scene.chapters[i + 1].t0 : L };
      });
      // data-fr-chips="<id>" docks the bar in that element (the landing hero puts it above the window, where the old chapter bar was);
      // the element may hold a server-rendered copy of the bar at t = 0 (no-JS, no shift), which this replaces with identical boxes
      const dock = host.dataset.frChips ? document.getElementById(host.dataset.frChips) : null;
      if (dock) { dock.textContent = ''; dock.appendChild(nav); } else host.appendChild(nav);
      let cur = -1, lastP = '';
      return (tt) => {
        const i = list.findIndex((c) => tt >= c.t0 && tt < c.t1);
        if (i !== cur) { list.forEach((c, j) => { c.b.classList.toggle('on', j === i); c.b.setAttribute('aria-current', j === i ? 'step' : 'false'); if (j !== i) c.fill.style.transform = 'scaleX(0)'; }); cur = i; }
        const c = list[i]; const p = ((tt - c.t0) / (c.t1 - c.t0)).toFixed(3);
        if (p !== lastP) { lastP = p; c.fill.style.transform = `scaleX(${p})`; }
      };
    }
    const draw = () => { const tt = ((reduced && freeze == null ? scene.still : t) % L + L) % L; render(tt); if (chips) chips(tt); };
    const loop = (now) => {
      raf = 0;
      if (!playing) return;
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      t += dt; draw();
      raf = requestAnimationFrame(loop);
    };
    const want = () => !manual && freeze == null && !reduced && inView && !document.hidden;
    const sync = () => {
      if (want() && !playing) { playing = true; last = performance.now(); raf = requestAnimationFrame(loop); host.dataset.frState = 'play'; }
      else if (!want() && playing) { playing = false; if (raf) cancelAnimationFrame(raf); raf = 0; host.dataset.frState = 'pause'; }
    };
    const go = () => {
      build();
      new IntersectionObserver((es) => { for (const e of es) inView = e.intersectionRatio >= 0.25; sync(); }, { threshold: [0, 0.25, 0.5, 1] }).observe(host);
      document.addEventListener('visibilitychange', sync);
      PHONE.addEventListener('change', build);
      host.dataset.frReady = '1';
    };
    const api = {
      L, t: () => t,
      set(v) { manual = true; sync(); t = v; draw(); },
      play() { manual = false; sync(); },
      pause() { manual = true; sync(); },
      phone: () => PHONE.matches
    };
    (window.__frs = window.__frs || {})[host.dataset.fr] = api; if (!window.__fr) window.__fr = api;
    const F = document.fonts;
    (F ? Promise.all([F.load("600 16px 'Kuberik Page Inter'"), F.load("400 14px 'Kuberik Page Inter'"), F.load("500 14px 'Kuberik Page Mono'")]).then(() => F.ready) : Promise.resolve()).catch(() => {}).then(go);
  }

  const scenes = {};
  window.FR = { def: (name, s) => { scenes[name] = s; }, mount, scenes };
  const boot = () => { for (const h of document.querySelectorAll('[data-fr]')) if (scenes[h.dataset.fr]) mount(h, scenes[h.dataset.fr]); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else Promise.resolve().then(boot);
})();
