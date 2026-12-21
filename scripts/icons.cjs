// Renders the PWA icons and favicon.ico from the RADKIT mark in public/radkit-icon.svg. Run: node scripts/icons.cjs
const { chromium } = require('playwright');
const { readFileSync, writeFileSync } = require('fs');
const path = require('path');
const drawing = readFileSync(path.join(__dirname, '..', 'public', 'radkit-icon.svg'), 'utf8').match(/<g id="mark">([\s\S]*)<\/g>/)[1];
const mark = (pad, rx) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${rx}" fill="#0E6E8C"/><g transform="translate(${pad} ${pad}) scale(${(64 - 2 * pad) / 64})">${drawing}</g></svg>`;
const out = [
  ['pwa-192.png', 192, mark(0, 16)],
  ['pwa-512.png', 512, mark(0, 16)],
  ['pwa-maskable-512.png', 512, mark(8, 0)],
  ['apple-touch-icon.png', 180, mark(2, 0)]
];
const file = (name) => path.join(__dirname, '..', 'public', name);

/** An .ico file is a small index followed by the images, stored here as PNG. */
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, png }, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(png.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([head, ...images.map((i) => i.png)]);
}

(async () => {
  const b = await chromium.launch();
  const render = async (size, svg) => {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
    const png = await p.screenshot({ omitBackground: true });
    await p.close();
    return png;
  };
  for (const [name, size, svg] of out) writeFileSync(file(name), await render(size, svg));
  const small = [];
  for (const size of [16, 32, 48]) small.push({ size, png: await render(size, mark(0, 16)) });
  writeFileSync(file('favicon.ico'), ico(small));
  await b.close();
})();
