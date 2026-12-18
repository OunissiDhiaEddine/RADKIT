// Runs the request reader on photos made by make_photos.py, in Chromium, through the real page.
// Usage:
//   VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_PUBLISHABLE_KEY=test npm run build && npx vite preview --port 4173
//   node scripts/handwriting-eval/run_eval.cjs <photos dir> [http://localhost:4173] [--out results.json]
// The dummy Supabase settings plus a seeded "approved" profile get past the access gate locally
// (the app falls back to the cached profile when the backend cannot be reached).
// Needs Playwright with Chromium (require('playwright')).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const dir = args[0];
const base = args[1] && !args[1].startsWith('--') ? args[1] : 'http://localhost:4173';
const outIdx = args.indexOf('--out');
const outFile = outIdx >= 0 ? args[outIdx + 1] : null;
if (!dir) throw new Error('usage: run_eval.cjs <photos dir> [base url] [--out file]');
const cases = JSON.parse(fs.readFileSync(path.join(dir, 'cases.json'), 'utf8'));

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const seed = async () => {
    await page.goto(base + '/');
    await page.evaluate(() => {
      const id = '00000000-0000-4000-8000-000000000001';
      const exp = Math.floor(Date.now() / 1000) + 86400;
      const b64 = (o) => btoa(JSON.stringify(o));
      localStorage.setItem(
        'radkit.auth',
        JSON.stringify({
          access_token: `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: id, exp, role: 'authenticated' })}.x`,
          refresh_token: 'r',
          token_type: 'bearer',
          expires_in: 86400,
          expires_at: exp,
          user: { id, aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() }
        })
      );
      localStorage.setItem('radkit.profile', JSON.stringify({ id, status: 'approved', role: 'user', full_name: 'Eval', email: null }));
    });
  };
  for (let attempt = 0; ; attempt++) {
    // The access gate occasionally signs the fake session out while it starts: seed it again on each try.
    await seed();
    await page.goto(base + '/handwriting');
    if (await page.waitForSelector('.hw', { timeout: 20000 }).then(() => true, () => false)) break;
    if (attempt === 5) throw new Error('The request reader did not open (access gate?)');
  }

  const res = [];
  let tp = 0, fp = 0, fn = 0;
  const t0 = Date.now();
  for (const c of cases) {
    if (await page.locator('.hw-btn.ghost').count()) await page.click('.hw-btn.ghost');
    if (await page.locator('.hw-clear').count()) await page.click('.hw-clear');
    await page.locator('input[type=file]:not([capture])').setInputFiles(path.join(dir, c.file));
    await page.waitForFunction(
      () => document.querySelector('.hw-error') || (!document.querySelector('.hw-progress') && document.querySelector('textarea').value !== ''),
      null,
      { timeout: 180000 }
    ).catch(() => {});
    await page.waitForTimeout(80);
    const text = await page.locator('textarea').inputValue();
    const got = await page.locator('.hw-exam a.inc-row').evaluateAll((as) => as.map((a) => a.getAttribute('href').split('/').pop()));
    const exp = new Set(c.expect), gotS = new Set(got);
    const extra = [...gotS].filter((g) => !exp.has(g)), missing = [...exp].filter((e) => !gotS.has(e));
    tp += exp.size - missing.length; fp += extra.length; fn += missing.length;
    const status = !extra.length && !missing.length ? 'right' : extra.length ? 'wrong' : 'partial';
    res.push({ ...c, text, got, status });
    if (status !== 'right') console.log(status.padEnd(7), c.font.slice(0, 22).padEnd(23), JSON.stringify(c.lines.join(' / ')), '->', JSON.stringify(text.split('\n').slice(-3).join(' / ')).slice(0, 90));
  }
  const n = (s) => res.filter((r) => r.status === s).length;
  const summary = {
    photos: res.length,
    right: n('right'), partial: n('partial'), wrong: n('wrong'),
    precision: +(tp / Math.max(1, tp + fp)).toFixed(3),
    recall: +(tp / Math.max(1, tp + fn)).toFixed(3),
    seconds_per_photo: +((Date.now() - t0) / 1000 / res.length).toFixed(2)
  };
  console.log(JSON.stringify(summary));
  if (outFile) fs.writeFileSync(outFile, JSON.stringify({ summary, results: res }, null, 1));
  await browser.close();
})();
