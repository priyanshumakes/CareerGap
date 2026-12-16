import { startServer, launch, wire, delay } from './harness.mjs';
const PORT = 8216;
const s = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;

async function run(theme, width, height, dsf, prefix) {
  const { browser, page } = await launch({ width, height, dsf });
  await wire(page, { analysesDelay: 200, analyzeDelay: 500 });
  await page.evaluateOnNewDocument((t) => localStorage.setItem('theme', t), theme);
  await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
  await delay(1300);
  await page.evaluate(() => {
    document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript.';
    document.getElementById('job-description').value = 'Backend Engineer. Python, FastAPI, Docker, Kubernetes, PostgreSQL, CI.';
    const pn = document.querySelector('.project-name'); if (pn) pn.value = 'CareerGap';
    const pd = document.querySelector('.project-description'); if (pd) pd.value = 'Resume gap analyzer in Python and FastAPI.';
    document.getElementById('analyze-button').click();
  });
  await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
  await delay(2200);
  await page.evaluate(() => document.getElementById('results').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(600);
  await page.evaluate(() => window.scrollBy({ top: 430, behavior: 'instant' }));
  await delay(700);
  await page.screenshot({ path: `/tmp/cgh/${prefix}_shelf.png` });
  await page.evaluate(() => window.scrollBy({ top: 900, behavior: 'instant' }));
  await delay(600);
  await page.screenshot({ path: `/tmp/cgh/${prefix}_cards.png` });
  await browser.close();
}

await run('light', 390, 844, 2, 'fl');
await run('dark', 390, 844, 2, 'fd');
await run('light', 1280, 900, 1, 'dl');
await run('dark', 1280, 900, 1, 'dd');
console.log('ok');
s.close();
