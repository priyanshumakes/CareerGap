import { startServer, launch, wire, delay } from './harness.mjs';
const PORT = 8326;
const s = await startServer(PORT);
const { browser, page } = await launch({});
await wire(page, { analysesDelay: 200, analyzeDelay: 600 });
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
await delay(2000);
const info = await page.evaluate(() => {
  const c = document.querySelector('[data-carousel]');
  if (!c) return { none: true };
  c.scrollIntoView({ block: 'center' });
  const r = c.getBoundingClientRect();
  return { x: r.x, y: r.y, w: r.width, h: r.height, kids: c.children.length,
           tr: Array.from(c.children).map(k => k.style.transform + ' | ' + (k.style.filter||'') + ' | z' + k.style.zIndex) };
});
await delay(500);
await page.screenshot({ path: '/tmp/cgh/depth_a.png' });
console.log(JSON.stringify(info));
await browser.close(); s.close();
