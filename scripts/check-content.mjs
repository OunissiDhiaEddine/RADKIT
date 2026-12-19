// Sanity checks for the incidence content. Run: npm run check:content
import { readFileSync } from 'node:fs';
import { build } from 'vite';

const res = await build({
  logLevel: 'silent',
  configFile: false,
  build: { ssr: true, write: false, lib: { entry: 'src/content/index.ts', formats: ['es'] }, rollupOptions: { external: [] } }
});
const code = res.output ? res.output[0].code : res[0].output[0].code;
const mod = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
const { incidences, parts } = mod;
const plates = JSON.parse(readFileSync('src/three/plates.json', 'utf8'));
const scenes = readFileSync('src/three/scenes/index.ts', 'utf8') + ['upper', 'lower', 'trunk', 'spine-head', 'more'].map((f) => { try { return readFileSync(`src/three/scenes/${f}.ts`, 'utf8'); } catch { return ''; } }).join('');
let errors = 0;
const fail = (m) => (errors++, console.error('✗', m));
const ids = new Set();
const checkL = (id, field, v) => {
  if (!v || typeof v.fr !== 'string' || typeof v.en !== 'string' || !v.fr.trim() || !v.en.trim()) fail(`${id}: ${field} missing FR or EN`);
};
for (const inc of incidences) {
  if (ids.has(inc.id)) fail(`duplicate id ${inc.id}`);
  ids.add(inc.id);
  if (!parts.some((p) => p.id === inc.part)) fail(`${inc.id}: unknown part ${inc.part}`);
  for (const f of ['name', 'projection', 'description', 'collimation']) checkL(inc.id, f, inc[f]);
  for (const f of ['positioning', 'centralRay', 'criteria', 'pathologies', 'tips']) (inc[f] ?? []).forEach((v, i) => checkL(inc.id, `${f}[${i}]`, v));
  if (!inc.positioning.length || !inc.centralRay.length || !inc.criteria.length || !inc.pathologies.length) fail(`${inc.id}: empty section`);
  const e = inc.exposure;
  if (!(e.kv[0] <= e.kv[1] && e.kv[0] >= 40 && e.kv[1] <= 150)) fail(`${inc.id}: kV out of range`);
  if (!(e.mas[0] <= e.mas[1] && e.mas[0] > 0 && e.mas[1] <= 200)) fail(`${inc.id}: mAs out of range`);
  if (!plates[inc.id]) fail(`${inc.id}: no rendered 3D plate`);
  if (!scenes.includes(`'${inc.id}'`)) fail(`${inc.id}: no 3D scene`);
}
for (const p of parts) if (!incidences.some((i) => i.part === p.id)) fail(`part ${p.id} has no incidence`);
console.log(`${incidences.length} incidences, ${parts.length} body parts, ${errors} problem(s).`);
process.exit(errors ? 1 : 0);
