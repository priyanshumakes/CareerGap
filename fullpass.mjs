import { startServer, launch, wire, delay } from './harness.mjs';
const PORT = 8340;
const s = await startServer(PORT);
const { browser, page } = await launch({});
const log = await wire(page, { analysesDelay: 200, analyzeDelay: 500 });
await page.evaluateOnNewDocument(() => localStorage.setItem('theme', 'light'));
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'networkidle2' });
await delay(900);
const out = {};
const docW = async () => page.evaluate(() => ({ w: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
out.doc0 = await docW();
async function touchDrag(x0, y0, x1, y1, steps = 12) {
  const cdp = await page.createCDPSession();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
  for (let i = 1; i <= steps; i++) {
    const x = x0 + ((x1 - x0) * i) / steps, y = y0 + ((y1 - y0) * i) / steps;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
    await delay(16);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}
const tb = await page.evaluate(() => { const r = document.getElementById('theme-toggle').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
await page.touchscreen.tap(tb.x, tb.y);
await delay(120);
out.wipeMid = await page.evaluate(() => ({ sheets: document.querySelectorAll('.cg-wipe').length, theme: document.documentElement.getAttribute('data-theme'), lock: document.documentElement.classList.contains('cg-wiping') }));
await delay(700);
out.wipeEnd = await page.evaluate(() => ({ sheets: document.querySelectorAll('.cg-wipe').length, theme: document.documentElement.getAttribute('data-theme'), lock: document.documentElement.classList.contains('cg-wiping') }));
out.doc1 = await docW();
await page.evaluate(() => document.getElementById('theme-toggle').click());
await delay(700);
await page.evaluate(() => {
  document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript.';
  document.getElementById('job-description').value = 'Backend Engineer. Python, FastAPI, Docker, Kubernetes, PostgreSQL, CI.';
  const pn = document.querySelector('.project-name'); if (pn) pn.value = 'CareerGap';
  const pd = document.querySelector('.project-description'); if (pd) pd.value = 'Resume gap analyzer in Python and FastAPI.';
  document.getElementById('analyze-button').click();
});
await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
await delay(1200);
out.odo = await page.evaluate(() => {
  const cols = Array.from(document.querySelectorAll('.cg-od-col'));
  return { cols: cols.length, filters: cols.map(c => { const st = c.querySelector('.cg-od-strip'); return st ? st.style.filter : 'x'; }).slice(0, 6) };
});
out.decode = await page.evaluate(() => { const h = document.querySelector('#results h2'); return h ? { text: h.textContent.trim().slice(0, 50), aria: h.getAttribute('aria-label') } : null; });
out.ticks = await page.evaluate(() => document.querySelectorAll('.cg-tick').length);
out.doc2 = await docW();
const cardBox = await page.evaluate(() => {
  const c = document.querySelector('.skill-card, .project-result-card');
  if (!c) return null;
  c.scrollIntoView({ block: 'center' });
  const r = c.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + 40 };
});
if (cardBox) {
  await delay(300);
  await touchDrag(cardBox.x, cardBox.y, cardBox.x + 40, cardBox.y + 60);
  await delay(120);
  out.dragSel = await page.evaluate(() => ({ sel: String(window.getSelection()), lock: document.documentElement.classList.contains('cg-drag-lock') }));
  await delay(400);
  out.dragAfter = await page.evaluate(() => {
    const c = document.querySelector('.skill-card, .project-result-card');
    return { lock: document.documentElement.classList.contains('cg-drag-lock'), transform: c ? c.style.transform : null };
  });
}
await page.evaluate(() => { const h = document.getElementById('analysis-history'); if (h) h.hidden = false; const l = document.getElementById('analysis-history-list'); if (l && !l.children.length) { l.innerHTML = '<div class="analysis-history-item"><span>Saved analysis</span><button class="history-delete-button">Delete</button></div>'; } });
await delay(200);
const rowBox = await page.evaluate(() => {
  const r0 = document.querySelector('.analysis-history-item');
  if (!r0) return null;
  r0.scrollIntoView({ block: 'center' });
  const r = r0.getBoundingClientRect();
  return { x: r.x + r.width - 30, y: r.y + r.height / 2 };
});
if (rowBox) {
  await delay(250);
  await touchDrag(rowBox.x, rowBox.y, rowBox.x - 110, rowBox.y);
  await delay(150);
  out.swipe = await page.evaluate(() => {
    const r0 = document.querySelector('.analysis-history-item');
    return { swiped: r0 ? r0.classList.contains('cg-swiped') : null, sel: String(window.getSelection()), lock: document.documentElement.classList.contains('cg-drag-lock') };
  });
}
out.doc3 = await docW();
out.errors = log.filter(l => /error|undefined|not a function/i.test(l)).slice(0, 6);
console.log(JSON.stringify(out, null, 1));
await browser.close(); s.close();
