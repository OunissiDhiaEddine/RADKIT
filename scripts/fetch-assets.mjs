// Downloads RADKIT's private assets (rendered 3D plates, 3D body mesh, AI models, reference radiographs) before `dev` and `build`.
// They are not in this public repository: they live in a private repository and are © Dhia Eddine Ounissi.
//
// Needs ASSETS_GITHUB_TOKEN: a GitHub token with read access to that repository (set on Vercel).
// If the files are already present (e.g. after a local render), nothing is downloaded.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cfg = JSON.parse(readFileSync(new URL('./assets.json', import.meta.url), 'utf8'));
// Where each folder of the private repository goes in this one.
const targets = { plates: 'public/plates', models: 'public/models', three: 'src/three', refs: 'public/refs' };
const required = ['src/three/body.bin', 'public/plates/room.webp', 'public/models/xrv-densenet121-all.v2.onnx'];

const present = required.every((f) => existsSync(f));
const token = process.env.ASSETS_GITHUB_TOKEN;

if (present && !process.env.ASSETS_FORCE) {
  console.log('[assets] private assets already present');
  process.exit(0);
}
if (!token) {
  const msg =
    '[assets] The 3D plates, body mesh and AI models are private and not in this repository.\n' +
    '[assets] RADKIT may not be deployed or hosted without written permission from its author (see LICENSE).';
  if (process.env.VERCEL || process.env.CI) {
    console.error(msg + '\n[assets] ASSETS_GITHUB_TOKEN is missing: stopping the build.');
    process.exit(1);
  }
  console.warn(msg + '\n[assets] Continuing without them: plates, the 3D body and AI tools will not work.');
  process.exit(0);
}

const res = await fetch(`https://api.github.com/repos/${cfg.repo}/tarball/${cfg.ref}`, {
  headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'radkit-build' }
});
if (!res.ok) {
  console.error(`[assets] Download failed: HTTP ${res.status}. Check ASSETS_GITHUB_TOKEN and scripts/assets.json.`);
  process.exit(1);
}
const tmp = mkdtempSync(join(tmpdir(), 'radkit-assets-'));
const tar = spawnSync('tar', ['-xzf', '-', '--strip-components=1', '-C', tmp], {
  input: Buffer.from(await res.arrayBuffer()),
  maxBuffer: 1 << 30
});
if (tar.status !== 0) {
  console.error('[assets] Could not unpack the archive:', tar.stderr?.toString());
  process.exit(1);
}
for (const [from, to] of Object.entries(targets)) {
  if (existsSync(join(tmp, from))) cpSync(join(tmp, from), to, { recursive: true });
}
// Model files of work that is not merged yet live in models-next/; copying them too lets preview builds of that
// work run. They only add files: main keeps using the names its code asks for.
if (existsSync(join(tmp, 'models-next'))) cpSync(join(tmp, 'models-next'), 'public/models', { recursive: true });
rmSync(tmp, { recursive: true, force: true });
const missing = required.filter((f) => !existsSync(f));
if (missing.length) {
  console.error('[assets] Still missing after download:', missing.join(', '));
  process.exit(1);
}
console.log(`[assets] ${readdirSync('public/plates').length} plates, ${readdirSync('public/models').length} model files, body mesh: ready`);
