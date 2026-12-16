import { startServer, launch, wire, delay } from './harness.mjs';
const PORT = 8255;
const s = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const fill = () => {
  document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript.';
  document.getElementById('job-description').value = 'Backend Engineer. Python, FastAPI, Docker, Kubernetes, PostgreSQL, CI.';
  const pn = document.querySelector('.project-name'); if (pn) pn.value = 'CareerGap';
  const pd = document.querySelector('.project-description'); if (pd) pd.value = 'Resume gap analyzer in Python and FastAPI.';
  document.getElementById('analyze-button').click();
};
// phone, both themes
{
  const { browser, page } = await launch({});
  await wire(page, { analysesDelay: 200, analyzeDelay: 600 });
  for (const theme of ['light', 'dark']) {
    await page.evaluateOnNewDocument((t) => localStorage.setItem('theme', t), theme);
    await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
    await delay(1300);
    await page.evaluate(fill);
    await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
    await delay(2300);
    await page.evaluate(() => document.getElementById('results').scrollIntoView({ block: 'start', behavior: 'instant' }));
    await delay(700);
    await page.screenshot({ path: `/tmp/cgh/ic_${theme}_rail.png` });
  }
  await browser.close();
}
// desktop hover magnification
{
  const { browser, page } = await launch({ width: 1440, height: 900, dsf: 1 });
  await wire(page, { analysesDelay: 200, analyzeDelay: 600 });
  await page.evaluateOnNewDocument(() => localStorage.setItem('theme', 'light'));
  await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
  await delay(1300);
  await page.evaluate(fill);
  await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
  await delay(2300);
  await page.evaluate(() => document.getElementById('results').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(700);
  await page.screenshot({ path: '/tmp/cgh/ic_desk_rest.png' });
  const box = await page.evaluate(() => {
    const el = document.querySelector('#subnav-keywords');
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  await page.mouse.move(box.x, box.y, { steps: 6 });
  await delay(500);
  await page.screenshot({ path: '/tmp/cgh/ic_desk_hover.png' });
  const m = await page.evaluate(() => {
    const el = document.querySelector('#subnav-keywords');
    return { t: getComputedStyle(el).transform, label: getComputedStyle(el.querySelector('.cg-rail-label')).opacity };
  });
  console.log(JSON.stringify(m));
  await browser.close();
}
s.close();
