// Pre-renders every 3D positioning plate to public/plates (WebP, transparent background).
// Run: npm run render:plates [-- id1 id2 ...]   (needs Playwright's Chromium; software WebGL is fine)
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { createRequire } from 'node:module';

// Playwright is not a project dependency: use the copy installed on the machine.
const { chromium } = createRequire(import.meta.url)('playwright');

const only = process.argv.slice(2);
const W = 960, H = 720, TW = 360, TH = 270;
mkdirSync('public/plates', { recursive: true });
const server = await createServer({ server: { port: 5299, strictPort: true, hmr: false, watch: null }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('pageerror:', e.message));
await page.goto(`http://localhost:5299/render.html?w=${W}&h=${H}&ss=2`);
await page.waitForFunction(() => window.__ready, null, { timeout: 120000 });
const list = await page.evaluate(() => window.sceneList());
const save = (file, url) => writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
let n = 0;
const manifest = {};
for (const [id, views] of list) {
  manifest[id] = views;
  if (only.length && !only.includes(id)) continue;
  for (let v = 0; v < views; v++) {
    const url = await page.evaluate(([i, v]) => window.renderPlate(i, v, 'image/webp', 0.84), [id, v]);
    save(`public/plates/${id}-${v}.webp`, url);
    if (v === 0) save(`public/plates/${id}-thumb.webp`, await page.evaluate(([w, h]) => window.thumb(w, h), [TW, TH]));
    n++;
  }
  process.stdout.write('.');
}
if (!only.length || only.includes('room')) save('public/plates/room.webp', await page.evaluate(() => window.renderRoom(1280, 800)));
writeFileSync('src/three/plates.json', JSON.stringify(manifest) + '\n');
console.log(`\n${n} plates rendered.`);
await browser.close();
await server.close();
