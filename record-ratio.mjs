import fs from 'fs';
import { startServer, launch, wire, delay, caption } from './harness.mjs';
const OUT = '/tmp/cgh/frames-ratio';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const PORT = 8258;
const server = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const { browser, page } = await launch({});
const log = await wire(page, { analysesDelay: 900, analyzeDelay: 1000 });
await page.evaluateOnNewDocument(() => localStorage.setItem('theme', 'light'));
const cdp = await page.createCDPSession();
const frames = [];
cdp.on('Page.screencastFrame', async (ev) => {
  frames.push({ ts: ev.metadata.timestamp, data: ev.data });
  try { await cdp.send('Page.screencastFrameAck', { sessionId: ev.sessionId }); } catch (_) {}
});
const slow = async (n, d, p) => { await page.mouse.move(200, 620); for (let i = 0; i < n; i++) { await page.mouse.wheel({ deltaY: d }); await delay(p); } };
const tapRail = async (sel) => {
  const b = await page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sel);
  await page.mouse.move(b.x, b.y, { steps: 6 }); await delay(260);
  await page.mouse.down(); await delay(240); await page.mouse.up(); await delay(700);
};
try {
  await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
  await delay(800);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, everyNthFrame: 1, maxWidth: 780, maxHeight: 1688 });

  await caption(page, 'Transparent glass, faint tooth - the page is one slab');
  await delay(2200);
  await slow(4, 140, 650);
  await delay(900);

  await page.evaluate(() => document.getElementById('analyze').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(700);
  await page.evaluate(() => {
    document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript.';
    document.getElementById('job-description').value = 'Backend Engineer. Python, FastAPI, Docker, Kubernetes, PostgreSQL, CI.';
    const pn = document.querySelector('.project-name'); if (pn) pn.value = 'CareerGap';
    const pd = document.querySelector('.project-description'); if (pd) pd.value = 'Resume gap analyzer in Python and FastAPI.';
  });
  await delay(400);
  await page.evaluate(() => document.getElementById('analyze-button').click());
  await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
  await delay(1500);

  await caption(page, 'Six icons docked to the edge, label on hover and press');
  await page.evaluate(() => document.getElementById('results').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(1100);
  await slow(2, 130, 600);
  await delay(500);
  await tapRail('#subnav-skills');
  await delay(900);
  await slow(2, 120, 600);
  await tapRail('#subnav-projects');
  await delay(1100);
  await slow(3, 130, 620);
  await delay(700);

  await caption(page, 'Same page, dark - same material, colours untouched');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await delay(600);
  await page.evaluate(() => document.getElementById('theme-toggle').click());
  await delay(1400);
  await page.evaluate(() => document.getElementById('results').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(1200);
  await slow(3, 140, 650);
  await delay(900);

  await caption(page, 'Review only - nothing merged, pushed or deployed');
  await delay(2000);
  await cdp.send('Page.stopScreencast');
} catch (e) {
  log.push('FAIL ' + e.message);
  try { await cdp.send('Page.stopScreencast'); } catch (_) {}
}
fs.writeFileSync('/tmp/cgh/frames-ratio.json', JSON.stringify(frames.map((f, i) => ({ i, ts: f.ts }))));
frames.forEach((f, i) => fs.writeFileSync(`${OUT}/${String(i).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64')));
console.log('frames', frames.length, log.filter((l) => l.startsWith('FAIL')).join('|') || 'no failures');
await browser.close(); server.close();
