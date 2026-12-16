import { startServer, launch, wire, delay, caption } from './harness.mjs';

const server = await startServer(8099);
const { browser, page } = await launch({});
const log = await wire(page);

const shot = async (name) => { await page.screenshot({ path: `/tmp/cgh/shots/${name}.png` }); };
const center = async (sel) => {
  await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (el) el.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, sel);
  await delay(450);
};
const clickSel = async (sel) => {
  const el = await page.$(sel);
  const box = await el.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 6 });
  await delay(160);
  await page.mouse.down();
  await delay(90);
  await page.mouse.up();
};

try {
  await page.goto('http://127.0.0.1:8099/index.html', { waitUntil: 'networkidle2' });
  await delay(1200);
  await shot('01-hero');

  await caption(page, 'Theme toggle: press squash + spring back');
  const t = await page.$('#theme-toggle');
  const tb = await t.boundingBox();
  await page.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2, { steps: 4 });
  await page.mouse.down();
  await delay(120);
  await shot('02-toggle-squash');
  await page.mouse.up();
  await delay(1100);
  await shot('03-dark');
  await clickSel('#theme-toggle');
  await delay(1100);

  await center('#analyze');
  await shot('04-form');
  await page.evaluate(() => {
    const r = document.getElementById('resume');
    const j = document.getElementById('job-description');
    r.value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript. Built CareerGap and SVAYAM.';
    j.value = 'Backend Engineer\n\nWe need Python, FastAPI, Docker, Kubernetes, PostgreSQL and CI experience.';
    const pn = document.querySelector('.project-name');
    const pd = document.querySelector('.project-description');
    if (pn) pn.value = 'CareerGap';
    if (pd) pd.value = 'Resume to job gap analyzer built with Python, FastAPI and Supabase.';
  });
  await delay(200);
  const btn = await page.$('#analyze-button');
  const bb = await btn.boundingBox();
  await page.mouse.move(bb.x + bb.width * 0.82, bb.y + bb.height * 0.3, { steps: 8 });
  await delay(250);
  await shot('05-magnetic');
  await page.mouse.down(); await delay(90); await page.mouse.up();
  await delay(700);
  await shot('06-analyzing');
  await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 15000 });
  await delay(900);
  await shot('07-results');

  await page.evaluate(() => document.getElementById('analysis-subnav').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await delay(500);
  await shot('08-subnav');
  await clickSel('#subnav-projects');
  await delay(700);
  await shot('09-subnav-pill');

  await center('.project-result-card');
  const card = await page.$('.project-result-card');
  const cb = await card.boundingBox();
  await page.mouse.move(cb.x + cb.width * 0.85, cb.y + cb.height * 0.2, { steps: 10 });
  await delay(300);
  await shot('10-tilt');

  await page.evaluate(() => document.getElementById('analysis-tabs').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await delay(400);
  await clickSel('#history-tab');
  await delay(500);
  await shot('11-skeleton');
  await delay(1600);
  await shot('12-history');

  await page.evaluate(() => window.scrollTo(0, 0));
  await delay(500);
  await clickSel('#profile-trigger');
  await delay(350);
  await shot('13-menu');
  await page.mouse.click(20, 400);
  await delay(300);

  await clickSel('#nav-resume-builder');
  await delay(900);
  await shot('14-resume-builder');
  const item = await page.$('.resume-list-item');
  if (item) { const ib = await item.boundingBox(); await page.mouse.click(ib.x + ib.width / 2, ib.y + ib.height / 2); await delay(900); }
  await shot('15-resume-view');
  const del = await page.$('#resume-delete-btn');
  if (del) {
    const db = await del.boundingBox();
    await page.mouse.move(db.x + db.width / 2, db.y + db.height / 2, { steps: 4 });
    await page.mouse.down();
    await delay(380);
    await shot('16-hold');
    await delay(500);
    await page.mouse.up();
    await delay(900);
    await shot('17-after-delete');
  }

  await clickSel('#nav-interview-studio');
  await delay(900);
  await shot('18-interview');
  await clickSel('#interview-generate-btn');
  await delay(2200);
  await shot('19-questions');
  await page.evaluate(() => {
    document.querySelectorAll('textarea.interview-answer-input').forEach((ta, i) => {
      ta.value = 'Answer ' + (i + 1) + ': I start from the constraint, then the mechanism, then the metric it moved.';
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });
  await delay(300);
  await center('#interview-submit-btn');
  await clickSel('#interview-submit-btn');
  await delay(700);
  await shot('20-progress');
  await delay(2600);
  await shot('21-feedback');

  await page.goto('http://127.0.0.1:8099/settings.html', { waitUntil: 'networkidle2' });
  await delay(900);
  await shot('22-settings');
  await clickSel('#settings-theme-switch');
  await delay(700);
  await shot('23-settings-dark');
  await clickSel('#settings-theme-switch');
  await delay(500);

  await page.goto('http://127.0.0.1:8099/profile.html', { waitUntil: 'networkidle2' });
  await delay(900);
  await shot('24-profile');
} catch (e) {
  log.push('FAIL ' + e.message);
}
console.log(log.join('\n') || 'no errors');
await browser.close();
server.close();
