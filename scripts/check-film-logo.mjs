// Plays the landing film in a browser and checks the logo it draws matches the page theme: the light theme's
// logo has white eyes, the dark theme's keeps #181a22. Catches the film drawing the wrong variant, which no
// file check can see (both variants are in the bundle either way).
//
//   node scripts/check-film-logo.mjs public
//
// Needs playwright and a Chromium: its own, or an installed Chrome with FILM_CHECK_CHANNEL=chrome (CI uses the runner's).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, resolve, extname, normalize } from 'node:path';
import { chromium } from 'playwright';

const pub = resolve(process.argv[2] || 'public');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2', '.xml': 'application/xml' };

const server = createServer(async (req, res) => {
  let p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  let f = join(pub, p);
  if (!f.startsWith(pub)) { res.writeHead(403).end(); return; }
  try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }).end(await readFile(f)); }
  catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;

const errors = [];
// the logo the hero film (film5, assets/js/film-replica) draws inline in its SVG: the gear and eye of each half carry
// .f4-eye, coloured by the page theme through --f-eye. Read each one's computed fill as the reader sees it.
const drawn = () => [...document.querySelectorAll('[data-fr="film5"] svg .f4-eye')]
  .filter((e) => e.getBoundingClientRect().width > 0)
  .map((e) => getComputedStyle(e).fill);
const hex = (c) => { const m = c.match(/\d+/g); return m ? '#' + m.slice(0, 3).map((n) => (+n).toString(16).padStart(2, '0')).join('') : c; };
const eyesOf = (fills) => { const h = fills.map(hex); return h.length && h.every((x) => x === '#ffffff') ? 'white' : h.length && h.every((x) => x === '#181a22') ? 'dark' : `mixed (${h.join(', ') || 'none'})`; };
const want = { light: 'white', dark: 'dark' };

const browser = await chromium.launch(process.env.FILM_CHECK_CHANNEL ? { channel: process.env.FILM_CHECK_CHANNEL } : {});
try {
  for (const scheme of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: scheme });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${scheme}: page error ${e}`));
    await page.goto(base, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__frs?.film5, null, { timeout: 30000 });
    // the page theme as the reader sees it, then flipped with the site's own class, as the theme toggle does
    for (const theme of [scheme, scheme === 'light' ? 'dark' : 'light']) {
      await page.evaluate((t) => { document.documentElement.classList.toggle('dark', t === 'dark'); document.documentElement.classList.toggle('light', t === 'light'); }, theme);
      for (const t of [2, 12, 22]) {
        await page.evaluate((t) => window.__frs.film5.set(t), t);
        // the first frames after a load or seek may not have drawn the logo yet: give it up to 5 s
        let eyes = [];
        for (let i = 0; i < 20 && !eyes.length; i++) { await page.waitForTimeout(250); const f = await page.evaluate(drawn); if (f.length) eyes = [eyesOf(f)]; }
        const tag = `system ${scheme}, page ${theme}, film ${t}s`;
        if (!eyes.length) errors.push(`${tag}: the film draws no logo`);
        else if (!eyes.every((e) => e === want[theme])) errors.push(`${tag}: the film's logo has ${eyes.join(', ')} eyes, want ${want[theme]}`);
        else console.log(`ok  ${tag}: ${eyes.join(', ')} eyes`);
      }
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}
if (errors.length) { console.error(`film logo check failed (${errors.length}):`); for (const e of errors) console.error(`  ${e}`); process.exit(1); }
console.log('film logo check ok: the film draws the logo of the page theme');
