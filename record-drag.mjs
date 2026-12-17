import fs from 'fs';
import { startServer, launch, wire, delay, caption } from './harness.mjs';
const OUT = '/tmp/cgh/frames-drag';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const PORT = 8304;
const server = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const { browser, page } = await launch({});
const log = await wire(page, { analysesDelay: 300, analyzeDelay: 800 });
await page.evaluateOnNewDocument(() => localStorage.setItem('theme', 'light'));
const cdp = await page.createCDPSession();
const frames = [];
cdp.on('Page.screencastFrame', async (ev) => { frames.push({ ts: ev.metadata.timestamp, data: ev.data }); try { await cdp.send('Page.screencastFrameAck', { sessionId: ev.sessionId }); } catch (_) {} });

try {
  await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
  await delay(900);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1, maxWidth: 780, maxHeight: 1688 });
  await page.evaluate(() => {
    document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript.';
    document.getElementById('job-description').value = 'Backend Engineer. Python, FastAPI, Docker, Kubernetes, PostgreSQL, CI.';
    const pn = document.querySelector('.project-name'); if (pn) pn.value = 'CareerGap';
    const pd = document.querySelector('.project-description'); if (pd) pd.value = 'Resume gap analyzer in Python and FastAPI.';
    document.getElementById('analyze-button').click();
  });
  await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
  await delay(1800);
  await page.evaluate(() => { const c = document.querySelector('.project-result-card'); c.scrollIntoView({ block: 'center', behavior: 'instant' }); });
  await delay(700);
  await caption(page, 'Drag lift - the card follows the finger and settles back. No text selection.');
  await delay(900);

  const grab = async (sel) => {
    const pt = await page.evaluate((s) => { const el = document.querySelector(s); if (!el) return null; el.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: Math.max(r.y + 60, 220) }; }, sel);
    if (!pt) return;
    await delay(500);
    await page.mouse.move(pt.x, pt.y);
    await page.mouse.down();
    for (let i = 1; i <= 14; i++) { await page.mouse.move(pt.x + i * 2.2, pt.y - i * 2.6); await delay(50); }
    await delay(320);
    for (let i = 14; i >= 0; i--) { await page.mouse.move(pt.x + i * 2.2, pt.y - i * 2.6); await delay(32); }
    await page.mouse.up();
    await delay(900);
  };

  await grab('.project-result-card');
  await caption(page, 'Same on a skill card');
  await grab('.skill-card');
  await caption(page, 'The text stays selectable when you are not dragging a card');
  await page.evaluate(() => { const p = document.querySelector('#results p'); if (p) p.scrollIntoView({ block: 'center', behavior: 'instant' }); });
  await delay(500);
  const tb = await page.evaluate(() => { const p = document.querySelector('#results p'); const r = p.getBoundingClientRect(); return { x: r.x + 8, y: r.y + 12, x2: r.x + 190 }; });
  await page.mouse.move(tb.x, tb.y);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(tb.x + (tb.x2 - tb.x) * i / 10, tb.y); await delay(30); }
  await page.mouse.up();
  await delay(1600);
  await cdp.send('Page.stopScreencast');
} catch (e) {
  log.push('FAIL ' + e.message);
  try { await cdp.send('Page.stopScreencast'); } catch (_) {}
}
fs.writeFileSync('/tmp/cgh/frames-drag.json', JSON.stringify(frames.map((f, i) => ({ i, ts: f.ts }))));
frames.forEach((f, i) => fs.writeFileSync(`${OUT}/${String(i).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64')));
console.log('frames', frames.length);
console.log(log.filter(l => l.startsWith('FAIL')).join('\n') || 'no failures');
await browser.close();
server.close();
