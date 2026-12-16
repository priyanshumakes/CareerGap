import { startServer, launch, wire, delay } from './harness2.mjs';
const tag = process.argv[2];
const PORT = tag === 'base' ? 8171 : 8170;
const s = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const { browser, page } = await launch({});
await wire(page, { analysesDelay: 300, analyzeDelay: 700 });
await page.evaluateOnNewDocument(() => localStorage.setItem('theme', 'dark'));
const shot = async (name) => { await delay(700); await page.screenshot({ path: `/tmp/cgh/d_${tag}_${name}.png` }); };
await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
await delay(900);
await shot('1top');
await page.evaluate(() => document.getElementById('analyze').scrollIntoView({ block: 'start', behavior: 'instant' }));
await shot('2form');
await page.evaluate(() => {
  document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript.';
  document.getElementById('job-description').value = 'Backend Engineer. Python, FastAPI, Docker, Kubernetes, PostgreSQL, CI.';
  const pn = document.querySelector('.project-name'); if (pn) pn.value = 'CareerGap';
  const pd = document.querySelector('.project-description'); if (pd) pd.value = 'Resume gap analyzer in Python and FastAPI.';
  document.getElementById('analyze-button').click();
});
await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
await delay(1200);
await page.evaluate(() => document.querySelector('.analysis-subnav').scrollIntoView({ block: 'start', behavior: 'instant' }));
await shot('3results');
await page.evaluate(() => window.scrollBy({ top: 420, behavior: 'instant' }));
await shot('4scroll');
for (const [v, n] of [['saved-analyses','5saved'],['resume-builder','6resume'],['interview-studio','7interview']]) {
  await page.evaluate((v) => document.querySelector(`.primary-nav-btn[data-view="${v}"]`).click(), v);
  await delay(900);
  await shot(n);
}
await page.evaluate(() => document.querySelector('.primary-nav-btn[data-view="analyze"]').click());
await delay(700);
// desktop
await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1 });
await page.reload({ waitUntil: 'networkidle2' });
await delay(900);
await page.screenshot({ path: `/tmp/cgh/d_${tag}_8desk.png` });
console.log('done', tag);
await browser.close(); s.close();
