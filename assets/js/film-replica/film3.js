/* THE FULL FILM (film-lab, replica v3 = v2 + fixes: page-CSS-proof class names (base.css .btn/.pill set a CSS height that beat the SVG
   attribute: Approve drew 44 px, the env pills 36), Release/Fix bodies carry the release list, the packet leaves along the card's
   gutter, the loop restarts on 4.45.0-45 with a fade (never a roll down)). v2 notes follow.
   THE FULL FILM (film-lab, replica v2): one card for checkout-api, six chapters, 48.5 s loop. The header (title, context, version) and the env
   strip stay on the card the whole time; the body below them is the chapter's ONE focal component, swapped in place (out 180 ms, in 240 ms +
   a 10 px spring) while the card's height springs to the new body (550 ms, ~3 %). Nothing reflows: every box is placed once at build.
     Release   0.0  PR #112 "Add Apple Pay to checkout" (Emma Clarke) is released as 4.46.0-46; the build runs to dev, then staging
     Gates     7.0  prod's gates pass one by one: deploy window, staging baked, payments-svc, then Olivia Bennett's approval (cursor press)
     Canary   15.0  us-east-1: 10 % -> smoke-test passes -> 50 % -> 100 %
     Rollback 24.0  the clip (rollback.js, from its bake on): HighErrorRate fails, "Rolled back automatically" springs in, 4.45 comes back healthy
     Fix      34.7  PR #113 "Retry Apple Pay tokens on timeout" (Liam Foster) is released as 4.47.0-47 and runs briskly to prod
     All sites 41.0 waves 2 and 3 take 4.47.0-47 region by region; 7 of 7; hold, then the next loop's release
   Parts (card, strip, packet, banner, marks, rows, chips) come from the rollback clip and fr.js. */
FR.def('film3', {
  L: 48.5, still: 48.2,
  chapters: [{ name: 'Release', t0: 0 }, { name: 'Gates', t0: 7.0 }, { name: 'Canary', t0: 15.0 }, { name: 'Rollback', t0: 24.0 }, { name: 'Fix', t0: 34.7 }, { name: 'All sites', t0: 41.0 }],
  label: 'Kuberik delivering checkout-api: version 4.46.0-46 is released and deploys to dev and staging, passes prod gates and a canary in us-east-1, fails its HighErrorRate health check and is rolled back automatically to 4.45.0-45; the fix 4.47.0-47 is released and rolls out to all seven places',
  vb: (ph) => (ph ? [358, 564] : [960, 584]),
  build(svg, ph, K) {
    const { T, mark, swap, at, clipRect, blur, tr, op, attr, txt, width, clamp, pop, spring, lerp } = K;
    const { el, E, w } = VG;
    const L = 48.5;
    const C = { rel: 0, gates: 7.0, can: 15.0, rb: 24.0, fix: 34.7, all: 41.0 };
    const wrapAge = (t, a) => (t >= a ? t - a : t + L - a);
    // rollback (the clip's times, shifted so its bake starts with the chapter)
    const D1 = 24.0, H1 = [24.8, 25.6], F = 26.7, B = 27.5, A2 = 28.7, D2 = 29.6, H2 = [30.2, 30.7, 31.2], OK = 31.9, BAKE = 300;
    const bar1 = (t) => clamp((t - D1) / 5.0), bar2 = (t) => clamp((t - D2) / (OK - D2));
    // release / fix
    const REL = 1.6, FIXREL = C.fix + 1.6;

    const [VW, VH] = ph ? [358, 564] : [960, 584];
    const CW = ph ? 342 : 760, CX = (VW - CW) / 2, CY = ph ? 12 : 24, pad = ph ? 16 : 24;
    const HH = ph ? 76 : 64, SY = HH, SH = ph ? 60 : 68, scy = SY + SH / 2, BY = SY + SH + (ph ? 14 : 18);
    const IX = pad, IW = CW - 2 * pad;

    // ---- ground + card
    const d = svg.querySelector('defs') || el('defs', {}, svg);
    const pat = el('pattern', { id: 'frf-dots', width: 16, height: 16, patternUnits: 'userSpaceOnUse' }, d);
    el('circle', { cx: 2, cy: 2, r: 0.9, class: 'dot' }, pat);
    el('rect', { x: 0, y: 0, width: VW, height: VH, class: 'ground' }, svg);
    el('rect', { x: 0, y: 0, width: VW, height: VH, fill: 'url(#frf-dots)', opacity: 0.8 }, svg);
    const root = el('g', {}, svg); tr(root, CX, CY);
    const sa = el('rect', { x: 14, y: 16, width: CW - 28, rx: 10, class: 'shd', filter: blur(svg, 16) }, root); sa.style.opacity = 'var(--f-shd-a)';
    const sb = el('rect', { x: 0, y: 1, width: CW, rx: 10, class: 'shd', filter: blur(svg, 1) }, root); sb.style.opacity = 'var(--f-shd-b)';
    const card = el('rect', { x: 0.5, y: 0.5, width: CW - 1, rx: 9.5, class: 'card', 'stroke-width': 1 }, root);
    const setH = (h) => { attr(card, 'height', (h - 1).toFixed(2)); attr(sb, 'height', h.toFixed(2)); attr(sa, 'height', Math.max(4, h - 26).toFixed(2)); };

    // ---- header: title, context (none | PROD | PROD us-east-1), version
    const hdr = el('g', {}, root);
    const title = T(hdr, pad, ph ? 31 : 39, 'checkout-api', { fs: ph ? 18 : 20, fw: 600 }); title.style.letterSpacing = '-0.018em';
    const chip = (p, x, y, s, cls = 'chip-prod', tcls = 'prodf') => {
      const g = el('g', {}, p);
      const r = el('rect', { x: x + 0.5, y: y + 0.5, height: 19, rx: 4, class: cls, 'stroke-width': 1 }, g);
      const n = T(g, x + 7, y + 14, s, { fs: 11, fw: 600, cls: tcls }); n.style.letterSpacing = '0.06em';
      const cw = width(n) + 14; attr(r, 'width', (cw - 1).toFixed(2)); return cw;
    };
    const [hx, hy] = ph ? [pad, 42] : [pad + width(title) + 14, 25];
    const ctx = [el('g', {}, hdr), el('g', {}, hdr), el('g', {}, hdr)];
    chip(ctx[1], hx, hy, 'PROD');
    const pw = chip(ctx[2], hx, hy, 'PROD');
    T(ctx[2], hx + pw + 10, hy + 15, 'us-east-1', { fs: ph ? 13 : 14, fw: 500, cls: 'mu' });
    const ctxSwap = swap(ctx, [[C.rel, 0], [C.gates, 1], [C.can, 2], [C.fix, 0], [C.all, 1]], 6);
    const verG = el('g', { 'clip-path': clipRect(svg, CW - pad - 140, ph ? 12 : 18, 140, ph ? 28 : 32) }, hdr);
    const vers = ['4.47.0-47', '4.46.0-46', '4.45.0-45'].map((s) => T(el('g', {}, verG), CW - pad, ph ? 31 : 39, s, { fs: ph ? 14 : 16, fw: 500, anchor: 'end', mono: true }).parentNode);
    const verSwap0 = swap(vers, [[0, 2], [REL, 1], [A2, 2], [FIXREL, 0]], ph ? 16 : 18);
    const WRAP = 0.3;
    const verSwap = (t) => {
      verSwap0(t);
      if (t > L - WRAP) { op(vers[0], 1 - E.in(clamp((t - (L - WRAP)) / WRAP))); tr(vers[0], 0, 0); }
      else if (t < WRAP + 0.06) { op(vers[0], 0); op(vers[2], E.out(clamp((t - 0.06) / WRAP))); tr(vers[2], 0, 0); }
    };
    el('path', { d: `M0 ${HH + 0.5}H${CW}`, class: 'div', 'stroke-width': 1 }, root);

    // ---- env strip: dev · staging · prod (wave 1 | 2 | 3). The phone drops the words (the body says them).
    const strip = el('g', {}, root);
    const PH_ = 30, py = scy - PH_ / 2, GAP = ph ? 16 : 40;
    const SW = ['Deployed', 'Deploying', 'Waiting'], SWC = ['mu', 'actf', 'sb'], SIX = { dot: 0, dep: 1, wait: 2 };
    let x = pad;
    const hitF = blur(svg, 2.5);
    const pill = (name, ev, prod = false) => {
      const g = el('g', {}, strip), x0 = x;
      const r = el('rect', { x: x0 + 0.5, y: py + 0.5, height: PH_ - 1, rx: 6, class: prod ? 'pill-prod' : 'fr-pill', 'stroke-width': 1 }, g);
      const n = T(g, x0 + 11, scy + 4.5, name, { fs: 13, fw: 500 });
      const marks = [];
      let cx = x0 + 11 + width(n) + 14;
      for (const e of ev) { marks.push({ m: mark(svg, g, cx, scy), ev: e }); cx += prod && marks.length > 0 ? 17 : 0; }
      cx = marks.length ? (prod ? cx - 17 + 4.25 : cx + 8) : cx;
      let words = null, wsw = null;
      if (!ph) {
        const list = prod ? PW : SW, cls = prod ? PWC : SWC;
        words = list.map((s, i) => T(el('g', {}, g), cx + 9, scy + 4.5, s, { fs: 13, fw: prod ? 500 : 400, cls: cls[i] }).parentNode);
        cx += 9 + Math.max(...words.map((q) => width(q.firstChild)));
        wsw = swap(words, (prod ? PWEV : ev[0].map(([t, s]) => [t, SIX[s]])), 6);
      }
      const pw_ = cx + 11 - x0; attr(r, 'width', (pw_ - 1).toFixed(2));
      const hit = el('rect', { x: x0 + 0.5, y: py + 0.5, width: pw_ - 1, height: PH_ - 1, rx: 6, class: 'pill-hit', filter: hitF, opacity: 0 }, g);
      x += pw_;
      return { x0, x1: x0 + pw_, cx: x0 + pw_ / 2, marks, wsw, hit };
    };
    const wire = () => { el('path', { d: `M${x} ${scy + 0.5}H${x + GAP}`, class: 'wire', 'stroke-width': 1 }, strip); x += GAP; };
    // the strip's states
    const DEV = [[REL, 'wait'], [3.0, 'dep'], [3.9, 'dot'], [FIXREL, 'wait'], [37.05, 'dep'], [37.5, 'dot']];
    const STG = [[REL, 'wait'], [4.85, 'dep'], [5.8, 'dot'], [FIXREL, 'wait'], [37.95, 'dep'], [38.4, 'dot']];
    const W1 = [[REL, 'wait'], [12.6, 'dep'], [D1, 'chk'], [F + 0.15, 'bad'], [A2, 'dep'], [D2, 'chk'], [OK + 0.05, 'dot'], [FIXREL, 'wait'], [38.95, 'dep'], [39.8, 'dot']];
    const W2 = [[REL, 'wait'], [41.8, 'dep'], [43.1, 'dot']], W3 = [[REL, 'wait'], [43.6, 'dep'], [45.2, 'dot']];
    const PW = ['Deployed', 'Waiting', 'Deploying', 'Checking', 'Failed'], PWC = ['okf', 'sb', 'actf', 'progf', 'badf'];
    const PWEV = [[REL, 1], [12.6, 2], [D1, 3], [F + 0.15, 4], [A2, 2], [D2, 3], [OK + 0.05, 0], [FIXREL, 1], [38.95, 2], [39.8, 0], [41.8, 2], [45.2, 0]];
    const pDev = pill('dev', [DEV]); wire();
    const pStg = pill('staging', [STG]); wire();
    const pProd = pill('prod', [W1, W2, W3], true);
    el('path', { d: `M0 ${SY + SH + 0.5}H${CW}`, class: 'div', 'stroke-width': 1 }, root);

    // ---- bodies (one per chapter), all at BY
    const body = (h) => { const g = el('g', {}, root); g.__h = h; return g; };
    const stag = (items, age) => { for (const [n, dl] of items) { const a = age - dl; op(n, E.out(clamp(a / 0.2))); tr(n, n.__x || 0, (n.__y || 0) + 8 * (1 - spring(clamp(a / 0.4)))); } };
    const placed = (p, x0, y0) => { const g = el('g', {}, p); g.__x = x0; g.__y = y0; tr(g, x0, y0); return g; };
    const ROW = ph ? 46 : 48;
    const rowsBox = (p, y0, n, rh = ROW) => {
      el('rect', { x: IX + 0.5, y: y0 + 0.5, width: IW - 1, height: rh * n - 1, rx: 8, class: 'inner', 'stroke-width': 1 }, p);
      const clip = el('g', { 'clip-path': clipRect(svg, IX + 1, y0 + 1, IW - 2, rh * n - 2, 7.5) }, p);
      for (let i = 1; i < n; i++) el('path', { d: `M${IX + 1} ${y0 + rh * i + 0.5}H${IX + IW - 1}`, class: 'div', 'stroke-width': 1 }, p);
      return clip;
    };
    const flashOf = (clip, y0, rh) => el('rect', { x: IX, y: y0, width: IW, height: rh, class: 'row-ok', opacity: 0 }, clip);
    const okFlash = (n, s) => op(n, s.cur === 'ok' && s.age < 1 ? 0.7 * Math.sin(Math.PI * clamp(s.age / 0.9)) : 0);

    // RELEASE / FIX: the PR, and the service's release list with the new release on top (Building -> Released)
    const RH = ph ? 44 : 46, RY = 104;
    function releasePanel(t0, pr, num, author, initials, list) {
      const g = body(RY + RH * list.length), items = [];
      const l1 = placed(g, 0, 0); items.push([l1, 0.2]);
      const ic = el('g', {}, l1); tr(ic, pad + 11, 17);
      el('circle', { r: 11, class: 'pr-merged' }, ic);
      el('path', { d: 'M-3.5 -5v10M-3.5 -1.5c0 3.5 7 2 7 5.5', class: 'pr-glyph' }, ic);
      el('circle', { cx: -3.5, cy: -5, r: 1.6, class: 'pr-dot' }, ic); el('circle', { cx: 3.5, cy: 4.5, r: 1.6, class: 'pr-dot' }, ic);
      const tt = T(l1, pad + 32, 22, pr, { fs: ph ? 14 : 15, fw: 600 });
      T(l1, pad + 32 + width(tt) + 8, 22, num, { fs: 13, fw: 400, cls: 'mu', mono: true });
      const l2 = placed(g, 0, 0); items.push([l2, 0.35]);
      el('circle', { cx: pad + 32 + 9, cy: 45, r: 9, class: 'avatar' }, l2);
      T(l2, pad + 32 + 9, 48.5, initials, { fs: 8.5, fw: 600, cls: 'avatar-t', anchor: 'middle' });
      T(l2, pad + 32 + 24, 49.5, `${author} merged into main`, { fs: 13, fw: 400, cls: 'mu' });
      const l3 = placed(g, 0, 0); items.push([l3, 0.5]);
      T(l3, pad, RY - 12, 'Releases', { fs: 14, fw: 600 });
      const clip = rowsBox(l3, RY, list.length, RH);
      const tRel = t0 + (REL - C.rel);
      const ev = [[t0, 'pend'], [tRel, 'ok']];
      let m = null, fl = null, wsw = null;
      list.forEach(([ver, title, right], i) => {
        const y0 = RY + RH * i, cy = y0 + RH / 2;
        const row = i ? l3 : placed(g, 0, 0);
        if (!i) { items.push([row, 0.75]); fl = flashOf(clip, y0, RH); }
        const mk = mark(svg, row, IX + 22, cy);
        if (i) mk('ok', 9, 'ok'); else m = mk;
        T(row, IX + 42, cy + 4.5, ver, { fs: 13, fw: 500, cls: i ? 'mu' : 'fg', mono: true });
        if (!ph) T(row, IX + 150, cy + 4.5, title, { fs: 13, cls: i ? 'mu' : 'fg' });
        if (i) T(row, IX + IW - 18, cy + 4.5, right, { fs: 13, cls: 'sb', anchor: 'end' });
        else wsw = swap(['Building', 'Released'].map((s_, j) => T(el('g', {}, row), IX + IW - 18, cy + 4.5, s_, { fs: 13, fw: 500, cls: j ? 'okf' : 'progf', anchor: 'end' }).parentNode), [[t0, 0], [tRel, 1]], 6);
      });
      g.from = [IX + 22 - 10, RY + RH / 2];
      g.render = (t, age) => { stag(items, age); const s = at(ev, t); m(s.cur, s.age, s.prev, { t }); okFlash(fl, s); wsw(t); };
      return g;
    }
    const relP = releasePanel(C.rel, 'Add Apple Pay to checkout', '#112', 'Emma Clarke', 'EC',
      [['4.46.0-46', 'Add Apple Pay to checkout'], ['4.45.0-45', 'Show saved cards first', 'Yesterday'], ['4.44.0-44', 'Faster address lookup', '3 days ago']]);
    const fixP = releasePanel(C.fix, 'Retry Apple Pay tokens on timeout', '#113', 'Liam Foster', 'LF',
      [['4.47.0-47', 'Retry Apple Pay tokens on timeout'], ['4.46.0-46', 'Add Apple Pay to checkout', 'Rolled back'], ['4.45.0-45', 'Show saved cards first', 'Yesterday']]);

    // GATES: four rows pass in turn; the approval is pressed
    const gatesP = (() => {
      const g = body(28 + 4 * ROW);
      T(g, pad, 16, 'Gates', { fs: 14, fw: 600 });
      const cnt = [0, 1, 2, 3, 4].map((i) => T(el('g', {}, g), CW - pad, 16, `${i} of 4 passed`, { fs: 13, fw: 500, cls: i === 4 ? 'okf' : 'mu', anchor: 'end' }).parentNode);
      const G = [[7.9, 'Deploy window', 'Mon–Thu, 09:00–17:00 UTC'], [8.7, 'Staging baked', '4.46.0-46 healthy for 30m'], [9.5, 'payments-svc', 'Needs 4.12.0 in prod'], [11.15, 'Approval', 'Needs 1 approver']];
      const cntSw = swap(cnt, [[C.gates, 0], ...G.map(([t], i) => [t, i + 1])], 6);
      const clip = rowsBox(g, 28, 4);
      const rows = G.map(([tp, name, det], i) => {
        const y0 = 28 + ROW * i, cy = y0 + ROW / 2;
        const fl = flashOf(clip, y0, ROW);
        const m = mark(svg, g, IX + 22, cy);
        T(g, IX + 42, cy + 5, name, { fs: 14, fw: 500 });
        let detSw = null;
        if (!ph) {
          const ds = (i === 3 ? [det, 'Olivia Bennett'] : [det]).map((s) => T(el('g', {}, g), IX + Math.round(IW * 0.4), cy + 4.5, s, { fs: 13, cls: 'mu' }).parentNode);
          if (i === 3) detSw = swap(ds, [[C.gates, 0], [tp, 1]], 6);
        }
        const words = ['Pending', 'Passed'].map((s, j) => T(el('g', {}, g), IX + IW - 18, cy + 4.5, s, { fs: 13, fw: 500, cls: j ? 'okf' : 'progf', anchor: 'end' }).parentNode);
        const ev = [[C.gates, 'pend'], [tp, 'ok']];
        return { fl, m, ev, detSw, wsw: swap(words, [[C.gates, 0], [tp, 1]], 6), words };
      });
      // the approval's button (blue-700, the product's .btn-primary) sits where its word will be
      const btn = el('g', {}, g); const bw = 78, bh = 28, ay = 28 + ROW * 3 + ROW / 2;
      tr(btn, IX + IW - 16 - bw / 2, ay);
      el('rect', { x: -bw / 2, y: -bh / 2, width: bw, height: bh, rx: 6, class: 'fr-btn' }, btn);
      T(btn, 0, 4.5, 'Approve', { fs: 13, fw: 500, cls: 'fr-btn-t', anchor: 'middle' });
      g.btn = [IX + IW - 16 - bw / 2, ay];
      g.render = (t, age) => {
        cntSw(t);
        rows.forEach((r, i) => {
          const s = at(r.ev, t); r.m(s.cur, s.age, s.prev, { t }); okFlash(r.fl, s);
          if (r.detSw) r.detSw(t);
          if (i === 3) { if (t >= 11.15) r.wsw(t); else op(r.words[1], 0); r.words[0].__op = '0'; r.words[0].setAttribute('opacity', 0); }
          else r.wsw(t);
        });
        // press: 10.95 shrink 4 %, back by 11.07; the button leaves 11.10-11.25
        const press = t >= 10.95 && t < 11.15 ? 1 - 0.04 * Math.sin(Math.PI * clamp((t - 10.95) / 0.16)) : 1;
        op(btn, t < 11.1 ? 1 : 1 - E.out(clamp((t - 11.1) / 0.15)));
        tr(btn, g.btn[0], g.btn[1], press);
      };
      return g;
    })();

    // CANARY: four steps across, and the traffic on the new build
    const canP = (() => {
      const g = body(ph ? 160 : 168);
      T(g, pad, 16, 'Canary', { fs: 14, fw: 600 });
      const of = T(g, CW - pad, 16, 'of traffic', { fs: 13, cls: 'mu', anchor: 'end' });
      const pc = ['0%', '10%', '50%', '100%'].map((s) => T(el('g', {}, g), CW - pad - width(of) - 5, 16, s, { fs: 13, fw: 600, cls: 'fg', anchor: 'end' }).parentNode);
      const pcSw = swap(pc, [[C.can, 0], [15.9, 1], [19.4, 2], [21.2, 3]], 6);
      el('rect', { x: IX + 0.5, y: 28.5, width: IW - 1, height: 95, rx: 8, class: 'inner', 'stroke-width': 1 }, g);
      const S = [['10%', 'Stage 1', 15.6, 17.0], ['smoke-test', 'Test', 17.4, 18.6], ['50%', 'Stage 2', 19.0, 20.4], ['100%', 'Stage 3', 20.8, 22.0]];
      const xs = S.map((_, i) => IX + IW * (i + 0.5) / 4), my = 28 + 34;
      const lines = [];
      for (let i = 0; i < 3; i++) {
        el('path', { d: `M${xs[i] + 13} ${my + 0.5}H${xs[i + 1] - 13}`, class: 'wire', 'stroke-width': 1.5 }, g);
        const l = el('rect', { x: xs[i] + 13, y: my - 0.25, width: xs[i + 1] - xs[i] - 26, height: 1.5, class: 'fill-ok' }, g); lines.push(l);
      }
      const steps = S.map(([n, sub, td, tk], i) => {
        const m = mark(svg, g, xs[i], my);
        T(g, xs[i], my + 32, n, { fs: ph ? 12 : 13, fw: 500, anchor: 'middle' });
        T(g, xs[i], my + 49, sub, { fs: 12, cls: 'mu', anchor: 'middle' });
        return { m, ev: [[C.can, 'pend'], [td, 'dep'], [tk, 'ok']], tk };
      });
      const ty = 146;
      T(g, pad, ty, 'Traffic on 4.46.0-46', { fs: 13, cls: 'mu' });
      const bx = ph ? pad : pad + 150, bw = CW - pad - bx, byy = ph ? ty + 8 : ty - 7;
      el('rect', { x: bx, y: byy, width: bw, height: 6, rx: 3, class: 'track' }, g);
      const bc = el('g', { 'clip-path': clipRect(svg, bx, byy, bw, 6, 3) }, g);
      const bf = el('rect', { x: bx, y: byy, width: bw, height: 6, class: 'fill-act' }, bc);
      const traffic = (t) => (t < 15.6 ? 0 : t < 19.0 ? 0.1 * E.out(clamp((t - 15.6) / 0.6)) : t < 20.8 ? 0.1 + 0.4 * E.out(clamp((t - 19.0) / 0.8)) : 0.5 + 0.5 * E.out(clamp((t - 20.8) / 0.8)));
      g.render = (t) => {
        pcSw(t);
        steps.forEach((s, i) => { const a = at(s.ev, t); s.m(a.cur, a.age, a.prev, { t }); if (i < 3) { const p = E.out(clamp((t - s.tk - 0.1) / 0.35)); attr(lines[i], 'width', Math.max(0, (xs[i + 1] - xs[i] - 26) * p).toFixed(2)); } });
        attr(bf, 'width', (bw * traffic(t)).toFixed(2));
      };
      return g;
    })();

    // ROLLBACK: the clip (Check row, banner directly above the Health checks, the checks)
    const rbP = (() => {
      const g = body(0);
      const ck = el('g', {}, g);
      const chkMark = mark(svg, ck, pad + 8, 18);
      T(ck, pad + 26, 23, 'Check', { fs: 15, fw: 600 });
      const of = T(ck, CW - pad, 23, '/ 5m', { fs: 13, cls: 'sb', anchor: 'end', mono: true });
      const timer = T(ck, CW - pad - width(of) - 7, 23, '0m 0s', { fs: 13, fw: 500, anchor: 'end', mono: true });
      const BX = pad + 26, BW = CW - pad - BX;
      el('rect', { x: BX, y: 38, width: BW, height: 4, rx: 2, class: 'track' }, ck);
      const barC = el('g', { 'clip-path': clipRect(svg, BX, 38, BW, 4, 2) }, ck);
      const fills = ['fill-prog', 'fill-bad', 'fill-ok'].map((c) => el('rect', { x: BX, y: 38, width: BW, height: 4, class: c }, barC));
      const BYr = 52 + (ph ? 10 : 12), BH = ph ? 92 : 70, SHIFT = BH + (ph ? 14 : 16);
      const grp = el('g', {}, g);
      T(grp, pad, 16, 'Health checks', { fs: 14, fw: 600 });
      const clip = rowsBox(grp, 28, 3);
      const CH = [
        ['checkout-api', 'Kustomization', [[C.rb, 'pend'], [H1[0], 'ok'], [A2 + 0.1, 'pend'], [H2[0], 'ok']]],
        ['HighLatency', 'Prometheus alert', [[C.rb, 'pend'], [H1[1], 'ok'], [A2 + 0.16, 'pend'], [H2[1], 'ok']]],
        ['HighErrorRate', 'Prometheus alert', [[C.rb, 'pend'], [F, 'bad'], [A2 + 0.22, 'pend'], [H2[2], 'ok']]]
      ];
      const RIX = { pend: 0, ok: 1, bad: 2 };
      const rows = CH.map(([name, cls, ev], i) => {
        const y0 = 28 + ROW * i, cy = y0 + ROW / 2;
        const fl = flashOf(clip, y0, ROW);
        const red = el('rect', { x: IX, y: y0, width: IW, height: ROW, class: 'row-bad', opacity: 0 }, clip);
        const m = mark(svg, grp, IX + 22, cy);
        T(grp, IX + 42, cy + 5, name, { fs: 14, fw: 500 });
        if (!ph) T(grp, IX + Math.round(IW * 0.46), cy + 4.5, cls, { fs: 13, cls: 'mu' });
        const words = ['Pending', 'Healthy', 'Failed'].map((s, j) => T(el('g', {}, grp), IX + IW - 18, cy + 4.5, s, { fs: 13, fw: 500, cls: ['progf', 'okf', 'badf'][j], anchor: 'end' }).parentNode);
        return { fl, red, m, ev, sw: swap(words, ev.map(([t, s]) => [t, RIX[s]]), 6) };
      });
      const CHEV = [[C.rb, 'pend'], [D1, 'chk'], [F + 0.08, 'bad'], [A2 + 0.05, 'pend'], [D2, 'chk'], [OK, 'ok']];
      // the banner
      const bnG = el('g', {}, g);
      const bnShadow = el('rect', { x: pad + 10, y: BYr + 14, width: IW - 20, height: BH - 18, rx: 8, class: 'shd', filter: blur(svg, 10) }, bnG);
      const bnBody = el('g', {}, bnG);
      el('rect', { x: pad + 0.5, y: BYr + 0.5, width: IW - 1, height: BH - 1, rx: 6, class: 'bn', 'stroke-width': 1 }, bnBody);
      const bx = pad + 16, discC = [bx + 10, BYr + 24];
      const disc = el('g', {}, bnBody); el('circle', { r: 10, class: 'bn-disc' }, disc);
      const glyph = el('g', {}, disc);
      el('path', { d: 'M3 9h13a5 5 0 0 1 0 10H7M3 9l4-4M3 9l4 4', class: 'bn-g', transform: 'translate(-6 -6) scale(0.5)', 'stroke-width': 4 }, glyph);
      const tx = bx + 32;
      const bnTitle = T(el('g', {}, bnBody), tx, BYr + 29, 'Rolled back automatically', { fs: ph ? 15 : 16, fw: 600 });
      const r2 = BYr + 38;
      const bchip = (x0, s, cls = 'fg') => {
        const cg = el('g', {}, bnBody);
        const r = el('rect', { x: x0 + 0.5, y: r2 + 0.5, height: 19, rx: 4, class: 'bn-chip', 'stroke-width': 1 }, cg);
        const n = T(cg, x0 + 6, r2 + 14, s, { fs: 12, cls, mono: true }); const cw = width(n) + 12; attr(r, 'width', (cw - 1).toFixed(2));
        return { g: cg, w: cw };
      };
      const c1 = bchip(tx, '4.46.0-46', 'mu');
      const strike = el('path', { d: `M${tx + 6} ${r2 + 10.5}H${tx + c1.w - 6}`, class: 'bn-strike' }, c1.g);
      const arX = tx + c1.w + 8;
      const arG = el('g', {}, bnBody); el('path', { d: `M${arX} ${r2 + 10}h11M${arX + 7} ${r2 + 6}l4 4-4 4`, class: 'bn-arrow' }, arG);
      const c2 = bchip(arX + 19, '4.45.0-45');
      const failG = el('g', {}, bnBody);
      const [fx, fy] = ph ? [tx, r2 + 39] : [arX + 19 + c2.w + 12, r2 + 14];
      const fn = T(failG, fx, fy, 'HighErrorRate', { fs: 13, cls: 'fg', mono: true });
      T(failG, fx + width(fn) + 5, fy, 'failed', { fs: 14, cls: 'mu' });
      const bParts = [[disc, 0.1], [bnTitle.parentNode, 0.16], [c1.g, 0.24], [arG, 0.3], [c2.g, 0.36], [failG, 0.44]];
      const RB0 = BYr + 28 + ROW * 3;
      const gb = (t) => (t < B ? 0 : spring(clamp((t - B) / 0.5)));
      g.h = (t) => RB0 + SHIFT * gb(t);
      g.__h = RB0 + SHIFT;
      g.render = (t) => {
        const k = gb(t);
        tr(grp, 0, BYr + SHIFT * k);
        op(bnG, t >= B ? E.out(clamp((t - B) / 0.18)) : 0);
        tr(bnBody, 0, -12 * (1 - (t >= B ? spring(clamp((t - B) / 0.45)) : 0)));
        op(bnShadow, t >= B ? 0.22 * Math.max(0, 1 - clamp((t - B - 0.15) / 0.6)) : 0);
        const bAge = t - B;
        for (const [n, dt] of bParts) {
          const a = bAge - dt;
          if (n === disc) { op(n, E.out(clamp(a / 0.1))); tr(n, discC[0], discC[1], 0.4 + 0.6 * pop(clamp(a / 0.42))); tr(glyph, 0, 0, 1, -110 * (1 - spring(clamp((a - 0.05) / 0.5)))); }
          else { op(n, E.out(clamp(a / 0.16))); tr(n, 0, 6 * (1 - spring(clamp(a / 0.36)))); }
        }
        attr(strike, 'stroke-dasharray', `${(c1.w - 12) * w(bAge, 0.62, 0.9, 'out')} 999`);
        const cs = at(CHEV, t);
        let bp, fi;
        if (t >= OK) { bp = 1; fi = 2; } else if (t >= D2) { bp = bar2(t); fi = 0; }
        else if (t >= A2 + 0.05) { bp = bar1(F) * (1 - E.io(clamp((t - A2 - 0.05) / 0.3))); fi = 1; }
        else if (t >= F) { bp = bar1(F); fi = 1; } else { bp = bar1(t); fi = 0; }
        chkMark(cs.cur, cs.age, cs.prev, { pie: bp, t });
        fills.forEach((n, i) => { op(n, i === fi ? 1 : 0); attr(n, 'width', Math.max(0, BW * bp).toFixed(2)); });
        const secs = t >= OK ? BAKE : fi === 1 && t < A2 + 0.05 ? Math.round(bar1(F) * BAKE) : t >= A2 + 0.05 && t < D2 ? 0 : Math.round(bp * BAKE);
        txt(timer, `${Math.floor(secs / 60)}m ${secs % 60}s`);
        rows.forEach((r, i) => {
          const s = at(r.ev, t); r.m(s.cur, s.age, s.prev, { t }); r.sw(t); okFlash(r.fl, s);
          const redIn = i === 2 && t >= F && t < A2 + 0.2 ? E.out(clamp((t - F) / 0.25)) : i === 2 && t >= A2 + 0.2 && t < A2 + 0.6 ? 1 - E.io((t - A2 - 0.2) / 0.4) : 0;
          op(r.red, redIn * 0.75);
        });
      };
      return g;
    })();

    // ALL SITES: the prod regions, wave by wave
    const R2 = ph ? 42 : 44;
    const allP = (() => {
      const g = body(28 + 5 * R2);
      T(g, pad, 16, 'Progress', { fs: 14, fw: 600 });
      const on = T(g, CW - pad, 16, 'on 4.47.0-47', { fs: 13, cls: 'mu', anchor: 'end', mono: false });
      const cnt = ['3 of 7', '5 of 7', '7 of 7'].map((s, i) => T(el('g', {}, g), CW - pad - width(on) - 5, 16, s, { fs: 13, fw: 600, cls: i === 2 ? 'okf' : 'fg', anchor: 'end' }).parentNode);
      const cntSw = swap(cnt, [[40, 0], [43.1, 1], [45.2, 2]], 6);
      const clip = rowsBox(g, 28, 5, R2);
      const RG = [['Wave 1', 'us-east-1', null], [`Wave 2`, 'eu-west-1', [41.8, 43.0]], [null, 'us-east-2', [41.95, 43.15]], ['Wave 3', 'ap-southeast-2', [43.6, 45.0]], [null, 'eu-central-1', [43.75, 45.15]]];
      const mx = IX + (ph ? 74 : 104);
      const rows = RG.map(([wv, region, tt], i) => {
        const y0 = 28 + R2 * i, cy = y0 + R2 / 2;
        const fl = flashOf(clip, y0, R2);
        if (wv) T(g, IX + 16, cy + 4.5, wv, { fs: 12, fw: 500, cls: 'mu' });
        const m = mark(svg, g, mx, cy);
        T(g, mx + 20, cy + 5, region, { fs: 14, fw: 500 });
        const ev = tt ? [[40, 'wait'], [tt[0], 'dep'], [tt[1], 'ok']] : [[40, 'ok']];
        const words = ['Not reached', 'Deploying', 'Deployed'].map((s, j) => T(el('g', {}, g), IX + IW - 18, cy + 4.5, s, { fs: 13, fw: 500, cls: ['sb', 'actf', 'okf'][j], anchor: 'end' }).parentNode);
        const sw = swap(words, tt ? [[40, 0], [tt[0], 1], [tt[1], 2]] : [[40, 2]], 6);
        return { fl, m, ev, sw };
      });
      g.render = (t) => { cntSw(t); rows.forEach((r) => { const s = at(r.ev, t); r.m(s.cur, s.age, s.prev, { t }); r.sw(t); okFlash(r.fl, s); }); };
      return g;
    })();

    const PANELS = [[C.rel, C.gates, relP], [C.gates, C.can, gatesP], [C.can, C.rb, canP], [C.rb, C.fix, rbP], [C.fix, C.all, fixP], [C.all, L, allP]];
    const panelH = (g, t) => (g.h ? g.h(t) : g.__h);

    // ---- the packet (on top), the cursor (on top)
    const pkG = el('g', {}, root);
    const trail = [0.1, 0.18, 0.32].map((o) => { const c = el('circle', { r: 3, class: 'packet' }, pkG); c.__o = o; return c; });
    const pkGlow = el('circle', { r: 7, class: 'packet-glow', filter: blur(svg, 3) }, pkG);
    const pk = el('circle', { r: 3.5, class: 'packet' }, pkG);
    // a build leaves its release row up into dev; then along the wires; it ends at the next pill's EDGE (never over a label)
    const up = (panel, to) => {
      const gx = pad / 2, [sx, sy0] = panel.from, sy = BY + sy0, r = 8;
      const pth = el('path', { d: `M${sx} ${sy}H${gx + r}Q${gx} ${sy} ${gx} ${sy - r}V${scy + r}Q${gx} ${scy} ${gx + r} ${scy}H${to.x0}`, fill: 'none', stroke: 'none' }, root);
      const len = pth.getTotalLength();
      return (p) => { const q = pth.getPointAtLength(len * p); return [q.x, q.y]; };
    };
    const along = (a, b) => (p) => [lerp(a.x1, b.x0, p), scy];
    const PK = [[2.4, 3.0, up(relP, pDev), pDev], [4.3, 4.85, along(pDev, pStg), pStg], [12.05, 12.6, along(pStg, pProd), pProd],
      [36.6, 37.05, up(fixP, pDev), pDev], [37.6, 37.95, along(pDev, pStg), pStg], [38.5, 38.95, along(pStg, pProd), pProd]];
    const cur = el('g', {}, root);
    el('path', { d: 'M0 0L0 15.5L3.9 11.8L6.6 18L9.2 16.9L6.6 10.8L11.8 10.8Z', class: 'cursor', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }, cur);

    // ---- render(t)
    return function render(t) {
      // which body, and the card's height (springs between bodies)
      let ci = PANELS.findIndex(([a, b]) => t >= a && t < b);
      const [a] = PANELS[ci], prev = PANELS[(ci + PANELS.length - 1) % PANELS.length][2];
      const age = t - a;
      const hNow = panelH(PANELS[ci][2], t), hPrev = panelH(prev, t - age + 0 /* its end */);
      setH(BY + (ph ? 16 : 24) + lerp(hPrev, hNow, spring(clamp(age / 0.55))));
      PANELS.forEach(([p0, p1, g], i) => {
        if (i === ci) { op(g, E.out(clamp((age - 0.12) / 0.24))); tr(g, 0, BY + 10 * (1 - spring(clamp((age - 0.12) / 0.45)))); g.render(t, age); }
        else { const ea = wrapAge(t, p1 % L); if (ea < 0.18) { op(g, 1 - E.in(ea / 0.18)); tr(g, 0, BY - 8 * E.in(ea / 0.18)); g.render(Math.max(p0, p1 - 0.001), 9); } else op(g, 0); }
      });
      // header + strip
      ctxSwap(t); verSwap(t);
      for (const p of [pDev, pStg, pProd]) {
        p.marks.forEach(({ m, ev }) => { const s = at(ev, t); m(s.cur, s.age, s.prev, { t, pie: s.cur === 'chk' ? (t >= D2 ? bar2(t) : bar1(t)) : 0 }); });
        if (p.wsw) p.wsw(t);
      }
      // packets and the pill each one reaches
      let po = 0;
      for (const [t0, t1, path] of PK) if (t >= t0 - 0.05 && t <= t1 + 0.12) {
        po = w(t, t0 - 0.05, t0 + 0.1) * (1 - w(t, t1 - 0.08, t1 + 0.04));
        const pf = (tt) => path(E.io(clamp((tt - t0) / (t1 - t0))));
        const [px, py2] = pf(t); tr(pk, px, py2); tr(pkGlow, px, py2);
        trail.forEach((c, i) => { const [qx, qy] = pf(t - 0.018 * (3 - i)); tr(c, qx, qy, 0.7 + 0.1 * i); op(c, c.__o); });
      }
      op(pkG, po);
      for (const p of [pDev, pStg, pProd]) {
        let h = 0;
        for (const [, t1, , to] of PK) if (to === p && t >= t1 - 0.05 && t < t1 + 0.6) h = Math.max(h, Math.sin(Math.PI * clamp((t - t1 + 0.05) / 0.65)));
        op(p.hit, 0.9 * h);
      }
      // the cursor: in at 10.2, to Approve by 10.75, press 10.95, away 11.4-11.75
      const bxy = [gatesP.btn[0] + 6, BY + gatesP.btn[1] + 4], start = [CW - 70, BY + gatesP.__h + 34], end = [CW - 24, BY + gatesP.__h + 30];
      if (t >= 10.15 && t < 11.8) {
        const pIn = E.io(clamp((t - 10.3) / 0.45)), pOut = E.io(clamp((t - 11.4) / 0.32));
        const cx = lerp(lerp(start[0], bxy[0], pIn), end[0], pOut), cy = lerp(lerp(start[1], bxy[1], pIn), end[1], pOut);
        const press = t >= 10.95 && t < 11.11 ? 1 - 0.1 * Math.sin(Math.PI * clamp((t - 10.95) / 0.16)) : 1;
        tr(cur, cx, cy, press); op(cur, w(t, 10.15, 10.3) * (1 - w(t, 11.5, 11.75)));
      } else op(cur, 0);
    };
  }
});
