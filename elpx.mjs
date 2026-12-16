import { startServer, launch, wire, delay } from './harness2.mjs';
const tag = process.argv[2];
const PORT = tag === 'base' ? 8193 : 8192;
const s = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const { browser, page } = await launch({});
await wire(page, { analysesDelay: 200, analyzeDelay: 600 });
await page.evaluateOnNewDocument(() => localStorage.setItem('theme', 'dark'));
await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
await delay(1500);
const shotEl = async (sel, name) => {
  const el = await page.$(sel);
  if (!el) { console.log('missing', sel); return; }
  await el.screenshot({ path: `/tmp/cgh/e_${tag}_${name}.png` }).catch((e) => console.log('err', sel, e.message));
};
await shotEl('.navbar', 'navbar');
await shotEl('.primary-nav', 'nav');
await shotEl('.pillar-card', 'pillar');
await page.evaluate(() => {
  document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript.';
  document.getElementById('job-description').value = 'Backend Engineer. Python, FastAPI, Docker, Kubernetes, PostgreSQL, CI.';
  const pn = document.querySelector('.project-name'); if (pn) pn.value = 'CareerGap';
  const pd = document.querySelector('.project-description'); if (pd) pd.value = 'Resume gap analyzer in Python and FastAPI.';
  document.getElementById('analyze-button').click();
});
await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
await delay(2500);
for (const [sel, n] of [['.analysis-card','card'],['.skill-card','skill'],['.project-result-card','proj'],['.resource-card','res'],['.results-quote','quote'],['.analysis-subnav-tab.active','tab']]) {
  await shotEl(sel, n);
}
await page.evaluate(() => document.querySelector('.primary-nav-btn[data-view="saved-analyses"]').click());
await delay(1500);
await shotEl('.analysis-history-item', 'hist');
await page.evaluate(() => document.querySelector('.primary-nav-btn[data-view="resume-builder"]').click());
await delay(1500);
await shotEl('.resume-list-item', 'rli');
await shotEl('.resume-list-panel', 'rlp');
console.log('done', tag);
await browser.close(); s.close();
