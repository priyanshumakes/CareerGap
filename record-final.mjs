import fs from 'fs';
import { startServer, launch, wire, delay, caption } from './harness.mjs';

const OUT = '/tmp/cgh/frames-final';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const PORT = 8150;
const server = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const { browser, page } = await launch({});
const log = await wire(page, { analysesDelay: 1800, analyzeDelay: 1600, answerDelay: 2000, generateDelay: 1400 });

const cdp = await page.createCDPSession();
const frames = [];
cdp.on('Page.screencastFrame', async (ev) => {
  frames.push({ ts: ev.metadata.timestamp, data: ev.data });
  try { await cdp.send('Page.screencastFrameAck', { sessionId: ev.sessionId }); } catch (_) {}
});

const cursorScript = () => {
  const dot = document.createElement('div');
  dot.id = '__cursor';
  dot.style.cssText = 'position:fixed;z-index:2147483646;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;border:2px solid rgba(46,96,56,.9);background:rgba(255,252,242,.55);box-shadow:0 2px 8px rgba(0,0,0,.25);pointer-events:none;transition:transform .08s linear;left:-100px;top:-100px';
  document.body.appendChild(dot);
  window.addEventListener('pointermove', (e) => { dot.style.left = e.clientX + 'px'; dot.style.top = e.clientY + 'px'; }, true);
};

const tap = async (sel, holdMs = 90) => {
  const el = await page.$(sel);
  if (!el) throw new Error('missing ' + sel);
  await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel);
  await delay(280);
  const b = await el.boundingBox();
  if (!b) throw new Error('no box ' + sel);
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
  await delay(140);
  await page.mouse.down();
  await delay(holdMs);
  await page.mouse.up();
  await delay(200);
};

const toTop = async () => { await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await delay(250); };

try {
  await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
  await page.evaluate(cursorScript);
  await delay(1200);

  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 82, everyNthFrame: 1, maxWidth: 780, maxHeight: 1688 });

  await caption(page, 'CareerGap — craft pass');
  await delay(1600);

  await caption(page, 'Navbar: one hairline shelf, one segmented tab row');
  await delay(1400);
  await tap('#nav-resume-builder');
  await delay(900);
  await tap('#nav-saved-analyses');
  await delay(900);
  await tap('#nav-interview-studio');
  await delay(900);
  await tap('#nav-analyze');
  await delay(1000);

  await caption(page, 'Form: hairline fields, a real focus ring');
  await page.evaluate(() => document.getElementById('analyze').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(700);
  await page.evaluate(() => {
    document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript. Built CareerGap and SVAYAM.';
    document.getElementById('job-description').value = 'Backend Engineer\n\nWe need Python, FastAPI, Docker, Kubernetes, PostgreSQL and CI experience.';
    const pn = document.querySelector('.project-name');
    const pd = document.querySelector('.project-description');
    if (pn) pn.value = 'CareerGap';
    if (pd) pd.value = 'Resume to job gap analyzer built with Python, FastAPI and Supabase.';
  });
  await page.focus('#job-description');
  await delay(900);
  await page.evaluate(() => document.getElementById('job-description').blur());
  await delay(400);

  await caption(page, 'Progress sits on the button that started the work');
  await tap('#analyze-button', 110);
  await delay(700);
  await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
  await delay(1400);

  await caption(page, 'Results: one card language, one shadow step');
  await page.evaluate(() => document.getElementById('results').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(1200);
  await tap('#subnav-skills');
  await delay(1100);
  await tap('#subnav-projects');
  await delay(1100);

  await caption(page, 'Theme is a state change, not a sweep');
  await toTop();
  await delay(400);
  await tap('#theme-toggle', 110);
  await delay(1200);
  await page.evaluate(() => document.getElementById('results').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(1300);

  await caption(page, 'Saved Analyses: skeleton only after a real wait');
  await toTop();
  await tap('#nav-saved-analyses');
  await delay(1300);
  await page.evaluate(() => { const l = document.querySelector('.analysis-history-list'); if (l) l.scrollIntoView({ block: 'center', behavior: 'instant' }); });
  await delay(2200);

  await caption(page, 'Resume Builder: same rows, same hairlines');
  await toTop();
  await tap('#nav-resume-builder');
  await delay(1100);
  const item = await page.$('.resume-list-item');
  if (item) {
    const b = await item.boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 });
    await delay(150);
    await page.mouse.down(); await delay(80); await page.mouse.up();
    await delay(1400);
  }

  await caption(page, 'Interview Studio: the same field and button system');
  await toTop();
  await tap('#nav-interview-studio');
  await delay(1500);

  await caption(page, 'The switch, and the menu it belongs to');
  await page.goto(`${url}/settings.html`, { waitUntil: 'networkidle2' });
  await page.evaluate(cursorScript);
  await delay(1000);
  await page.evaluate(() => document.getElementById('settings-theme-switch').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await delay(600);
  await tap('#settings-theme-switch', 110);
  await delay(1500);
  await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
  await page.evaluate(cursorScript);
  await delay(1000);
  await tap('#profile-trigger', 100);
  await delay(1500);
  await page.mouse.click(18, 620);
  await delay(500);

  await caption(page, 'Craft pass — review only, nothing committed');
  await delay(1600);
  await cdp.send('Page.stopScreencast');
} catch (e) {
  log.push('FAIL ' + e.message);
  try { await cdp.send('Page.stopScreencast'); } catch (_) {}
}

fs.writeFileSync('/tmp/cgh/frames-final.json', JSON.stringify(frames.map((f, i) => ({ i, ts: f.ts }))));
frames.forEach((f, i) => fs.writeFileSync(`${OUT}/${String(i).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64')));
console.log('frames', frames.length);
console.log(log.filter((l) => l.startsWith('FAIL')).join('\n') || 'no failures');
await browser.close();
server.close();
