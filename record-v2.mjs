import fs from 'fs';
import { startServer, launch, wire, delay, caption } from './harness.mjs';

const OUT = '/tmp/cgh/frames-v2';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const PORT = 8201;
const server = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const { browser, page } = await launch({});
const log = await wire(page, { analysesDelay: 1500, analyzeDelay: 1400, answerDelay: 1600, generateDelay: 1200 });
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
  dot.style.cssText = 'position:fixed;z-index:2147483646;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;border:2px solid rgba(46,96,56,.9);background:rgba(255,252,242,.55);box-shadow:0 2px 8px rgba(0,0,0,.25);pointer-events:none;transition:transform .08s linear;left:-100px;top:-100px';
  document.body.appendChild(dot);
  window.addEventListener('pointermove', (e) => { dot.style.left = e.clientX + 'px'; dot.style.top = e.clientY + 'px'; }, true);
};

const tap = async (sel, holdMs = 90, pause = 200) => {
  const el = await page.$(sel);
  if (!el) throw new Error('missing ' + sel);
  await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel);
  await delay(260);
  const b = await el.boundingBox();
  if (!b) throw new Error('no box ' + sel);
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
  await delay(130);
  await page.mouse.down();
  await delay(holdMs);
  await page.mouse.up();
  await delay(pause);
};

const toTop = async () => { await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await delay(240); };
const slowIcons = () => page.addStyleTag({ content: '.primary-nav-btn.cg-icon-run .primary-nav-icon{animation-duration:1080ms !important}' });

try {
  await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
  await page.evaluate(cursorScript);
  await delay(1200);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 82, everyNthFrame: 1, maxWidth: 780, maxHeight: 1688 });

  await caption(page, 'CareerGap — light palette, frosted surfaces, nav motion');
  await delay(1700);

  await caption(page, 'Light: a near-neutral canvas with one soft ambient wash');
  await delay(1500);
  await page.mouse.move(195, 500);
  await page.mouse.wheel({ deltaY: 240 });
  await delay(900);
  await page.mouse.wheel({ deltaY: 240 });
  await delay(1200);

  await caption(page, 'Green stays an accent: buttons, active states, focus rings');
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
  await page.evaluate(() => document.getElementById('job-description').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await delay(400);
  await page.focus('#job-description');
  await delay(1300);
  await page.evaluate(() => document.getElementById('job-description').blur());
  await delay(300);

  await toTop();
  await caption(page, 'Nav icons: one 180–200 ms pass per tap · shown at 1/6 speed');
  await delay(900);
  await slowIcons();
  for (const id of ['#nav-resume-builder', '#nav-saved-analyses', '#nav-interview-studio', '#nav-analyze']) {
    await tap(id, 80, 1500);
  }
  await caption(page, 'Keyboard activation runs the same pass · still 1/6 speed');
  await page.evaluate(() => document.querySelector('#nav-saved-analyses').focus());
  await delay(700);
  await page.keyboard.press('Enter');
  await delay(1700);
  await caption(page, 'Back to real speed');
  await delay(500);
  await tap('#nav-interview-studio', 80, 900);
  await tap('#nav-analyze', 80, 900);

  await toTop();
  await caption(page, 'Analyze: neutral fields on a frosted card');
  await page.evaluate(() => document.getElementById('analyze').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(800);
  await page.mouse.move(195, 620);
  await page.mouse.wheel({ deltaY: 200 });
  await delay(800);
  await tap('#analyze-button', 110, 400);
  await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
  await delay(1400);

  await caption(page, 'Results: cards are frosted glass over the wash, not flat blocks');
  await page.evaluate(() => document.querySelector('.analysis-subnav').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(1400);

  await caption(page, 'Six tabs at 390 px: snap, edge fade, active tab kept in view');
  await delay(700);
  const row = await page.$('.analysis-subnav-tabs');
  const rb = await row.boundingBox();
  await page.mouse.move(rb.x + rb.width - 40, rb.y + rb.height / 2, { steps: 6 });
  await delay(200);
  for (let i = 0; i < 4; i++) { await page.mouse.wheel({ deltaX: 90 }); await delay(260); }
  await delay(600);
  await tap('#subnav-skills', 90, 900);
  await tap('#subnav-projects', 90, 900);
  await tap('#subnav-resources', 90, 900);
  await tap('#subnav-ai-advice', 90, 1300);

  await caption(page, 'The shelf sticks and the content passes under the frost');
  await page.evaluate(() => window.scrollBy({ top: 260, behavior: 'instant' }));
  await delay(900);
  await page.mouse.move(195, 700);
  await page.mouse.wheel({ deltaY: 260 });
  await delay(1000);
  await page.mouse.wheel({ deltaY: 260 });
  await delay(1500);

  await toTop();
  await caption(page, 'Saved Analyses: rows stay translucent, no blur per row');
  await tap('#nav-saved-analyses', 90, 1200);
  await page.evaluate(() => { const l = document.querySelector('.analysis-history-list'); if (l) l.scrollIntoView({ block: 'center', behavior: 'instant' }); });
  await delay(2000);

  await toTop();
  await caption(page, 'Resume Builder: same rows, same hairlines');
  await tap('#nav-resume-builder', 90, 1200);
  await delay(900);
  await page.mouse.wheel({ deltaY: 200 });
  await delay(1300);

  await toTop();
  await caption(page, 'Interview Studio: the same field and button system');
  await tap('#nav-interview-studio', 90, 1400);

  await toTop();
  await caption(page, 'Dark mode: untouched — every surface identical to the previous build');
  await delay(900);
  await tap('#theme-toggle', 110, 1200);
  await page.evaluate(() => document.querySelector('.analysis-subnav').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(1000);
  await page.mouse.move(195, 700);
  await page.mouse.wheel({ deltaY: 300 });
  await delay(1400);

  await caption(page, 'Review only — nothing merged, pushed or deployed');
  await delay(1700);
  await cdp.send('Page.stopScreencast');
} catch (e) {
  log.push('FAIL ' + e.message);
  try { await cdp.send('Page.stopScreencast'); } catch (_) {}
}

fs.writeFileSync('/tmp/cgh/frames-v2.json', JSON.stringify(frames.map((f, i) => ({ i, ts: f.ts }))));
frames.forEach((f, i) => fs.writeFileSync(`${OUT}/${String(i).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64')));
console.log('frames', frames.length);
console.log(log.filter((l) => l.startsWith('FAIL')).join('\n') || 'no failures');
await browser.close();
server.close();
