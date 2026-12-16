import { startServer, launch, wire, delay } from './harness2.mjs';
const tag = process.argv[2];
const PORT = tag === 'base' ? 8183 : 8182;
const s = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const { browser, page } = await launch({});
const errs = [];
await wire(page, { analysesDelay: 200, analyzeDelay: 600 });
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
await page.evaluateOnNewDocument(() => localStorage.setItem('theme', 'dark'));
await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
await delay(1500);
const grab = () => page.evaluate(() => {
  const sels = ['body', '.navbar', '.primary-nav', '.primary-nav-btn.active', '.pillar-card',
    '.analysis-card', '.analysis-subnav', '.analysis-subnav-inner', '.analysis-subnav-tabs', '.analysis-subnav-tab.active',
    '.analysis-history-item', '.analysis-history-side', '.resume-list-panel', '.resume-list-item', '.resume-editor-panel',
    '.skill-card', '.project-result-card', '.resource-card', '.profile-menu', '.primary-btn', '.eyebrow', '.analysis-score', '.results-quote'];
  const out = {};
  for (const sel of sels) {
    const el = document.querySelector(sel);
    if (!el) { out[sel] = 'MISSING'; continue; }
    const c = getComputedStyle(el);
    out[sel] = [c.backgroundColor, c.color, c.borderTopColor, c.borderTopWidth, c.boxShadow, c.backdropFilter, c.backgroundImage.slice(0, 80)].join(' | ');
  }
  return out;
});
const phases = {};
phases.top = await grab();
await page.evaluate(() => document.querySelector('.primary-nav-btn[data-view="saved-analyses"]').click());
await delay(1800);
phases.saved = await grab();
await page.evaluate(() => document.querySelector('.primary-nav-btn[data-view="resume-builder"]').click());
await delay(1800);
phases.resume = await grab();
await page.evaluate(() => document.querySelector('.primary-nav-btn[data-view="analyze"]').click());
await delay(800);
await page.evaluate(() => {
  document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript.';
  document.getElementById('job-description').value = 'Backend Engineer. Python, FastAPI, Docker, Kubernetes, PostgreSQL, CI.';
  const pn = document.querySelector('.project-name'); if (pn) pn.value = 'CareerGap';
  const pd = document.querySelector('.project-description'); if (pd) pd.value = 'Resume gap analyzer in Python and FastAPI.';
  document.getElementById('analyze-button').click();
});
await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
await delay(3000);
phases.results = await grab();
console.log(JSON.stringify({ phases, errs }, null, 1));
await browser.close(); s.close();
