// check.mjs <vw> [card…]: the v2 cards' contract, measured in pixels on the served page (URL, default http://192.168.1.102:1356/).
//  - seam: the frame just before and just after each loop boundary (k = 1, 2) are the same picture (max channel diff, changed px);
//  - parity: the poster (?vg-reduced=1 keeps it) and the live build at rest are the same picture;
//  - console: no page errors.
// Prints one line per card: seam diffs, parity diff. A changed-pixel count above 0.2 % of the box fails (exit 1).
import { chromium } from '@playwright/test';
const URL = process.env.URL ?? 'http://192.168.1.102:1356/';
const [vw, ...only] = process.argv.slice(2);
const ph = +vw < 500;
const b = await chromium.launch();
const errs = [];
const ctxOpts = { viewport: { width: +vw, height: ph ? 844 : 900 }, deviceScaleFactor: 1, ...(ph ? { isMobile: true, hasTouch: true } : {}) };
async function page(q) {
  const ctx = await b.newContext(ctxOpts);
  await ctx.route(/\/islands\/.*\.js(\?.*)?$/, (r) => r.abort());
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(URL + q, { waitUntil: 'load', timeout: 90000 });
  await p.waitForFunction(() => document.documentElement.dataset.vcReady === '1', null, { timeout: 60000 });
  await p.evaluate(() => document.fonts.ready);
  return p;
}
const shot = async (p, card) => { const h = p.locator(`[data-vc="${card}"]`); await h.scrollIntoViewIfNeeded(); await p.waitForTimeout(150); return (await h.screenshot()).toString('base64'); };
const diff = (p, a, c) => p.evaluate(async ([a, c]) => {
  const img = async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); return i; };
  const [A, C] = [await img(a), await img(c)];
  const w = Math.min(A.width, C.width), h = Math.min(A.height, C.height);
  const px = (I) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.drawImage(I, 0, 0); return x.getImageData(0, 0, w, h).data; };
  const da = px(A), dc = px(C); let max = 0, n = 0;
  for (let i = 0; i < da.length; i += 4) { const d = Math.max(Math.abs(da[i] - dc[i]), Math.abs(da[i + 1] - dc[i + 1]), Math.abs(da[i + 2] - dc[i + 2])); if (d > max) max = d; if (d > 24) n++; }
  return { max, n, pct: +(100 * n / (w * h)).toFixed(3), size: A.width === C.width && A.height === C.height };
}, [a, c]);
let bad = 0;
const live = await page('?vg-t=0');
const cards = (await live.evaluate(() => [...document.querySelectorAll('[data-vc]')].map((h) => h.dataset.vc))).filter((c) => !only.length || only.includes(c));
const poster = await page('?vg-reduced=1');
for (const card of cards) {
  const { loop, rest } = await live.evaluate((c) => ({ loop: __vcLoops()[c], rest: __vcRest(c) }), card);
  await shot(live, card); await live.waitForTimeout(400);   // settle the scroll before the first measured frame
  const seam = [];
  for (const k of [1, 2]) {
    await live.evaluate(([c, T]) => __vcSnap(c, T), [card, k * loop - 0.001]); const a = await shot(live, card);
    await live.evaluate(([c, T]) => __vcSnap(c, T), [card, k * loop + 0.001]); const c2 = await shot(live, card);
    seam.push(await diff(live, a, c2));
  }
  await live.evaluate(([c, T]) => __vcSnap(c, T), [card, rest]); const L = await shot(live, card);
  const P = await shot(poster, card);
  const par = await diff(live, L, P);
  if (process.env.SAVE && par.pct > 0.2) { const fs = await import('node:fs'); fs.writeFileSync(`${process.env.SAVE}/parity-${card}-${vw}-live.png`, Buffer.from(L, 'base64')); fs.writeFileSync(`${process.env.SAVE}/parity-${card}-${vw}-poster.png`, Buffer.from(P, 'base64')); }
  const fail = seam.some((s) => s.pct > 0.2) || par.pct > 0.2 || !par.size;
  if (fail) bad++;
  console.log(`${card} ${vw} loop ${loop} rest ${rest}  seam k1 ${seam[0].pct}% (max ${seam[0].max})  k2 ${seam[1].pct}% (max ${seam[1].max})  parity ${par.pct}% (max ${par.max}${par.size ? '' : ', SIZE DIFFERS'})  ${fail ? 'FAIL' : 'ok'}`);
}
await b.close();
if (errs.length) { console.log('PAGEERRORS\n' + errs.join('\n')); bad++; }
process.exit(bad ? 1 : 0);
