// Checks how the request reader maps request text to incidences. Run: npm run check:handwriting
// Each case: the text as typed or as read by OCR (with its usual mistakes) -> the incidences expected.
// A "*" marks an incidence proposed as the usual series (region named without views).
import { build } from 'vite';

async function load(entry) {
  const res = await build({
    logLevel: 'silent',
    configFile: false,
    build: { ssr: true, write: false, lib: { entry, formats: ['es'] }, rollupOptions: { external: [] } }
  });
  const code = res.output ? res.output[0].code : res[0].output[0].code;
  return import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
}
const { readRequest } = await load('src/handwriting/match.ts');
const { clusterLines, pick } = await load('src/handwriting/lines.ts');

const cases = [
  // Plain requests, French
  ['Rx genou droit F+P', 'knee-ap knee-lat', 'right'],
  ['Radio thorax de face', 'chest-pa'],
  ['Rx thorax', 'chest-pa*'],
  ['Thorax F+P', 'chest-pa chest-lat'],
  ['Radio pulmonaire au lit', 'chest-ap-bed*'],
  ['Cheville G face + profil\nsuspicion fracture', 'ankle-ap ankle-lat', 'left'],
  ['Bassin de face', 'pelvis-ap'],
  ['Rachis lombaire F/P\nlombalgie chronique', 'lspine-ap lspine-lat'],
  ['Lomb. F+P', 'lspine-ap lspine-lat'],
  ['Incidence de Blondeau\nsinusite?', 'sinus-blondeau'],
  ['Épaule D face + profil de Lamy', 'shoulder-ap shoulder-y', 'right'],
  ['Epaule G RI RE + Lamy', 'shoulder-ap shoulder-y', 'left'],
  ['Poignet G F+P + scaphoïde', 'wrist-pa wrist-lat wrist-scaphoid', 'left'],
  ['ASP debout\nocclusion ?', 'abdomen-erect'],
  ['ASP debout et couché', 'abdomen-ap abdomen-erect'],
  ['ASP', 'abdomen-ap*'],
  ['Genoux en schuss + DFP 30°', 'knee-schuss knee-skyline', 'both'],
  ['Défilé fémoro-patellaire 30 60 90', 'knee-skyline'],
  ['Hanche D face + Lauenstein', 'hip-ap hip-lauenstein', 'right'],
  ['Rx bassin + hanche G face + profil', 'pelvis-ap hip-ap hip-lauenstein', 'left'],
  ['Faux profil de Lequesne bilatéral', 'hip-lequesne', 'both'],
  ['Rachis cervical F+P\nC1 C2 bouche ouverte', 'cspine-ap cspine-lat cspine-odontoid'],
  ['Rachis cervical F+P+C1C2', 'cspine-ap cspine-lat cspine-odontoid'],
  ['Crâne face + profil', 'skull-pa skull-lat'],
  ['Hirtz', 'skull-hirtz'],
  ['Pied D F + 3/4', 'foot-dp foot-oblique', 'right'],
  ['Coude G F+P', 'elbow-ap elbow-lat', 'left'],
  ['Face + profil du coude gauche', 'elbow-ap elbow-lat', 'left'],
  ['Genou et cheville D F+P', 'knee-ap knee-lat ankle-ap ankle-lat', 'right'],
  ['Main D F + 3/4', 'hand-pa hand-oblique', 'right'],
  ['Mains bilatérales F', 'hand-pa', 'both'],
  ['Calcanéum G', 'foot-lat* calcaneus-axial*', 'left'],
  ['Stecher G', 'wrist-scaphoid', 'left'],
  ['Avant-bras D F+P', 'forearm-ap forearm-lat', 'right'],
  ['Clavicule G', 'clavicle-ap*', 'left'],
  ['Âge osseux', 'hand-pa'],
  ['Genou D\nface + profil', 'knee-ap knee-lat', 'right'],
  // Regions added with the 3D plates
  ['Rx fémur droit F+P', 'femur-ap femur-lat', 'right'],
  ['Rachis dorsal F+P', 'tspine-ap tspine-lat'],
  ['Jambe G face + profil', 'leg-ap leg-lat', 'left'],
  ['Humérus D', 'humerus-ap* humerus-lat*', 'right'],
  ['Gril costal droit', 'ribs-ap* ribs-oblique*', 'right'],
  ['Sternum profil', 'sternum-lat'],
  ['Sacro-iliaques', 'sacroiliac*'],
  ['Pouce D F+P', 'thumb-ap thumb-lat', 'right'],
  ['Hanche G profil chirurgical', 'hip-crosstable', 'left'],
  ['Rachis cervical 3/4 bilatéral', 'cspine-oblique', 'both'],
  ['Incidence de Worms', 'skull-towne'],
  ['OPN profil', 'nasal-lat'],
  ['Défilé du canal carpien', 'wrist-tunnel'],
  // English
  ['Chest X-ray PA and lateral', 'chest-pa chest-lat'],
  ['Right wrist AP + lateral', 'wrist-pa wrist-lat', 'right'],
  ['R knee AP and lateral', 'knee-ap knee-lat', 'right'],
  ['AP pelvis\nleft hip frog leg', 'pelvis-ap hip-lauenstein', 'left'],
  ['Waters view', 'sinus-blondeau'],
  ['Knee R', 'knee-ap* knee-lat*', 'right'],
  ['Shoulder L AP + Y view\nCT head', 'shoulder-ap shoulder-y', 'left'],
  ['L5 S1 lumbar spine lateral', 'lspine-lat'],
  // Typical OCR mistakes on handwriting
  ['Dv Benali - Sevvice de +raumato\nRx genou dvoit F+P', 'knee-ap knee-lat', 'right'],
  ['Dr Bend - Service de fraumato\nRk genou droit F+P', 'knee-ap knee-lat', 'right'],
  ['Chenille 6 Lace + profil\nSuSPION Cracture', 'ankle-ap ankle-lat', 'left'],
  ['cheville G Sace + Profil\nSUSPicion $racture', 'ankle-ap ankle-lat', 'left'],
  ['Bas sin de $ ace', 'pelvis-ap'],
  ['GacWs \\ombaire E/R', 'lspine-ap* lspine-lat*'],
  ['Kachis lombaire F/P\nombalgie chronique', 'lspine-ap lspine-lat'],
  ['Incidence de Plondeau\ncinusite “', 'sinus-blondeau'],
  ['Epaule D face + profil de (amy', 'shoulder-ap shoulder-y', 'right'],
  ['Qoignet 6 ER + scasphoide', 'wrist-pa* wrist-lat* wrist-scaphoid'],
  ['ASR debout\nocclusion ?', 'abdomen-erect'],
  ['Genoux en cchucs + DFP 30', 'knee-schuss knee-skyline', 'both'],
  ['Gemux en sthuss + DFP 20', 'knee-schuss knee-skyline', 'both'],
  ['Hanche D face + (auenstein', 'hip-ap hip-lauenstein', 'right'],
  ['Hanche D Lace + Lanenstein', 'hip-ap hip-lauenstein', 'right'],
  ['Pachis cervical F+P\n(1 C2 bouche ouverte', 'cspine-ap cspine-lat cspine-odontoid'],
  ['Faux profil de Cequesne bilateral', 'hip-lequesne', 'both'],
  ['Faux prof | de Lequesne bilateral', 'hip-lequesne', 'both'],
  ['rane Lace + profil', 'skull-pa skull-lat'],
  ['Pied D F + 3/9', 'foot-dp foot-oblique', 'right'],
  ['Incidence de Hir+z', 'skull-hirtz'],
  ['Clvant bras G face ‘ profil', 'forearm-ap forearm-lat', 'left'],
  ['ENTRE HOSPITALIER\nnande d examen\nIncidence de Hirtz', 'skull-hirtz'],
  ['je d exa\n€\nC\nIncidence de Hirtz', 'skull-hirtz'],
  ['Hair durite face + 3/1', ''],
  ['hir', ''],
  // Not a radiograph, or not covered yet: nothing is proposed
  ['Scanner thoracique', ''],
  ['IRM du genou D', ''],
  ['Panoramique dentaire', ''],
  ['TDM cérébrale + Rx crâne F/P', 'skull-pa skull-lat'],
  ['Scanner thoracique + Rx genou D', 'knee-ap* knee-lat*', 'right'],
  ['Échographie abdominale\nASP', 'abdomen-ap*'],
  // Words that look like body parts must not become one
  ['Dr Mainy - douleur depuis 3 jours, mais pas de chute', '']
];

let errors = 0;
for (const [text, expected, side] of cases) {
  const r = readRequest(text);
  const got = r.exams.flatMap((e) => e.items.map((i) => i.id + (i.inferred ? '*' : ''))).sort().join(' ');
  const want = expected.split(' ').filter(Boolean).sort().join(' ');
  const gotSide = r.exams.map((e) => e.side).find(Boolean);
  if (got !== want || (side && gotSide !== side)) {
    errors++;
    console.error(`✗ ${JSON.stringify(text)}\n    expected ${want || '(nothing)'}${side ? ' [' + side + ']' : ''}\n    got      ${got || '(nothing)'} [${gotSide ?? '-'}]`);
  }
}
// How lines from the three Tesseract layouts are merged, and how a line's reading is chosen
// between Tesseract and the handwriting model.
const box = (x0, y0, x1, y1) => ({ x0, y0, x1, y1 });
const lineChecks = [
  [
    'a line split into words by the sparse layout is one line',
    () => {
      const c = clusterLines(
        [
          [{ text: 'Examen demandé :', conf: 95, bbox: box(80, 100, 400, 130) }, { text: 'Genou D F+P', conf: 50, bbox: box(100, 200, 500, 240) }],
          [{ text: 'Genou', conf: 40, bbox: box(100, 200, 220, 240) }, { text: 'D F+P', conf: 45, bbox: box(240, 202, 500, 241) }]
        ],
        1000,
        1400
      );
      return c.length === 2 && c[0].tess[0].text === 'Examen demandé :' && c[1].tess.length === 2 && c[1].tess[1].text === 'Genou D F+P';
    }
  ],
  [
    'specks and page-sized boxes are ignored',
    () => clusterLines([[{ text: '.', conf: 10, bbox: box(5, 5, 9, 9) }, { text: 'x', conf: 10, bbox: box(0, 0, 1000, 900) }]], 1000, 1400).length === 0
  ],
  [
    'the reading that parses into an exam wins over a more confident garble',
    () => pick([{ text: 'Gcnoa D FtP', conf: 0.95 }, { text: 'Genou D F+P', conf: 0.55 }]).text === 'Genou D F+P'
  ],
  [
    'when neither parses, the more confident reading wins',
    () => pick([{ text: 'Dr Martin', conf: 0.9 }, { text: 'Dr Mantn', conf: 0.4 }]).text === 'Dr Martin'
  ],
  ['an empty reading never wins', () => pick([{ text: ' ', conf: 1 }, { text: 'Coude G F+P', conf: 0.3 }]).text === 'Coude G F+P']
];
for (const [name, ok] of lineChecks) {
  if (!ok()) {
    errors++;
    console.error(`✗ lines: ${name}`);
  }
}
console.log(`${cases.length} request(s) and ${lineChecks.length} line check(s), ${errors} problem(s).`);
process.exit(errors ? 1 : 0);
