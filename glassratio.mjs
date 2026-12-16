import { startServer, launch, wire, delay } from './harness.mjs';
const PORT = 8252;
const s = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const { browser, page } = await launch({});
await wire(page, { analysesDelay: 200, analyzeDelay: 600 });
for (const theme of ['light', 'dark']) {
  await page.evaluateOnNewDocument((t) => localStorage.setItem('theme', t), theme);
  await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
  await delay(1300);
  await page.screenshot({ path: `/tmp/cgh/g_${theme}_home.png` });
  await page.evaluate(() => {
    document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript.';
    document.getElementById('job-description').value = 'Backend Engineer. Python, FastAPI, Docker, Kubernetes, PostgreSQL, CI.';
    const pn = document.querySelector('.project-name'); if (pn) pn.value = 'CareerGap';
    const pd = document.querySelector('.project-description'); if (pd) pd.value = 'Resume gap analyzer in Python and FastAPI.';
    document.getElementById('analyze-button').click();
  });
  await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
  await delay(2300);
  await page.evaluate(() => document.getElementById('results').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(700);
  await page.screenshot({ path: `/tmp/cgh/g_${theme}_results.png` });
  // park the score card half under the navbar so the transparency is provable
  const y = await page.evaluate(() => {
    const el = document.querySelector('.dashboard-card');
    const nav = document.querySelector('.navbar').getBoundingClientRect().height;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top - nav + 90, behavior: 'instant' });
    return Math.round(nav);
  });
  await delay(700);
  await page.screenshot({ path: `/tmp/cgh/g_${theme}_under.png` });
  console.log(theme, 'navH', y);
}
await browser.close(); s.close();
