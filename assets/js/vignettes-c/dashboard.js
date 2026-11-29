/* DASHBOARD (vignettes-c). Claim: "Find where a pull request is running."
   One object: the dashboard's search field and the change it opens. A person acts (the only card with a pointer): it clicks
   into the field, pastes a pull request link, clicks the palette's "Open change" row; the change opens with its environments
   across four clusters, answering in a burst: dev and staging Deployed, prod us-east-1 Deploying, prod eu-west-1 Next.
   Per cycle k (7.5 s) the next pull request (#(112+k), checkout-api 4.(46+k).0):
     0.30  the previous link leaves the field, the placeholder returns; 0.50 the pointer comes in and at once travels (0.52-1.15) to the field,
     1.20  click (focus ring), 1.45 paste (the link), 1.75 the palette row springs in, 2.10-2.45 the pointer goes to it, 2.55 click,
     2.70  the previous change steps out, 2.80 the new one springs in and the pointer leaves; 2.95-3.40 the environments answer.
   Hold (rest 6.4 is the poster). Before 0.30 every value is the previous change. */
VC.def('dashboard', {
  loop: 7.5, rest: 6.4, vb: (ph) => (ph ? [326, 340] : [430, 330]),
  label: 'A pull request link pasted into the dashboard search opens the change: deployed in dev and staging, deploying in prod us-east-1, next in prod eu-west-1, across four clusters',
  build(svg, ph, K) {
    const { el, T, width, tr, op, attr, txt, clamp, pop, spring, E, w, at } = K;
    const L = 7.5, CLR = 0.3, CIN = 0.5, M0 = 0.52, M1 = 1.15, CL1 = 1.2, PST = 1.45, PAL = 1.75, N0 = 2.1, N1 = 2.45, CL2 = 2.55, OUT = 2.7, IN = 2.8, B0 = 2.95;
    const TITLES = ['Retry payments on timeout', 'Cache tax rates per region', 'Round totals per currency', 'Show refunds in receipts'];
    const AUTH = ['Emma Carter', 'Liam Walsh', 'Olivia Brooks', 'Noah Bennett'];
    const PR = (k) => ({ n: 112 + k, title: TITLES[((k % 4) + 4) % 4], who: AUTH[((k % 4) + 4) % 4], ver: `4.${46 + k}.0` });
    const g = el('g', {}, svg);
    // ---- the search field
    const F = ph ? { x: 8, y: 8, w: 310, h: 38 } : { x: 16, y: 16, w: 398, h: 40 };
    const focus = el('rect', { x: F.x - 1, y: F.y - 1, width: F.w + 2, height: F.h + 2, rx: 9, class: 'vcd-focus' }, g);
    K.card(g, F.x, F.y, F.w, F.h, { shadow: 0.1 });
    K.icon(g, 'search', F.x + 20, F.y + F.h / 2, 15, 'f4-ic-mu');
    const tx = F.x + 36, ty = F.y + F.h / 2 + 4.5;
    const ph_ = T(g, tx, ty, 'Search or paste a link', { fs: 13, cls: 'sb' });
    const link = T(g, tx, ty, 'github.com/acme/checkout/pull/112', { fs: ph ? 11.5 : 12, fw: 500, mono: true });
    const caret = K.rect(g, 0, F.y + 11, 1.5, F.h - 22, 'caret');
    // ---- the change
    const C = ph ? { x: 8, y: 62, w: 310, h: 270 } : { x: 16, y: 72, w: 398, h: 246 };
    K.card(g, C.x, C.y, C.w, C.h, { shadow: 0.14 });
    const X0 = C.x + 16, XR = C.x + C.w - 16;
    const view = el('g', {}, g);
    const prn = T(view, X0, C.y + 28, '#112', { fs: 13, fw: 500, cls: 'mu', mono: true });
    const ttl = T(view, X0 + 40, C.y + 28, '', { fs: 14, fw: 600 });
    const sub = T(view, X0, C.y + 49, '', { fs: 12, cls: 'mu', mono: true });
    const who = T(view, X0, C.y + 49, '', { fs: 12, cls: 'mu' });
    if (!ph) T(view, XR, C.y + 49, '4 clusters', { fs: 12, cls: 'mu', anchor: 'end' });
    K.divider(view, C.x, C.x + C.w, C.y + 64);
    const PL = [['DEV', 'dev', 'kind-dev', ''], ['STAGING', 'stg', 'kind-staging', ''], ['PROD', 'prod', 'use1-a', 'us-east-1'], ['PROD', 'prod', 'euw1-a', 'eu-west-1']];
    const RH = ph ? 48 : 42, R0 = C.y + 64 + (ph ? 32 : 28);
    const mx = X0 + 8;
    const segs = [0, 1, 2].map((i) => K.wire(view, `M${mx} ${R0 + RH * i + 9}V${R0 + RH * (i + 1) - 9}`, { lit: i === 2 ? 'w-act' : 'w-ok' }));
    const FIN = { 0: 'ok', 1: 'ok', 2: 'dep', 3: 'wait' };
    const WORD = { ok: ['Deployed', 'okf'], dep: ['Deploying', 'actf'], wait: ['Next', 'mu'] };
    const places = PL.map(([tier, kind, cl, reg], i) => {
      const cy = R0 + RH * i;
      const m = K.markEv(view, mx, cy);
      const tg = K.tag(view, mx + 16, cy - 10, tier, kind);
      const cn = T(view, mx + 16 + tg.__w + 8, cy + 4.5, cl, { fs: 12, cls: 'mu', mono: true });
      if (reg && !ph) T(view, mx + 16 + tg.__w + 8 + width(cn) + 8, cy + 4.5, reg, { fs: 12, cls: 'fg' });
      if (reg && ph) T(view, mx + 16 + tg.__w + 8, cy + 20, reg, { fs: 11, cls: 'fg' });
      const wd = el('g', {}, view); T(wd, XR, cy + 4.5, WORD[FIN[i]][0], { fs: 13, fw: 500, cls: WORD[FIN[i]][1], anchor: 'end' });
      return { m, wd, t0: B0 + 0.15 * i, fin: FIN[i] };
    });
    // ---- the palette row (springs in under the field, over the change)
    const P = { x: F.x + 6, y: F.y + F.h + 6, w: F.w - 12, h: 36 };
    const pal = el('g', {}, g);
    K.card(pal, P.x, P.y, P.w, P.h, { shadow: 0.2 });
    const press = el('rect', { x: P.x + 4, y: P.y + 4, width: P.w - 8, height: P.h - 8, rx: 5, class: 'f4-sel' }, pal);
    K.icon(pal, 'pr', P.x + 20, P.y + P.h / 2, 14, 'f4-ic-fg');
    const ot = T(pal, P.x + 34, P.y + P.h / 2 + 4.5, 'Open change', { fs: 13, fw: 500 });
    const pn = T(pal, P.x + 34 + width(ot) + 6, P.y + P.h / 2 + 4.5, '#113', { fs: 13, fw: 600, mono: true });
    if (!ph) T(pal, P.x + P.w - 14, P.y + P.h / 2 + 4.5, 'acme/checkout', { fs: 12, cls: 'mu', anchor: 'end' });
    // ---- the pointer: its stops are where the person acts (the field, the row), never on text
    const cur = K.cursor(g);
    const fieldPt = [F.x + F.w - (ph ? 16 : 64), F.y + F.h / 2 - 2];   // right of the pasted link
    const rowPt = [ph ? P.x + P.w - 70 : P.x + 214, P.y + P.h / 2 - 2];   // the row's open middle, clear of its words
    const startPt = [C.x + C.w - 34, C.y + C.h - 14];   // it enters at the card's foot, clear of the rows, and moves at once
    const path = (a, b, p) => { const q = E.io(p); const bend = 16 * Math.sin(Math.PI * q); return [a[0] + (b[0] - a[0]) * q - bend * 0.3, a[1] + (b[1] - a[1]) * q + bend]; };

    return (Tm) => {
      const k = Math.floor(Tm / L), t = Tm - k * L;
      const prev = PR(k - 1), now = PR(k);
      // the field: the previous link until CLR, the placeholder, then the pasted link
      const url = (p) => `github.com/acme/checkout/pull/${p.n}`;
      if (t < CLR) { txt(link, url(prev)); op(link, 1); tr(link, 0, 0); op(ph_, 0); }
      else if (t < PST) { txt(link, url(prev)); const q = clamp((t - CLR) / 0.13); op(link, 1 - E.in(q)); tr(link, -4 * E.in(q), 0); op(ph_, E.out(clamp((t - CLR - 0.13) / 0.13))); }
      else { txt(link, url(now)); const q = clamp((t - PST) / 0.1); op(link, E.out(q)); tr(link, 0, 0); op(ph_, 1 - q); }
      const focused = t >= CL1 && t < OUT;
      op(focus, focused ? E.out(clamp((t - CL1) / 0.08)) : t >= OUT ? 1 - clamp((t - OUT) / 0.15) : 0);
      const cx = t < PST ? tx : tx + width(link) + 2;
      attr(caret, 'x', cx.toFixed(1));
      op(caret, focused && Math.floor((t - CL1) / 0.5) % 2 === 0 ? 1 : 0);
      // the palette row
      txt(pn, `#${now.n}`);
      const pa = t - PAL;
      op(pal, t >= PAL && t < OUT ? E.out(clamp(pa / 0.14)) : t >= OUT ? 1 - clamp((t - OUT) / 0.12) : 0);
      tr(pal, 0, t >= PAL ? -6 * (1 - spring(clamp(pa / 0.36))) : -6);
      op(press, t >= CL2 && t < OUT + 0.1 ? 1 : 0.55 * (t >= PAL ? 1 : 0));
      // the pointer
      let pt = startPt, pv = 0, sc = 1;
      if (t >= CIN && t < IN + 0.15) {
        pv = t < IN ? E.out(clamp((t - CIN) / 0.12)) : 1 - clamp((t - IN) / 0.15);
        if (t < M0) pt = startPt; else if (t < M1) pt = path(startPt, fieldPt, (t - M0) / (M1 - M0)); else if (t < N0) pt = fieldPt;
        else if (t < N1) pt = path(fieldPt, rowPt, (t - N0) / (N1 - N0)); else pt = rowPt;
        const dc = (c) => (t >= c && t < c + 0.18 ? 1 - 0.12 * Math.sin(Math.PI * (t - c) / 0.18) : 1);
        sc = dc(CL1) * dc(CL2);
      }
      tr(cur, pt[0], pt[1], sc); op(cur, pv);
      // the change view: the previous one until OUT, then the new one springs in
      const show = t < IN ? prev : now;
      txt(prn, `#${show.n}`); attr(ttl, 'x', (X0 + width(prn) + 8).toFixed(1)); txt(ttl, show.title);
      txt(sub, `checkout-api ${show.ver}`); attr(who, 'x', (X0 + width(sub) + 10).toFixed(1)); txt(who, ph ? '' : `· ${show.who}`);
      if (t >= OUT && t < IN) { const q = clamp((t - OUT) / 0.1); op(view, 1 - E.in(q)); tr(view, 0, -6 * E.in(q)); }
      else if (t >= IN) { const a = t - IN; op(view, E.out(clamp(a / 0.14))); tr(view, 0, 8 * (1 - spring(clamp(a / 0.36)))); }
      else { op(view, 1); tr(view, 0, 0); }
      // the environments answer in a burst (the previous change shows its settled state until it leaves)
      const settled = t < IN;
      places.forEach((p, i) => {
        if (settled) { p.m([[-100, p.fin]], Tm); op(p.wd, 1); tr(p.wd, 0, 0); }   // absolute time: the spinner turns on through the seam
        else {
          p.m([[k * L + IN, 'wait'], [k * L + p.t0, p.fin]], Tm);
          const wa = t - p.t0; op(p.wd, wa < 0 ? 0 : E.out(clamp(wa / 0.14))); tr(p.wd, 0, wa < 0 ? 5 : 5 * (1 - spring(clamp(wa / 0.36))));
        }
        if (i < 3) { const s = segs[i]; if (settled) s(i < 2 ? 1 : 0.5, 1); else s(i < 2 ? w(t, p.t0, p.t0 + 0.15, 'out') : 0.5 * w(t, p.t0, p.t0 + 0.2, 'out'), 1); }
      });
    };
  }
});
