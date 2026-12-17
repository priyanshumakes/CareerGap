import { startServer, launch, wire, delay } from './harness.mjs';
const PORT = 8293;
const s = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const { browser, page } = await launch({});
const log = await wire(page, { analysesDelay: 200, analyzeDelay: 600 });
await page.evaluateOnNewDocument(() => localStorage.setItem('theme','light'));
await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
await delay(800);
await page.evaluate(() => {
  document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript.';
  document.getElementById('job-description').value = 'Backend Engineer. Python, FastAPI, Docker, Kubernetes, PostgreSQL, CI.';
  const pn = document.querySelector('.project-name'); if (pn) pn.value = 'CareerGap';
  const pd = document.querySelector('.project-description'); if (pd) pd.value = 'Resume gap analyzer in Python and FastAPI.';
  document.getElementById('analyze-button').click();
});
await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
await delay(1800);
const out = {};
out.carousel = await page.evaluate(() => { const c = document.querySelector('[data-carousel]'); return c ? Array.from(c.children).map(k => k.style.transform).slice(0,4) : null; });

// swipe test on injected row
await page.evaluate(() => {
  const list = document.getElementById('analysis-history-list');
  if (!list) return;
  list.innerHTML = '<article class="analysis-history-item"><div class="analysis-history-content"><h3 class="analysis-history-title">Backend Engineer</h3><p class="analysis-history-preview">Python and FastAPI role</p><span class="analysis-history-date">17 Dec</span></div><div class="analysis-history-side"><strong class="analysis-history-score">12.0%</strong><div class="analysis-history-actions"><button class="history-view-button">View Analysis</button><button class="history-delete-button">×</button></div></div></article>';
  list.scrollIntoView({ block: 'center', behavior: 'instant' });
});
await delay(400);
const rb = await page.evaluate(() => { const r = document.querySelector('.analysis-history-item').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
// pointer swipe left
await page.mouse.move(rb.x + rb.w - 40, rb.y + rb.h / 2);
await page.mouse.down();
for (let i = 1; i <= 8; i++) { await page.mouse.move(rb.x + rb.w - 40 - i * 12, rb.y + rb.h / 2); await delay(16); }
await page.mouse.up();
await delay(300);
out.swiped = await page.evaluate(() => document.querySelector('.analysis-history-item').classList.contains('cg-swiped'));
await page.screenshot({ path: '/tmp/cgh/sm_swipe.png', clip: { x: 0, y: Math.max(0, rb.y - 20 + (await page.evaluate(() => window.scrollY))), width: 390, height: 200 } }).catch(async () => {
  await page.screenshot({ path: '/tmp/cgh/sm_swipe.png' });
});
console.log(JSON.stringify(out));
await browser.close(); s.close();
