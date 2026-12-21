// Sanity checks for the CT tab: texts, links between pages, search and calculators. Run: npm run check:tdm
import { build } from 'vite';

const res = await build({
  logLevel: 'silent',
  configFile: false,
  build: { ssr: true, write: false, lib: { entry: 'src/tdm/index.ts', formats: ['es'] }, rollupOptions: { external: [] } }
});
const code = res.output ? res.output[0].code : res[0].output[0].code;
const m = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
let errors = 0;
const fail = (msg) => (errors++, console.error('✗', msg));

/** Every object with a fr or en key, at any depth, must hold both languages. */
const walk = (path, v) => {
  if (!v || typeof v !== 'object') return;
  if ('fr' in v || 'en' in v) {
    for (const k of ['fr', 'en']) if (typeof v[k] !== 'string' || !v[k].trim()) fail(`${path}: missing ${k}`);
    if (/\d,\d/.test(v.en ?? '')) fail(`${path}: decimal comma in English`);
    if (/\d\.\d/.test(v.fr ?? '')) fail(`${path}: decimal point in French`);
    // The same numbers must appear in both languages.
    const nums = (s) => (s.replace(/(\d),(\d)/g, '$1.$2').match(/\d+(\.\d+)?/g) ?? []).sort().join(' ');
    if (v.fr && v.en && nums(v.fr) !== nums(v.en)) fail(`${path}: numbers differ, "${v.fr}" / "${v.en}"`);
    return;
  }
  for (const [k, c] of Object.entries(v)) walk(`${path}.${c?.id ?? k}`, c);
};
for (const k of ['protocols', 'ctRegions', 'timingRows', 'adultDrl', 'childDrl', 'sources', 'safety', 'text']) walk(k, m[k]);

const unique = (name, list) => {
  const seen = new Set();
  for (const { id } of list) seen.has(id) ? fail(`${name}: duplicate id ${id}`) : seen.add(id);
  return seen;
};
const ids = unique('protocols', m.protocols);
const timing = unique('timing', m.timingRows);
const drl = unique('dose levels', [...m.adultDrl, ...m.childDrl]);
const regions = unique('regions', m.ctRegions);
const used = new Set();
for (const p of m.protocols) {
  if (!regions.has(p.region)) fail(`${p.id}: unknown region ${p.region}`);
  for (const f of ['phases', 'recons', 'indications', 'sources']) if (!p[f]?.length) fail(`${p.id}: no ${f}`);
  for (const s of p.sources) m.sources[s] ? used.add(s) : fail(`${p.id}: unknown source ${s}`);
  for (const k of p.timing ?? []) if (!timing.has(k)) fail(`${p.id}: unknown timing ${k}`);
  for (const k of p.drl ?? []) if (!drl.has(k)) fail(`${p.id}: unknown dose level ${k}`);
  if (p.contrast === 'none' && (p.injection || p.calc)) fail(`${p.id}: injection on a protocol without contrast`);
  if (p.contrast !== 'none' && !p.injection) fail(`${p.id}: no injection details`);
}
for (const r of m.timingRows) {
  if (!r.sources.length) fail(`timing ${r.id}: no source`);
  for (const s of r.sources) if (!m.sources[s]) fail(`timing ${r.id}: unknown source ${s}`);
}
for (const s of Object.values(m.sources)) if (!s.url.startsWith('https://')) fail(`source ${s.org}: ${s.url}`);
for (const d of [...m.adultDrl, ...m.childDrl]) if (d.gCtdi > d.ctdi || d.gDlp > d.dlp) fail(`${d.id}: guide value above the reference level`);

/* Calculators, against values worked out by hand. */
const near = (name, got, want, tol = 0.05) => Math.abs(got - want) > tol && fail(`${name}: got ${got}, expected ${want}`);
near('70 kg, 120 kV, iodine', m.bodyDose(70, 120, 350).iodine, 35);
near('70 kg, 120 kV, 350 mg/mL', m.bodyDose(70, 120, 350).volume, 100);
near('70 kg, 100 kV, 350 mg/mL', m.bodyDose(70, 100, 350).volume, 80);
near('70 kg, 80 kV, 300 mg/mL', m.bodyDose(70, 80, 300).volume, 70);
near('lean weight, man 100 kg 180 cm', m.leanWeight('m', 100, 180), 69.56);
near('lean weight, woman 90 kg 165 cm', m.leanWeight('f', 90, 165), 52.425);
near('lean dose, man 100 kg 180 cm, 350', m.leanDose('m', 100, 180, 350).volume, 139.12);
near('vessel flow low, 120 kV, 400', m.vesselFlow(120, 400).flow[0], 3);
near('vessel flow high, 120 kV, 400', m.vesselFlow(120, 400).flow[1], 4);
near('vessel volume, 100 kV, 400, 12 s', m.vesselFlow(100, 400, 12).volume[0], 30);
near('creatinine 1 mg/dL', m.toUmol(1, 'mgdl'), 88.4);
near('creatinine 10 mg/L', m.toUmol(10, 'mgl'), 88.4);
near('eGFR woman 62 µmol/L, 50 y', m.egfr('f', 50, 62), 144 * 0.993 ** 50);
near('eGFR man 80 µmol/L, 50 y', m.egfr('m', 50, 80), 141 * 0.993 ** 50);
near('eGFR man 160 µmol/L, 70 y', m.egfr('m', 70, 160), 141 * 2 ** -1.209 * 0.993 ** 70);
near('median, odd', m.median([3, 1, 2]), 2);
near('median, even', m.median([4, 1, 3, 2]), 2.5);
for (const [g, b] of [[61, 'normal'], [60, 'moderate'], [30, 'moderate'], [29, 'severe']]) if (m.bandOf(g) !== b) fail(`band of ${g}: ${m.bandOf(g)}`);
for (const [g, acute, icu, want] of [[30, false, false, false], [29, false, false, true], [44, false, true, true], [45, false, true, false], [90, true, false, true]])
  if (m.atRisk(g, acute, icu) !== want) fail(`risk for ${g}, acute ${acute}, ICU ${icu}`);

/* Search: the first result for words a technician would type, in both languages. */
for (const [q, want] of [
  ['EP', 'pe'], ['embolie', 'pe'], ['pulmonary embolism', 'pe'], ['TAP', 'cap'], ['calcul', 'renal-colic'], ['stone', 'renal-colic'], ['sinusite', 'sinus'],
  ['CHC', 'liver'], ['hématurie', 'urography'], ['uroscanner', 'urography'], ['carotide', 'cta-head-neck'], ['rocher', 'temporal'], ['scaphoïde', 'wrist'], ['score calcique', 'calcium'],
  ['Crohn', 'enterography'], ['hernie discale', 'lspine'], ['AAA', 'aorta-abdominal'], ['dissection', 'aorta-dissection'], ['bodyscan', 'trauma'], ['appendicitis', 'abdomen-pelvis']
]) {
  const got = m.searchProtocols(q)[0]?.id;
  if (got !== want) fail(`search "${q}": ${got}, expected ${want}`);
}
if (m.searchProtocols('zzz').length) fail('search "zzz" should find nothing');

console.log(`${ids.size} CT protocols, ${timing.size} injection timings, ${drl.size} dose levels, ${used.size} sources used, ${errors} problem(s).`);
process.exit(errors ? 1 : 0);
