/* FEATURE VIGNETTES v2 ENGINE (vignettes-c, 2026-11-28): the seven feature cards drawn in the hero film's language (fr.js / film5.js).
   Each scene is the film's kind of scene: an inline SVG drawn ONCE at build time and animated by a pure function render(T) that sets
   transforms, opacities, path data and text. T is ABSOLUTE scene time: t = T mod loop is the moment of the loop and k = floor(T / loop)
   the cycle, so a version advances every cycle and never rewinds (the loop resets through the next build, never an empty canvas).
   Kept from vignettes-b/vg.js (v6k), the page contract the owner signed:
   - lazy build: a host is built when it is within one viewport of the screen; until then its poster (layouts/_partials/landing-vignettes-c,
     generated from this scene at `rest`) stands, and the build paints identical pixels;
   - ONE card plays at a time: among the built hosts >= 35 % in view the most centred one takes the first turn; a turn is one loop (rest to
     the next rest), then the next card in view in page order plays; a card that loses its turn mid-loop finishes its cycle on screen and
     stops on its rest frame (off screen it seeks there at once); a scroll that settles on another card hands the turn to it;
   - reduced motion (or ?vg-reduced=1) keeps the posters; ?vg-t=<s> builds every host frozen at absolute time s; ?vg-fps=<n>;
   - the phone composition below 1024 px (the same query as vignettes.css), re-mounted on a flip with each clock kept;
   - `vg-play` on window (detail true/false) while a card plays (the nav's logo spin yields to it).
   Hosts are [data-vc]; the film's kit (VG from vignettes-b/vg.js) is loaded first and supplies the eases. Hooks: __vcSet(T), __vcSnap(T),
   __vcLoops(), __vcRest(name), __vcBuilt(), __vcStates(). */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => { const n = document.createElementNS(NS, tag); for (const a in attrs) if (attrs[a] != null) n.setAttribute(a, attrs[a]); if (parent) parent.appendChild(n); return n; };
  const defs = [];
  const VC = { def: (name, spec) => defs.push([name, spec]) };
  window.VC = VC;
  const q = new URLSearchParams(location.search);
  const freeze = q.has('vg-t') ? parseFloat(q.get('vg-t')) : null;
  const reduced = q.get('vg-reduced') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PHONE = matchMedia('(max-width: 1023px)');
  const hosts = () => [...document.querySelectorAll('[data-vc]')];
  const specOf = (name) => { const d = defs.find((x) => x[0] === name); return d && d[1]; };
  VC.spec = specOf;
  const live = [];
  let uid = 0;
  // the next rest at or after T (a card parks there; never backwards, so a version that arrived stays)
  const nextRest = (s, T) => { const n = Math.ceil((T - s.rest - 1e-6) / s.loop); return Math.max(s.rest, n * s.loop + s.rest); };
  function build(host, keepT) {
    const s = specOf(host.dataset.vc);
    if (!s || live.some((v) => v.host === host)) return null;
    host.textContent = '';
    const ph = PHONE.matches;
    const vb = s.vb(ph);
    const svg = el('svg', { viewBox: `0 0 ${vb[0]} ${vb[1]}`, class: 'vc-svg', role: 'img', 'aria-label': s.label || '' });
    host.appendChild(svg);
    const render = s.build(svg, ph, KC.kit(svg, `vc${uid++}`));
    const v = { host, s, render, T: freeze != null ? freeze : keepT != null ? keepT : s.rest, on: false, finishing: false, stopAt: 0, ratio: 0 };
    v.render(v.T);
    live.push(v);
    host.dataset.vgLive = '1';
    host.dataset.vgState = 'rest';
    return v;
  }
  const buildAll = () => { for (const h of hosts()) build(h); };
  let io = null, kick = () => {}, elect = () => {};
  PHONE.addEventListener('change', () => {
    const keep = live.map((v) => [v.host, v.T, v.on]);
    live.length = 0;
    for (const [host, T, on] of keep) {
      delete host.dataset.vgLive;
      const v = build(host, on ? T : nextRest(specOf(host.dataset.vc), T)); if (!v) continue;
      if (on) { v.on = true; host.dataset.vgState = 'play'; }
      if (io) { io.unobserve(host); io.observe(host); }
    }
    kick();
  });
  function start() {
    if (freeze != null) { buildAll(); document.documentElement.dataset.vcReady = '1'; return; }
    if (reduced) { document.documentElement.dataset.vcReady = '1'; return; }
    const MIN = 0.35;
    let cur = null, announced = null, gestureTimer = null, yRest = scrollY;
    const announce = () => { const on = !!cur && !document.hidden; if (on !== announced) { announced = on; dispatchEvent(new CustomEvent('vg-play', { detail: on })); } };
    const order = (v) => hosts().indexOf(v.host);
    const offC = (v) => { const r = v.host.getBoundingClientRect(); return Math.abs((r.top + r.bottom) / 2 - innerHeight / 2); };
    const centred = () => { let best = null, bd = 0; for (const v of live) { if (!(v.ratio >= MIN)) continue; const d = offC(v); if (!best || d < bd - 8 || (Math.abs(d - bd) <= 8 && order(v) < order(best))) { best = v; bd = d; } } return best; };
    const park = (v) => { v.on = false; v.finishing = false; v.T = nextRest(v.s, v.T - 0.25); v.render(v.T); v.host.dataset.vgState = 'rest'; };
    // a card that loses its turn: on screen it finishes its cycle (to the next rest) and stops there; off screen it seeks there
    const release = (v) => {
      if (!v.on) return;
      v.on = false;
      const R = nextRest(v.s, v.T - 0.25);
      if (!(v.ratio > 0.02) || document.hidden || R - v.T < 0.02) { park(v); return; }
      v.finishing = true; v.stopAt = R; v.host.dataset.vgState = 'finish';
    };
    const take = (v) => { v.on = true; v.finishing = false; v.turnEnd = nextRest(v.s, v.T + 0.05); v.host.dataset.vgState = 'play'; };
    elect = (forced) => {
      if (gestureTimer && !forced) return;                    // nothing is elected while a scroll is moving
      const keep = cur && live.includes(cur) && cur.ratio >= MIN;
      const win = forced || (keep ? cur : centred());
      if (win !== cur) { if (cur && live.includes(cur)) release(cur); cur = win; if (win) take(win); }
      else if (cur && !cur.on) take(cur);
      announce(); kick();
    };
    // a turn is one loop; at its end the next card in view (page order) plays
    const rotate = () => {
      const el2 = live.filter((v) => v.ratio >= MIN).sort((a, b) => order(a) - order(b));
      if (el2.length < 2 || !el2.includes(cur)) { cur.turnEnd += cur.s.loop; return; }
      const nx = el2[(el2.indexOf(cur) + 1) % el2.length];
      cur.on = false; cur.T = cur.turnEnd; cur.render(cur.T); cur.host.dataset.vgState = 'rest';
      cur = nx; take(nx);
    };
    addEventListener('scroll', () => {
      clearTimeout(gestureTimer);
      gestureTimer = setTimeout(() => {
        gestureTimer = null;
        const moved = Math.abs(scrollY - yRest) >= 120; yRest = scrollY;
        if (document.hidden) return;
        const c = centred();
        if (moved && c && c !== cur) elect(c); else elect();
      }, 150);
    }, { passive: true });
    io = new IntersectionObserver((es) => {
      for (const e of es) { const v = live.find((x) => x.host === e.target); if (v) v.ratio = e.intersectionRatio; }
      if (cur && !(cur.ratio >= MIN)) { release(cur); cur = null; }
      elect();
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
    const lazy = new IntersectionObserver((es) => { for (const e of es) { if (!e.isIntersecting) continue; lazy.unobserve(e.target); if (build(e.target)) io.observe(e.target); } }, { rootMargin: '100% 0px 100% 0px' });
    for (const h of hosts()) lazy.observe(h);
    document.addEventListener('visibilitychange', () => { announce(); kick(); });
    let last = null, running = false;
    const FPS = +(q.get('vg-fps') || 0), minDt = FPS ? 1000 / FPS - 2 : 0;
    const want = () => !document.hidden && live.some((v) => v.on || v.finishing);
    const tick = (now) => {
      if (!want()) { running = false; last = null; return; }
      if (minDt && last != null && now - last < minDt) { requestAnimationFrame(tick); return; }
      const dt = last == null ? 0 : Math.min(0.1, (now - last) / 1000);
      last = now;
      for (const v of live) {
        if (v.finishing) { v.T = Math.min(v.stopAt, v.T + dt); v.render(v.T); if (v.T >= v.stopAt) { v.finishing = false; v.host.dataset.vgState = 'rest'; } }
        else if (v.on) { v.T += dt; if (v === cur && v.T >= v.turnEnd) { v.T = v.turnEnd; v.render(v.T); rotate(); } else v.render(v.T); }
      }
      requestAnimationFrame(tick);
    };
    kick = () => { if (!running && want()) { running = true; requestAnimationFrame(tick); } };
    document.documentElement.dataset.vcReady = '1';
  }
  window.__vcBuilt = () => live.map((v) => v.host.dataset.vc);
  window.__vcSet = (T) => { buildAll(); for (const v of live) { v.T = T; v.render(T); } };
  window.__vcSnap = (name, T) => { buildAll(); const v = live.find((x) => x.host.dataset.vc === name); v.render(T); return v.host.innerHTML; };
  window.__vcLoops = () => Object.fromEntries(hosts().map((h) => [h.dataset.vc, (specOf(h.dataset.vc) || {}).loop]));
  window.__vcRest = (name) => { const s = specOf(name); return s ? s.rest : 0; };
  window.__vcStates = () => live.map((v) => [v.host.dataset.vc, v.host.dataset.vgState, +v.T.toFixed(3)]);
  const F = document.fonts;
  const go = () => (F ? Promise.all([F.load("600 16px 'Kuberik Page Inter'"), F.load("400 14px 'Kuberik Page Inter'"), F.load("500 14px 'Kuberik Page Mono'")]).then(() => F.ready) : Promise.resolve()).catch(() => {}).then(start);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else Promise.resolve().then(go);
})();
