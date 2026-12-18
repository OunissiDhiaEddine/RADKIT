// Renders the PWA icons from the RADKIT mark. Run: node scripts/icons.cjs
const { chromium } = require('playwright');
const path = require('path');
const mark = (pad, rx) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${rx}" fill="#0E6E8C"/><g transform="translate(${pad} ${pad}) scale(${(64 - 2 * pad) / 64})"><circle cx="32" cy="32" r="15" fill="none" stroke="#fff" stroke-width="4"/><path d="M32 8v14M32 42v14M8 32h14M42 32h14" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="32" r="4" fill="#7FD6EA"/></g></svg>`;
const out = [
  ['pwa-192.png', 192, mark(4, 14)],
  ['pwa-512.png', 512, mark(4, 14)],
  ['pwa-maskable-512.png', 512, mark(12, 0)],
  ['apple-touch-icon.png', 180, mark(6, 0)]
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
