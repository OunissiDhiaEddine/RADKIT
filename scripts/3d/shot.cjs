// Dev helper: node scripts/3d/shot.cjs <id> <view> out.png [w h]
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [, , id, view, out, w = 960, h = 720] = process.argv;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  p.on('pageerror', (e) => console.log('pageerror:', e.message));
  p.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()));
  await p.goto(`http://localhost:5199/render.html?w=${w}&h=${h}${process.env.DEBUG ? '&debug=1' : ''}`);
  await p.waitForFunction(() => window.__ready, null, { timeout: 120000 });
  for (const v of view.split(',')) {
    const url = await p.evaluate(([i, v]) => window.renderPlate(i, +v, 'image/png'), [id, v]);
    fs.writeFileSync(out.replace('.png', `-${v}.png`), Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();
