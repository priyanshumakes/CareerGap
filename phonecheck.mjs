import { startServer, launch, wire, delay } from './harness.mjs';
const PORT = 8237;
const s = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const { browser, page } = await launch({});
await wire(page, { analysesDelay: 200, analyzeDelay: 600 });
const theme = process.argv[2] || 'light';
await page.evaluateOnNewDocument((t) => localStorage.setItem('theme', t), theme);
await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
await delay(1200);
await page.evaluate(() => {
  document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript.';
  document.getElementById('job-description').value = 'Backend Engineer. Python, FastAPI, Docker, Kubernetes, PostgreSQL, CI.';
  const pn = document.querySelector('.project-name'); if (pn) pn.value = 'CareerGap';
  const pd = document.querySelector('.project-description'); if (pd) pd.value = 'Resume gap analyzer in Python and FastAPI.';
  document.getElementById('analyze-button').click();
});
await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
await delay(2400);
await page.evaluate(() => document.getElementById('results').scrollIntoView({ block: 'start', behavior: 'instant' }));
await delay(600);
const info = await page.evaluate(() => {
  const q = (s) => document.querySelector(s);
  const r = (el) => el ? Math.round(el.getBoundingClientRect().width) : 0;
  return {
    layout: q('.analysis-subnav').dataset.layout,
    railW: r(q('.analysis-subnav-inner')),
    container: r(q('.results-container')),
    card: r(q('.dashboard-card')),
    docW: document.documentElement.scrollWidth,
    vw: window.innerWidth,
    overflowing: Array.from(document.querySelectorAll('.results *')).filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1).map((el) => el.className).slice(0, 6),
  };
});
console.log(JSON.stringify(info));
await page.screenshot({ path: `/tmp/cgh/pr_${theme}_1.png` });
await page.evaluate(() => document.querySelector('#subnav-resources').click());
await delay(1200);
const after = await page.evaluate(() => ({
  active: document.querySelector('.analysis-subnav-tab.active')?.textContent.trim(),
  sectionTop: Math.round(document.getElementById('resources-section').getBoundingClientRect().top),
  navbarH: Math.round(document.querySelector('.navbar').getBoundingClientRect().height),
}));
console.log(JSON.stringify(after));
await page.screenshot({ path: `/tmp/cgh/pr_${theme}_2click.png` });
await browser.close(); s.close();
