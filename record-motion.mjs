import fs from 'fs';
import { startServer, launch, wire, delay, caption } from './harness.mjs';

const OUT = '/tmp/cgh/frames-motion';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const PORT = 8301;
const server = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const { browser, page } = await launch({});
const log = await wire(page, { analysesDelay: 700, analyzeDelay: 1100 });
await page.evaluateOnNewDocument(() => localStorage.setItem('theme', 'light'));

const cdp = await page.createCDPSession();
const frames = [];
cdp.on('Page.screencastFrame', async (ev) => {
  frames.push({ ts: ev.metadata.timestamp, data: ev.data });
  try { await cdp.send('Page.screencastFrameAck', { sessionId: ev.sessionId }); } catch (_) {}
});
const marks = [];
const mark = (n) => marks.push({ name: n, frame: frames.length });

try {
  await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
  await delay(900);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1, maxWidth: 780, maxHeight: 1688 });

  // 1. theme wipe
  await caption(page, '1. Dark mode wipe - the new theme opens from the toggle');
  await delay(1400);
  mark('wipe');
  await page.evaluate(() => document.getElementById('theme-toggle').click());
  await delay(1500);
  await page.evaluate(() => document.getElementById('theme-toggle').click());
  await delay(1300);

  // 2 + 3 + 8. odometer, decode, checkmark draw
  await caption(page, '2, 3, 8. The number rolls, the headline decodes, the ticks draw');
  await page.evaluate(() => {
    document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript.';
    document.getElementById('job-description').value = 'Backend Engineer. Python, FastAPI, Docker, Kubernetes, PostgreSQL, CI.';
    const pn = document.querySelector('.project-name'); if (pn) pn.value = 'CareerGap';
    const pd = document.querySelector('.project-description'); if (pd) pd.value = 'Resume gap analyzer in Python and FastAPI.';
  });
  await delay(400);
  await page.evaluate(() => document.getElementById('analyze-button').click());
  await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
  await delay(400);
  await page.evaluate(() => document.querySelector('.score-number').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await delay(1600);
  await page.evaluate(() => { const h = document.querySelector('#results h2'); if (h) h.scrollIntoView({ block: 'center', behavior: 'instant' }); });
  await delay(1200);
  await page.evaluate(() => window.cgRedrawTicks && window.cgRedrawTicks());
  await page.evaluate(() => { const t = document.querySelector('.skill-status.matched'); if (t) t.scrollIntoView({ block: 'center', behavior: 'instant' }); });
  await delay(1600);

  // 9. carousel depth
  await caption(page, '9. Carousel depth - cards sit back as they leave the centre');
  await page.evaluate(() => { const c = document.querySelector('[data-carousel]'); if (c) c.scrollIntoView({ block: 'center', behavior: 'instant' }); });
  await delay(800);
  await page.evaluate(() => { const c = document.querySelector('[data-carousel]'); if (c) c.scrollBy({ left: 220, behavior: 'smooth' }); });
  await delay(1400);
  await page.evaluate(() => { const c = document.querySelector('[data-carousel]'); if (c) c.scrollBy({ left: 220, behavior: 'smooth' }); });
  await delay(1500);

  // 4. drag lift
  await caption(page, '4. Drag lift - a project card lifts under the finger and settles back');
  await page.evaluate(() => { const c = document.querySelector('.project-result-card'); if (c) c.scrollIntoView({ block: 'center', behavior: 'instant' }); });
  await delay(900);
  const cb = await page.evaluate(() => { const c = document.querySelector('.project-result-card'); if (!c) return null; const r = c.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + 40 }; });
  if (cb) {
    await page.mouse.move(cb.x, cb.y);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) { await page.mouse.move(cb.x + i * 3, cb.y - i * 3); await delay(30); }
    await delay(300);
    for (let i = 10; i >= 0; i--) { await page.mouse.move(cb.x + i * 3, cb.y - i * 3); await delay(22); }
    await page.mouse.up();
    await delay(900);
  }

  // 5. avatar fan-out
  await caption(page, '5. Avatar fan-out - the account menu spreads out of the avatar');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await delay(700);
  await page.evaluate(() => document.getElementById('profile-trigger').click());
  await delay(1500);
  await page.evaluate(() => document.getElementById('profile-trigger').click());
  await delay(900);

  // 6. toast stack
  await caption(page, '6. Toast stack - confirmations queue instead of replacing each other');
  await page.evaluate(() => { window.cgToast('Saved to your history'); });
  await delay(260);
  await page.evaluate(() => { window.cgToast('Analysis deleted'); });
  await delay(2200);

  // 7 + 10. swipe and delete collapse
  await caption(page, '7, 10. Swipe a saved analysis to its actions, delete collapses the row');
  await page.evaluate(() => {
    document.getElementById('analysis-history').classList.remove('hidden');
    document.getElementById('saved-analysis').classList.remove('hidden');
    document.getElementById('analysis-history-list').innerHTML = ['Backend Engineer', 'Data Analyst', 'ML Intern'].map((t, i) =>
      '<article class="analysis-history-item"><div class="analysis-history-content"><h3 class="analysis-history-title">' + t + '</h3><p class="analysis-history-preview">Python and FastAPI role in a product team</p><span class="analysis-history-date">1' + (6 + i) + ' Dec</span></div><div class="analysis-history-side"><strong class="analysis-history-score">1' + (2 + i) + '.0%</strong><div class="analysis-history-actions"><button class="history-view-button">View Analysis</button><button class="history-delete-button">×</button></div></div></article>').join('');
    document.getElementById('analysis-history').scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  await delay(900);
  const rb = await page.evaluate(() => { const r = document.querySelector('.analysis-history-item').getBoundingClientRect(); return { x: r.x + r.width * 0.5, y: r.y + r.height / 2, w: r.width }; });
  await page.mouse.move(rb.x, rb.y);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(rb.x - i * 11, rb.y); await delay(28); }
  await page.mouse.up();
  await delay(1400);
  await page.evaluate(() => document.querySelector('.analysis-history-item .history-delete-button').click());
  await delay(1200);

  await caption(page, 'Review only - nothing merged, pushed or deployed');
  await delay(2400);
  await cdp.send('Page.stopScreencast');
} catch (e) {
  log.push('FAIL ' + e.message);
  try { await cdp.send('Page.stopScreencast'); } catch (_) {}
}

fs.writeFileSync('/tmp/cgh/frames-motion.json', JSON.stringify(frames.map((f, i) => ({ i, ts: f.ts }))));
frames.forEach((f, i) => fs.writeFileSync(`${OUT}/${String(i).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64')));
console.log('frames', frames.length);
console.log('marks', JSON.stringify(marks.map(m => ({ n: m.name, f: m.frame, ts: frames[m.frame] ? frames[m.frame].ts : null }))));
console.log(log.filter(l => l.startsWith('FAIL')).join('\n') || 'no failures');
await browser.close();
server.close();
