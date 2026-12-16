import { startServer, launch, wire, delay } from './harness.mjs';
const PORT = 8240;
const s = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const { browser, page } = await launch({});
await wire(page, { analysesDelay: 200, analyzeDelay: 600 });
await page.evaluateOnNewDocument(() => localStorage.setItem('theme','light'));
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
const out = await page.evaluate(() => {
  const res = document.getElementById('results');
  const container = res.firstElementChild;
  const bad = [];
  for (const el of res.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (r.right > window.innerWidth + 0.5) bad.push({ c: (el.className || el.tagName).toString().slice(0, 42), w: Math.round(r.width), right: Math.round(r.right), minW: getComputedStyle(el).minWidth, disp: getComputedStyle(el).display });
  }
  return { containerClass: (container.className || container.tagName).toString(), containerW: Math.round(container.getBoundingClientRect().width), first: Array.from(res.children).map((c) => (c.className || c.tagName).toString().slice(0, 40)), bad: bad.slice(0, 12), badCount: bad.length };
});
console.log(JSON.stringify(out, null, 1));
await browser.close(); s.close();
