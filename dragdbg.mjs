import { startServer, launch, wire, delay } from './harness.mjs';
const PORT = 8303;
const s = await startServer(PORT);
const { browser, page } = await launch({});
const log = await wire(page, { analysesDelay: 200, analyzeDelay: 700 });
await page.evaluateOnNewDocument(() => localStorage.setItem('theme','light'));
await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'networkidle2' });
await delay(800);
await page.evaluate(() => {
  document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL.';
  document.getElementById('job-description').value = 'Backend Engineer. Python, FastAPI, Docker, PostgreSQL.';
  const pn = document.querySelector('.project-name'); if (pn) pn.value = 'CareerGap';
  const pd = document.querySelector('.project-description'); if (pd) pd.value = 'Resume gap analyzer in Python and FastAPI.';
  document.getElementById('analyze-button').click();
});
await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
await delay(1600);
await page.evaluate(() => {
  const c = document.querySelector('.project-result-card');
  c.scrollIntoView({ block: 'center', behavior: 'instant' });
  window.__log = [];
  document.addEventListener('pointerdown', e => {
    const card = e.target.closest('.project-result-card, .skill-card');
    window.__log.push('down target=' + (e.target.className || e.target.tagName) + ' card=' + (card ? card.className.slice(0,24) : 'none') + ' btn=' + e.button);
  }, true);
  document.addEventListener('pointermove', e => { if (window.__log.length < 6) window.__log.push('move'); }, true);
});
await delay(400);
const cb = await page.evaluate(() => { const r = document.querySelector('.project-result-card').getBoundingClientRect(); const el = document.elementFromPoint(r.x + r.width/2, r.y + 40); return { x: r.x + r.width/2, y: r.y + 40, hit: el ? (el.className || el.tagName) : 'none', ry: Math.round(r.y), rh: Math.round(r.height) }; });
console.log('cb', JSON.stringify(cb));
await page.mouse.move(cb.x, cb.y);
await page.mouse.down();
for (let i = 1; i <= 8; i++) { await page.mouse.move(cb.x + i * 4, cb.y - i * 4); await delay(40); }
console.log('log', JSON.stringify(await page.evaluate(() => ({ log: window.__log, lifting: !!document.querySelector('.cg-lifting') }))));
await page.mouse.up();
await browser.close(); s.close();
