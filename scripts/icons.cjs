// Renders the PWA icons from the RADKIT mark in public/favicon.svg. Run: node scripts/icons.cjs
const { chromium } = require('playwright');
const { readFileSync } = require('fs');
const path = require('path');
const drawing = readFileSync(path.join(__dirname, '..', 'public', 'favicon.svg'), 'utf8').match(/<g id="mark">([\s\S]*)<\/g>/)[1];
const mark = (pad, rx) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${rx}" fill="#0E6E8C"/><g transform="translate(${pad} ${pad}) scale(${(64 - 2 * pad) / 64})">${drawing}</g></svg>`;
const out = [
  ['pwa-192.png', 192, mark(0, 16)],
  ['pwa-512.png', 512, mark(0, 16)],
  ['pwa-maskable-512.png', 512, mark(8, 0)],
  ['apple-touch-icon.png', 180, mark(2, 0)]
];
(async () => {
  const b = await chromium.launch();
  for (const [name, size, svg] of out) {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
    await p.screenshot({ path: path.join(__dirname, '..', 'public', name), omitBackground: true });
    await p.close();
  }
  await b.close();
})();
