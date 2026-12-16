import fs from 'fs';
import { startServer, launch, wire, delay, caption } from './harness.mjs';

const OUT = '/tmp/cgh/frames-glass';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const PORT = 8215;
const server = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const { browser, page } = await launch({});
const log = await wire(page, { analysesDelay: 1200, analyzeDelay: 1200, answerDelay: 1400, generateDelay: 1000 });
await page.evaluateOnNewDocument(() => localStorage.setItem('theme', 'light'));

const cdp = await page.createCDPSession();
const frames = [];
cdp.on('Page.screencastFrame', async (ev) => {
  frames.push({ ts: ev.metadata.timestamp, data: ev.data });
  try { await cdp.send('Page.screencastFrameAck', { sessionId: ev.sessionId }); } catch (_) {}
});
const cursorScript = () => {
  const dot = document.createElement('div');
  dot.id = '__cursor';
  dot.style.cssText = 'position:fixed;z-index:2147483646;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;border:2px solid rgba(46,96,56,.9);background:rgba(255,252,242,.55);box-shadow:0 2px 8px rgba(0,0,0,.25);pointer-events:none;left:-100px;top:-100px';
  document.body.appendChild(dot);
  window.addEventListener('pointermove', (e) => { dot.style.left = e.clientX + 'px'; dot.style.top = e.clientY + 'px'; }, true);
};
const tap = async (sel, holdMs = 90, pause = 200) => {
  const el = await page.$(sel);
  if (!el) throw new Error('missing ' + sel);
  await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel);
  await delay(240);
  const b = await el.boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
  await delay(120);
  await page.mouse.down(); await delay(holdMs); await page.mouse.up();
  await delay(pause);
};
const passUnder = async () => {
  await page.mouse.move(195, 720);
  for (let i = 0; i < 5; i++) { await page.mouse.wheel({ deltaY: 150 }); await delay(320); }
  await delay(500);
  for (let i = 0; i < 4; i++) { await page.mouse.wheel({ deltaY: -150 }); await delay(320); }
};

try {
  await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
  await page.evaluate(cursorScript);
  await delay(1000);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, everyNthFrame: 1, maxWidth: 780, maxHeight: 1688 });

  await caption(page, 'Frosted glass: navbar, cards, and the results shelf');
  await delay(1500);
  await page.mouse.move(195, 600);
  for (let i = 0; i < 3; i++) { await page.mouse.wheel({ deltaY: 160 }); await delay(380); }
  await delay(700);

  await page.evaluate(() => document.getElementById('analyze').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(700);
  await page.evaluate(() => {
    document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript.';
    document.getElementById('job-description').value = 'Backend Engineer. Python, FastAPI, Docker, Kubernetes, PostgreSQL, CI.';
    const pn = document.querySelector('.project-name'); if (pn) pn.value = 'CareerGap';
    const pd = document.querySelector('.project-description'); if (pd) pd.value = 'Resume gap analyzer in Python and FastAPI.';
  });
  await tap('#analyze-button', 110, 400);
  await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
  await delay(1600);

  await caption(page, 'Glass reads when content moves underneath it');
  await page.evaluate(() => document.getElementById('results').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(900);
  await passUnder();
  await delay(600);

  await caption(page, 'Same material in dark — grain reads as tooth, not noise');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await delay(400);
  await tap('#theme-toggle', 110, 1000);
  await page.evaluate(() => document.getElementById('results').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(900);
  await passUnder();
  await delay(600);

  await caption(page, 'Review only — nothing merged, pushed or deployed');
  await delay(1500);
  await cdp.send('Page.stopScreencast');
} catch (e) {
  log.push('FAIL ' + e.message);
  try { await cdp.send('Page.stopScreencast'); } catch (_) {}
}

fs.writeFileSync('/tmp/cgh/frames-glass.json', JSON.stringify(frames.map((f, i) => ({ i, ts: f.ts }))));
frames.forEach((f, i) => fs.writeFileSync(`${OUT}/${String(i).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64')));
console.log('frames', frames.length);
console.log(log.filter((l) => l.startsWith('FAIL')).join('\n') || 'no failures');
await browser.close();
server.close();
