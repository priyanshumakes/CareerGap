import fs from 'fs';
import { startServer, launch, wire, delay, caption } from './harness.mjs';

const OUT = '/tmp/cgh/frames';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const server = await startServer(8101);
const { browser, page } = await launch({});
const log = await wire(page, { analysesDelay: 1500, analyzeDelay: 2200, answerDelay: 2600, generateDelay: 1500 });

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
  window.addEventListener('pointermove', (e) => {
    dot.style.left = e.clientX + 'px';
    dot.style.top = e.clientY + 'px';
  }, true);
};

const tap = async (sel, holdMs = 90) => {
  const el = await page.$(sel);
  if (!el) throw new Error('missing ' + sel);
  await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel);
  await delay(260);
  const b = await el.boundingBox();
  if (!b) throw new Error('no box ' + sel);
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
  await delay(140);
  await page.mouse.down();
  await delay(holdMs);
  await page.mouse.up();
  await delay(180);
};

const mark = (t) => console.log(new Date().toISOString().slice(11, 19), t);

try {
  await page.goto('http://127.0.0.1:8101/index.html', { waitUntil: 'networkidle2' });
  await page.evaluate(cursorScript);
  await delay(1200);

  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 82, everyNthFrame: 1, maxWidth: 780, maxHeight: 1688 });
  mark('recording');

  await caption(page, '1  Theme toggle — the press compresses the control, the release springs it back');
  await delay(1200);
  await tap('#theme-toggle', 130);
  await delay(1300);
  await tap('#theme-toggle', 110);
  await delay(1200);

  await caption(page, '2  Magnetic primary button — it leans toward the pointer, then springs home');
  await page.evaluate(() => document.getElementById('analyze-button').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await delay(400);
  await page.evaluate(() => {
    document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript. Built CareerGap and SVAYAM.';
    document.getElementById('job-description').value = 'Backend Engineer\n\nWe need Python, FastAPI, Docker, Kubernetes, PostgreSQL and CI experience.';
    const pn = document.querySelector('.project-name');
    const pd = document.querySelector('.project-description');
    if (pn) pn.value = 'CareerGap';
    if (pd) pd.value = 'Resume to job gap analyzer built with Python, FastAPI and Supabase.';
  });
  const ab = await (await page.$('#analyze-button')).boundingBox();
  await page.mouse.move(ab.x + ab.width * 0.5, ab.y + ab.height * 0.5, { steps: 4 });
  await page.mouse.move(ab.x + ab.width * 0.86, ab.y + ab.height * 0.22, { steps: 14 });
  await delay(700);
  await page.mouse.move(ab.x + ab.width * 0.2, ab.y + ab.height * 0.8, { steps: 14 });
  await delay(500);
  await page.mouse.move(ab.x + ab.width * 0.5, ab.y + ab.height * 0.5, { steps: 8 });
  await delay(300);
  await page.mouse.down(); await delay(100); await page.mouse.up();
  await delay(900);
  await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
  await delay(900);

  await caption(page, '3  One pill glides between tabs — results sections and the analysis tabs');
  await page.evaluate(() => document.getElementById('analysis-subnav').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await delay(600);
  await tap('#subnav-skills');
  await delay(900);
  await tap('#subnav-projects');
  await delay(900);
  await tap('#subnav-overview');
  await delay(800);

  await caption(page, '4  Cards lean with the pointer (velocity tilt)');
  await page.evaluate(() => document.querySelector('.project-result-card').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await delay(500);
  const card = await (await page.$('.project-result-card')).boundingBox();
  await page.mouse.move(card.x + card.width * 0.5, card.y + card.height * 0.5, { steps: 4 });
  await page.mouse.move(card.x + card.width * 0.88, card.y + card.height * 0.18, { steps: 16 });
  await delay(600);
  await page.mouse.move(card.x + card.width * 0.12, card.y + card.height * 0.85, { steps: 20 });
  await delay(600);
  await page.mouse.move(card.x + card.width * 0.5, card.y + card.height * 0.5, { steps: 8 });
  await delay(400);

  await caption(page, '5  Skeleton handoff — Saved Analyses shows its own shape, then the real rows settle in');
  await page.evaluate(() => document.getElementById('analysis-tabs').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await delay(400);
  await tap('#history-tab');
  await page.evaluate(() => document.querySelector('.analysis-history-list').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await delay(700);
  await delay(1500);

  await caption(page, '6  Menus grow out of the control that opened them');
  await page.evaluate(() => window.scrollTo(0, 0));
  await delay(600);
  await tap('#profile-trigger');
  await delay(1200);
  await page.mouse.click(18, 520);
  await delay(400);

  await caption(page, '7  Hold to confirm — the fill is the confirmation, letting go cancels');
  await tap('#nav-resume-builder');
  await delay(900);
  const item = await (await page.$('.resume-list-item')).boundingBox();
  await page.mouse.click(item.x + item.width / 2, item.y + item.height / 2);
  await delay(900);
  const del = await (await page.$('#resume-delete-btn')).boundingBox();
  await page.mouse.move(del.x + del.width * 0.35, del.y + del.height / 2, { steps: 6 });
  await page.mouse.down();
  await delay(330);
  await page.mouse.up();
  await delay(900);
  await page.mouse.move(del.x + del.width / 2, del.y + del.height / 2, { steps: 4 });
  await page.mouse.down();
  await delay(900);
  await page.mouse.up();
  await delay(900);

  await caption(page, '8  A button that starts real work becomes the progress bar for that work');
  await tap('#nav-interview-studio');
  await delay(800);
  await tap('#interview-generate-btn');
  await delay(2200);
  await page.evaluate(() => {
    document.querySelectorAll('textarea.interview-answer-input').forEach((ta, i) => {
      ta.value = 'Answer ' + (i + 1) + ': start from the constraint, name the mechanism, then the metric it moved.';
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });
  await delay(300);
  await tap('#interview-submit-btn');
  await delay(2200);

  await caption(page, '9  The switch: knob stretches, lands, rounds off — and the theme is one stored state');
  await page.goto('http://127.0.0.1:8101/settings.html', { waitUntil: 'networkidle2' });
  await page.evaluate(cursorScript);
  await delay(900);
  await tap('#settings-theme-switch');
  await delay(1400);
  await tap('#settings-theme-switch');
  await delay(1000);

  await caption(page, 'CareerGap interaction pass — review only, nothing committed');
  await delay(1600);

  await cdp.send('Page.stopScreencast');
  mark('stopped');
} catch (e) {
  log.push('FAIL ' + e.message);
  try { await cdp.send('Page.stopScreencast'); } catch (_) {}
}

fs.writeFileSync('/tmp/cgh/frames.json', JSON.stringify(frames.map((f, i) => ({ i, ts: f.ts }))));
frames.forEach((f, i) => fs.writeFileSync(`${OUT}/${String(i).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64')));
console.log('frames', frames.length);
console.log(log.join('\n') || 'no errors');
await browser.close();
server.close();
