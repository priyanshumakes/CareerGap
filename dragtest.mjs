import { startServer, launch, wire, delay } from './harness.mjs';
const PORT = 8302;
const s = await startServer(PORT);
const { browser, page } = await launch({});
const log = await wire(page, { analysesDelay: 200, analyzeDelay: 700 });
await page.evaluateOnNewDocument(() => localStorage.setItem('theme','light'));
await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'networkidle2' });
await delay(800);
await page.evaluate(() => {
  document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript.';
  document.getElementById('job-description').value = 'Backend Engineer. Python, FastAPI, Docker, Kubernetes, PostgreSQL, CI.';
  const pn = document.querySelector('.project-name'); if (pn) pn.value = 'CareerGap';
  const pd = document.querySelector('.project-description'); if (pd) pd.value = 'Resume gap analyzer in Python and FastAPI.';
  document.getElementById('analyze-button').click();
});
await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
await delay(1600);
const out = {};

// drag a project card
await page.evaluate(() => { const c = document.querySelector('.project-result-card'); c.scrollIntoView({ block: 'center', behavior: 'instant' }); });
await delay(500);
const cb = await page.evaluate(() => { const r = document.querySelector('.project-result-card').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + 40 }; });
await page.mouse.move(cb.x, cb.y);
await page.mouse.down();
for (let i = 1; i <= 8; i++) { await page.mouse.move(cb.x + i * 4, cb.y - i * 4); await delay(40); }
out.duringDrag = await page.evaluate(() => ({ lock: document.documentElement.classList.contains('cg-drag-lock'), sel: String(window.getSelection()).slice(0, 60), lifting: !!document.querySelector('.cg-lifting') }));
await page.screenshot({ path: '/tmp/cgh/dt_drag.png' });
await page.mouse.up();
await delay(300);
out.afterDrag = await page.evaluate(() => ({ lock: document.documentElement.classList.contains('cg-drag-lock'), sel: String(window.getSelection()).length }));

// normal text selection still works (drag across a paragraph, not a card)
const tb = await page.evaluate(() => { const p = document.querySelector('#results p'); if (!p) return null; p.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = p.getBoundingClientRect(); return { x: r.x + 6, y: r.y + 10, x2: r.x + 150, y2: r.y + 10 }; });
await delay(300);
if (tb) {
  await page.mouse.move(tb.x, tb.y);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) { await page.mouse.move(tb.x + (tb.x2 - tb.x) * i / 8, tb.y); await delay(20); }
  await page.mouse.up();
  await delay(200);
  out.plainSelection = await page.evaluate(() => String(window.getSelection()).slice(0, 40));
}

// swipe lock on saved rows
await page.evaluate(() => {
  document.getElementById('analysis-history').classList.remove('hidden');
  document.getElementById('saved-analysis').classList.remove('hidden');
  document.getElementById('analysis-history-list').innerHTML = '<article class="analysis-history-item"><div class="analysis-history-content"><h3 class="analysis-history-title">Backend Engineer</h3><p class="analysis-history-preview">Python and FastAPI role in a product team</p></div><div class="analysis-history-side"><strong class="analysis-history-score">12.0%</strong><div class="analysis-history-actions"><button class="history-view-button">View Analysis</button><button class="history-delete-button">x</button></div></div></article>';
  document.getElementById('analysis-history').scrollIntoView({ block: 'start', behavior: 'instant' });
});
await delay(500);
const rb = await page.evaluate(() => { const r = document.querySelector('.analysis-history-item').getBoundingClientRect(); return { x: r.x + r.width * 0.5, y: r.y + r.height / 2 }; });
await page.mouse.move(rb.x, rb.y);
await page.mouse.down();
for (let i = 1; i <= 8; i++) { await page.mouse.move(rb.x - i * 12, rb.y); await delay(35); }
out.duringSwipe = await page.evaluate(() => ({ lock: document.documentElement.classList.contains('cg-drag-lock'), sel: String(window.getSelection()).length }));
await page.mouse.up();
await delay(300);
out.afterSwipe = await page.evaluate(() => ({ lock: document.documentElement.classList.contains('cg-drag-lock'), swiped: document.querySelector('.analysis-history-item').classList.contains('cg-swiped') }));
console.log(JSON.stringify(out, null, 1));
console.log(log.slice(0,3).join(' | '));
await browser.close(); s.close();
