import { startServer, launch, wire, delay } from './harness.mjs';
const PORT = 8269;
const s = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const { browser, page } = await launch({});
await wire(page, { analysesDelay: 200, analyzeDelay: 600 });
for (const theme of ['light','dark']) {
  await page.evaluateOnNewDocument((t) => localStorage.setItem('theme', t), theme);
  await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
  await delay(1000);
  await page.screenshot({ path: `/tmp/cgh/h_${theme}_field.png` });
  await page.evaluate(() => document.documentElement.classList.add('cg-flat'));
  await delay(450);
  await page.screenshot({ path: `/tmp/cgh/h_${theme}_flat.png` });
  await page.evaluate(() => document.documentElement.classList.remove('cg-flat'));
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
  await page.screenshot({ path: `/tmp/cgh/r_${theme}_field.png` });
  await page.evaluate(() => document.documentElement.classList.add('cg-flat'));
  await delay(450);
  await page.screenshot({ path: `/tmp/cgh/r_${theme}_flat.png` });
  await page.evaluate(() => document.documentElement.classList.remove('cg-flat'));
  await delay(250);
}
await browser.close(); s.close();
