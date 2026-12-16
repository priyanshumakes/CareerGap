import { startServer, launch, wire, delay } from './harness.mjs';
const PORT = 8198;
const s = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const { browser, page } = await launch({});
await wire(page, { analysesDelay: 200, analyzeDelay: 600 });
await page.evaluateOnNewDocument(() => localStorage.setItem('theme', 'light'));
await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
await delay(1400);
const scan = () => page.evaluate(() => {
  const parse = (c) => { const m = c.match(/[\d.]+/g); return m ? m.map(Number) : null; };
  const lum = ([r, g, b]) => {
    const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const over = (fg, bg) => { const a = fg[3] ?? 1; return [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a)); };
  const bgOf = (el) => {
    let n = el, acc = null;
    while (n && n !== document.documentElement) {
      const c = parse(getComputedStyle(n).backgroundColor);
      if (c && (c[3] ?? 1) > 0.01) { acc = acc ? over(acc, c) : c.slice(0, 3).concat(c[3] ?? 1); if ((acc[3] ?? 1) >= 0.99) return acc.slice(0, 3); }
      n = n.parentElement;
    }
    return [246, 245, 241];
  };
  const out = [];
  for (const el of document.querySelectorAll('body *')) {
    const t = Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
    if (!t) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) < 0.5) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const fg = parse(cs.color); if (!fg) continue;
    const bg = bgOf(el);
    const f = over(fg, bg);
    const l1 = lum(f), l2 = lum(bg);
    const cr = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const size = parseFloat(cs.fontSize), w = parseInt(cs.fontWeight) || 400;
    const large = size >= 24 || (size >= 18.66 && w >= 700);
    if (cr < (large ? 3 : 4.5)) out.push({ t: t.slice(0, 42), cr: Math.round(cr * 100) / 100, size, w, color: cs.color, cls: (el.className || '').toString().slice(0, 40) });
  }
  return out;
});
const home = await scan();
await page.evaluate(() => document.getElementById('analyze').scrollIntoView({ block: 'start', behavior: 'instant' }));
const form = await scan();
await page.evaluate(() => {
  document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript.';
  document.getElementById('job-description').value = 'Backend Engineer. Python, FastAPI, Docker, Kubernetes, PostgreSQL, CI.';
  const pn = document.querySelector('.project-name'); if (pn) pn.value = 'CareerGap';
  const pd = document.querySelector('.project-description'); if (pd) pd.value = 'Resume gap analyzer in Python and FastAPI.';
  document.getElementById('analyze-button').click();
});
await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
await delay(2500);
const results = await scan();
const dedupe = (a) => { const m = new Map(); for (const x of a) m.set(x.cls + x.color + x.cr, x); return [...m.values()]; };
console.log(JSON.stringify({ home: dedupe(home).slice(0, 12), form: dedupe(form).slice(0, 12), results: dedupe(results).slice(0, 14) }, null, 1));
await browser.close(); s.close();
