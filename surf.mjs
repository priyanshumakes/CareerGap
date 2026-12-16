import { startServer, launch, wire, delay } from './harness.mjs';
const PORT = 8142;
const s = await startServer(PORT);
const url = `http://127.0.0.1:${PORT}`;
const fill = async (page) => {
  await page.evaluate(() => {
    document.getElementById('resume').value = 'Priyanshu Sharma\nBackend engineer. Python, FastAPI, PostgreSQL, JavaScript. Built CareerGap and SVAYAM.';
    document.getElementById('job-description').value = 'Backend Engineer\n\nWe need Python, FastAPI, Docker, Kubernetes, PostgreSQL and CI experience.';
    const pn = document.querySelector('.project-name');
    const pd = document.querySelector('.project-description');
    if (pn) pn.value = 'CareerGap';
    if (pd) pd.value = 'Resume to job gap analyzer built with Python, FastAPI and Supabase.';
  });
};
const run = async (page) => {
  await page.evaluate(() => document.getElementById('analyze').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(300);
  await page.evaluate(() => document.getElementById('analyze-button').click());
  await page.waitForFunction(() => !document.getElementById('results').classList.contains('hidden'), { timeout: 20000 });
  await delay(1200);
};
const shot = async (page, name, sel, block = 'start') => {
  await page.evaluate((s, b) => { const el = document.querySelector(s); if (el) el.scrollIntoView({ block: b, behavior: 'instant' }); }, sel, block);
  await delay(350);
  await page.screenshot({ path: `/tmp/cgh/${name}.png` });
};

// phone
{
  const { browser, page } = await launch({});
  await wire(page, { analysesDelay: 500, analyzeDelay: 900 });
  await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
  await delay(800);
  await fill(page);
  await run(page);
  await shot(page, 'r_phone_overview', '#results', 'start');
  await shot(page, 'r_phone_skills', '#results-content', 'start');
  await shot(page, 'r_phone_saved', '.analysis-history-list', 'center');
  await page.evaluate(() => document.getElementById('nav-resume-builder').click());
  await delay(900);
  await shot(page, 'r_phone_resume', '.resume-builder-layout', 'start');
  await page.evaluate(() => document.getElementById('nav-interview-studio').click());
  await delay(900);
  await shot(page, 'r_phone_interview', '.workspace-section:not(.hidden)', 'start');
  await browser.close();
}
// desktop
{
  const { browser, page } = await launch({ width: 1280, height: 900 });
  await wire(page, { analysesDelay: 500, analyzeDelay: 900 });
  await page.goto(`${url}/index.html`, { waitUntil: 'networkidle2' });
  await delay(800);
  await fill(page);
  await run(page);
  await shot(page, 'r_desk_overview', '#results', 'start');
  await shot(page, 'r_desk_mid', '.dashboard-card', 'start');
  await page.evaluate(() => document.getElementById('nav-resume-builder').click());
  await delay(900);
  await shot(page, 'r_desk_resume', '.resume-builder-layout', 'start');
  await browser.close();
}
s.close(); console.log('done');
