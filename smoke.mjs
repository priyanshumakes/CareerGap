import { startServer, launch, wire, delay } from './harness.mjs';
const PORT = 8291;
const s = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const { browser, page } = await launch({});
const log = await wire(page, { analysesDelay: 200, analyzeDelay: 600 });
await page.evaluateOnNewDocument(() => localStorage.setItem('theme','light'));
await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
await delay(900);
const out = {};
out.errors = log.filter(l => l.startsWith('PAGEERROR') || l.startsWith('CONSOLE'));

// theme wipe
await page.evaluate(() => document.getElementById('theme-toggle').click());
await delay(90);
out.wipePresent = await page.evaluate(() => !!document.querySelector('.cg-wipe'));
await page.screenshot({ path: '/tmp/cgh/sm_wipe.png' });
await delay(600);
out.wipeGone = await page.evaluate(() => !document.querySelector('.cg-wipe'));
out.themeAfter = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
await page.evaluate(() => document.getElementById('theme-toggle').click());
await delay(700);

// toast
await page.evaluate(() => window.cgToast('Saved to your history'));
await page.evaluate(() => window.cgToast('Analysis deleted'));
await delay(400);
out.toasts = await page.evaluate(() => document.querySelectorAll('.cg-toast').length);
await page.screenshot({ path: '/tmp/cgh/sm_toast.png' });

// analyze -> odometer + decode + ticks
await page.evaluate(() => {
  document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript.';
  document.getElementById('job-description').value = 'Backend Engineer. Python, FastAPI, Docker, Kubernetes, PostgreSQL, CI.';
  const pn = document.querySelector('.project-name'); if (pn) pn.value = 'CareerGap';
  const pd = document.querySelector('.project-description'); if (pd) pd.value = 'Resume gap analyzer in Python and FastAPI.';
  document.getElementById('analyze-button').click();
});
await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
await delay(1500);
out.score = await page.evaluate(() => { const n = document.querySelector('.score-number'); return n ? { text: n.textContent.trim(), cols: n.querySelectorAll('.cg-od-col').length } : null; });
out.headline = await page.evaluate(() => { const h = document.querySelector('#results h2'); return h ? { text: h.textContent.trim().slice(0,40), done: h.getAttribute('data-cg-decode') } : null; });
out.ticks = await page.evaluate(() => document.querySelectorAll('.cg-tick').length);
await page.evaluate(() => document.getElementById('results').scrollIntoView({ block: 'start', behavior: 'instant' }));
await delay(900);
await page.screenshot({ path: '/tmp/cgh/sm_results.png' });

// carousel depth
out.carousel = await page.evaluate(() => { const c = document.querySelector('[data-carousel]'); if (!c) return null; return { kids: c.children.length, sample: c.children[0] ? c.children[0].style.transform : '' }; });

// swipe + delete on an injected history row
out.swipe = await page.evaluate(() => {
  const list = document.getElementById('analysis-history-list');
  if (!list) return 'no list';
  list.innerHTML = '<article class="analysis-history-item"><div class="analysis-history-content"><h3 class="analysis-history-title">Test role</h3><p class="analysis-history-preview">preview</p><span class="analysis-history-date">today</span></div><div class="analysis-history-side"><strong class="analysis-history-score">12.0%</strong><div class="analysis-history-actions"><button class="history-view-button">View Analysis</button><button class="history-delete-button">×</button></div></div></article>';
  return 'ok';
});
console.log(JSON.stringify(out, null, 1));
console.log('log', log.slice(0,6).join(' | '));
await browser.close(); s.close();
