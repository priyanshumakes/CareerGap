import fs from 'fs';
import { startServer, launch, wire, delay, caption } from './harness.mjs';

const OUT = '/tmp/cgh/frames-page';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const PORT = 8246;
const server = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const { browser, page } = await launch({});
const log = await wire(page, { analysesDelay: 1000, analyzeDelay: 1100 });
await page.evaluateOnNewDocument(() => localStorage.setItem('theme', 'light'));

const cdp = await page.createCDPSession();
const frames = [];
cdp.on('Page.screencastFrame', async (ev) => {
  frames.push({ ts: ev.metadata.timestamp, data: ev.data });
  try { await cdp.send('Page.screencastFrameAck', { sessionId: ev.sessionId }); } catch (_) {}
});

const slowScroll = async (steps, delta, pause) => {
  await page.mouse.move(195, 640);
  for (let i = 0; i < steps; i++) { await page.mouse.wheel({ deltaY: delta }); await delay(pause); }
};

try {
  await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
  await delay(900);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, everyNthFrame: 1, maxWidth: 780, maxHeight: 1688 });

  await caption(page, 'The whole page is one grainy glass sheet now - light');
  await delay(1600);
  await slowScroll(3, 150, 420);
  await delay(700);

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

  await caption(page, 'The six-tab strip is a rail on the side now');
  await page.evaluate(() => document.getElementById('results').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(900);
  await slowScroll(4, 150, 400);
  await delay(600);
  await page.evaluate(() => document.querySelector('#subnav-projects').click());
  await delay(1300);
  await slowScroll(2, 130, 400);
  await delay(500);

  await caption(page, 'Same page, dark - same material, colours untouched');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await delay(500);
  await page.evaluate(() => document.getElementById('theme-toggle').click());
  await delay(1200);
  await slowScroll(2, 150, 400);
  await page.evaluate(() => document.getElementById('results').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(900);
  await slowScroll(4, 150, 400);
  await delay(600);

  await caption(page, 'Review only - nothing merged, pushed or deployed');
  await delay(1600);
  await cdp.send('Page.stopScreencast');
} catch (e) {
  log.push('FAIL ' + e.message);
  try { await cdp.send('Page.stopScreencast'); } catch (_) {}
}

fs.writeFileSync('/tmp/cgh/frames-page.json', JSON.stringify(frames.map((f, i) => ({ i, ts: f.ts }))));
frames.forEach((f, i) => fs.writeFileSync(`${OUT}/${String(i).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64')));
console.log('frames', frames.length);
console.log(log.filter((l) => l.startsWith('FAIL')).join('\n') || 'no failures');
await browser.close();
server.close();
