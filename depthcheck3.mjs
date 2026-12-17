import { startServer, launch, wire, delay } from './harness.mjs';
const PORT = 8327;
const s = await startServer(PORT);
const { browser, page } = await launch({});
await wire(page, { analysesDelay: 200, analyzeDelay: 400 });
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
// odometer mid-roll
for (let i = 0; i < 3; i++) {
  const el = await page.$('.score-number');
  if (el) await el.screenshot({ path: `/tmp/cgh/score_${i}.png` });
  await delay(45);
}
await delay(1500);
const box = await page.evaluate(() => {
  const c = document.querySelector('[data-carousel]');
  const r = c.getBoundingClientRect();
  window.scrollTo(0, window.scrollY + r.top - 180);
  const r2 = c.getBoundingClientRect();
  return { y: r2.top, h: r2.height };
});
await delay(500);
await page.screenshot({ path: '/tmp/cgh/depth_c.png', clip: { x: 0, y: Math.max(0, box.y - 20), width: 390, height: Math.min(400, box.h + 40) } });
console.log(JSON.stringify(box));
await browser.close(); s.close();
