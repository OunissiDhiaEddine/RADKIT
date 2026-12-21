// Dev helper: render several scenes/views into one contact sheet. node scripts/3d/sheet.cjs out.png id[:views] ...
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [, , out, ...items] = process.argv;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  p.on('pageerror', (e) => console.log('pageerror:', e.message));
  await p.goto(`http://localhost:5199/render.html?w=480&h=360&ss=1${process.env.DEBUG ? '&debug=1' : ''}`);
  await p.waitForFunction(() => window.__ready, null, { timeout: 120000 });
  const imgs = [];
  for (const it of items) {
    const [id, vs = '0,1'] = it.split(':');
    for (const v of vs.split(',')) {
      try { imgs.push([id + ' ' + v, await p.evaluate(([i, v]) => window.renderPlate(i, +v, 'image/jpeg', 0.8), [id, v])]); }
      catch (e) { console.log(id, v, e.message.split('\n')[0]); }
    }
  }
  const cols = Math.min(4, imgs.length);
  const html = `<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},480px);gap:2px;background:#999;font:12px sans-serif">${imgs.map(([t, u]) => `<div style="position:relative;background:#f4f7f9"><img src="${u}" width=480 height=360><span style="position:absolute;left:4px;top:2px">${t}</span></div>`).join('')}</body>`;
  await p.setViewportSize({ width: cols * 482, height: 400 });
  await p.setContent(html);
  await p.screenshot({ path: out, fullPage: true });
  await b.close();
})();
