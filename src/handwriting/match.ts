import type { L, PartId } from '../content/types';
import { t } from '../content/t';
import { incidences } from '../content';
import {
  anatomyPart,
  anatomyTerms,
  modifierTerms,
  namedTerms,
  notCoveredTerms,
  otherModalityTerms,
  sideTerms,
  stopWords,
  viewTerms,
  type Anatomy,
  type Modifier,
  type Side,
  type View
} from './lexicon';

/* ------------------------------------------------------------------ */
/* Normalisation and tokens                                            */
/* ------------------------------------------------------------------ */

/** Placeholder for strokes OCR often reads as brackets or bars: "(amy" for "Lamy". */
const WILD = '¦';

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/¾/g, ' 3/4 ')
    .replace(/[$£€]/g, 'f')
    .replace(/[([{|\\]/g, WILD)
    .replace(/\bc\s*1\s*[-/ ]?\s*c\s*2\b/g, 'c1c2')
    // A handwritten "t" is often read as "+": "+raumato", "Hir+z" (but keep "F+P", "face+profil").
    .replace(/(^|\s)\+(?=[a-z]{3,})/g, '$1t')
    .replace(/([a-z]{3,})\+(?=[a-z]{1,2}\b)/g, '$1t')
    .replace(/(\d)\s*\/\s*(\d)/g, '$1§$2')
    // "3/4" (oblique) is often read as 3/1, 3/9 or 2/4.
    .replace(/\b[23]§[1349]\b/g, '3§4')
    .replace(/[+/]/g, ' $& ')
    .replace(/§/g, '/')
    .replace(/[’'`]/g, ' ')
    .replace(new RegExp(`[^a-z0-9+/ ${WILD}]+`, 'g'), ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

interface Token {
  text: string;
  line: number;
  sep: boolean;
}

function tokenize(input: string): { tokens: Token[]; lines: string[] } {
  const lines = input.split(/\r?\n/);
  const tokens: Token[] = [];
  lines.forEach((raw, line) => {
    for (const w of normalize(raw).split(' ')) {
      if (!w) continue;
      const bare = w.replace(new RegExp(`^${WILD}+|${WILD}+$`, 'g'), '');
      // A lone bracket or bar is noise; keep it only inside a word.
      if (!bare && w.includes(WILD)) continue;
      tokens.push({ text: w, line, sep: w === '+' || w === '/' });
    }
  });
  return { tokens, lines };
}

/* ------------------------------------------------------------------ */
/* Fuzzy comparison tuned to OCR confusions                            */
/* ------------------------------------------------------------------ */

/** Shapes OCR mixes up on handwriting. Close look-alikes cost 0.3, looser ones 0.5 (a different letter costs 1). */
const confusableGroups: [string, number][] = [
  [`li1${WILD}tj`, 0.3],
  [`ce${WILD}`, 0.3],
  ['o0', 0.3],
  ['s5', 0.3],
  ['z2', 0.3],
  ['g69q', 0.3],
  ['14', 0.3],
  ['ftl', 0.45],
  ['sfc', 0.45],
  ['oaue', 0.5],
  ['uvna', 0.5],
  ['mnw', 0.5],
  ['rpkbfcnv', 0.5],
  ['hkbn', 0.5],
  ['yvjg', 0.5],
  ['oc', 0.5]
];
const confusable = new Map<string, number>();
for (const [g, cost] of confusableGroups)
  for (const a of g) for (const b of g) if (a !== b) confusable.set(a + b, Math.min(cost, confusable.get(a + b) ?? 1));

const subCost = (a: string, b: string) => (a === b ? 0 : confusable.get(a + b) ?? 1);
const indelCost = (c: string) => (c === WILD || c === ' ' ? 0.3 : 1);

function distance(a: string, b: string): number {
  const n = b.length;
  let prev = new Array<number>(n + 1);
  let cur = new Array<number>(n + 1);
  prev[0] = 0;
  for (let j = 1; j <= n; j++) prev[j] = prev[j - 1] + indelCost(b[j - 1]);
  for (let i = 1; i <= a.length; i++) {
    cur[0] = prev[0] + indelCost(a[i - 1]);
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(
        prev[j] + indelCost(a[i - 1]),
        cur[j - 1] + indelCost(b[j - 1]),
        prev[j - 1] + subCost(a[i - 1], b[j - 1])
      );
    }
    [prev, cur] = [cur, prev];
  }
  return prev[n];
}

/** Similarity in [0, 1] between what was read and a vocabulary term. */
export function similarity(read: string, term: string): number {
  if (read === term) return 1;
  const d = Math.min(distance(read, term), distance(read.replace(/ /g, ''), term.replace(/ /g, '')));
  return Math.max(0, 1 - d / Math.max(read.length, term.length));
}

function threshold(term: string): number {
  const n = term.replace(/ /g, '').length;
  if (n <= 3) return 0.83;
  if (n === 4) return 0.85;
  if (n === 5) return 0.78;
  return 0.72;
}

/* ------------------------------------------------------------------ */
/* Finding vocabulary in the token stream                              */
/* ------------------------------------------------------------------ */

type Payload =
  | { kind: 'anatomy'; a: Anatomy; plural?: boolean }
  | { kind: 'view'; v: View[]; letter?: boolean }
  | { kind: 'named'; a: Anatomy; id: string }
  | { kind: 'modifier'; m: Modifier }
  | { kind: 'side'; s: Side; letter?: boolean }
  | { kind: 'notCovered'; label: L }
  | { kind: 'other'; label: L };

interface Entry {
  term: string;
  words: number;
  exact: boolean;
  p: Payload;
}

const entries: Entry[] = [
  ...anatomyTerms.map((e) => ({ term: e.term, exact: !!e.exact, p: { kind: 'anatomy', a: e.a, plural: e.plural } as Payload })),
  ...viewTerms.map((e) => ({ term: e.term, exact: !!e.exact, p: { kind: 'view', v: e.v, letter: e.letter } as Payload })),
  ...namedTerms.map((e) => ({ term: e.term, exact: !!e.exact, p: { kind: 'named', a: e.a, id: e.id } as Payload })),
  ...modifierTerms.map((e) => ({ term: e.term, exact: !!e.exact, p: { kind: 'modifier', m: e.m } as Payload })),
  ...sideTerms.map((e) => ({ term: e.term, exact: !!e.exact, p: { kind: 'side', s: e.s, letter: e.letter } as Payload })),
  ...notCoveredTerms.map((e) => ({ term: e.term, exact: !!e.exact, p: { kind: 'notCovered', label: e.label } as Payload })),
  ...otherModalityTerms.map((e) => ({ term: e.term, exact: !!e.exact, p: { kind: 'other', label: e.label } as Payload }))
].map((e) => ({ ...e, words: e.term.split(' ').length }));

interface Hit {
  start: number;
  end: number; // exclusive
  score: number;
  term: string;
  p: Payload;
}

const longStopWords = [...stopWords].filter((w) => w.length >= 4);
/** A misread common word ("Sevvice") must not become a term ("sunrise"). */
const closerToStopWord = (read: string, score: number) => longStopWords.some((w) => similarity(read, w) >= Math.max(score, 0.75));
/** The word after "Dr" is a name. */
const nameMarkers = new Set(['dr', 'docteur', 'pr', 'professeur', 'nom', 'prenom', 'mr', 'mme', 'mlle', 'm']);

function findHits(tokens: Token[]): Hit[] {
  const all: Hit[] = [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].sep) continue;
    const isName = i > 0 && nameMarkers.has(tokens[i - 1].text);
    for (const e of entries) {
      const spans = e.exact ? [e.words] : [e.words, e.words + 1, e.words - 1].filter((k) => k >= 1);
      for (const k of spans) {
        if (i + k > tokens.length) continue;
        const slice = tokens.slice(i, i + k);
        if (slice.some((tk) => tk.sep) || slice.some((tk) => tk.line !== slice[0].line)) continue;
        // An extra word is only allowed to mend a split word ("Bas sin"), never to swallow a letter.
        if (k > e.words && slice.some((tk) => tk.text.length < 3)) continue;
        const read = slice.map((tk) => tk.text).join(' ');
        if (e.exact) {
          if (read === e.term) all.push({ start: i, end: i + k, score: 1, term: e.term, p: e.p });
          continue;
        }
        if (read === e.term) {
          all.push({ start: i, end: i + k, score: 1, term: e.term, p: e.p });
          continue;
        }
        // Common words and names are never stretched into a term.
        if (isName || slice.some((tk) => stopWords.has(tk.text) && !e.term.split(' ').includes(tk.text))) continue;
        if (Math.abs(read.length - e.term.length) > e.term.length * 0.4 + 1) continue;
        let score = similarity(read, e.term);
        // Doctors abbreviate: "lomb.", "chev.", "poig." (prefix of a long body-part word).
        if (k === 1 && e.p.kind === 'anatomy' && e.words === 1 && read.length >= 4 && e.term.length >= 6 && e.term.startsWith(read))
          score = Math.max(score, 0.82);
        if (k < e.words && score < 0.9) continue;
        if (score >= threshold(e.term) && !(k === 1 && closerToStopWord(read, score))) all.push({ start: i, end: i + k, score, term: e.term, p: e.p });
      }
    }
  }
  // Keep the strongest non-overlapping readings: long, well-read terms first.
  // A loose reading spanning several words must not swallow a word read exactly ("face ‘ profil" is not "false profile").
  const exactAt = new Set(all.filter((h) => h.score === 1 && h.end - h.start === 1).map((h) => h.start));
  for (let k = all.length - 1; k >= 0; k--) {
    const h = all[k];
    if (h.score >= 0.9 || h.end - h.start < 2) continue;
    const words = h.term.split(' ');
    for (let j = h.start; j < h.end; j++)
      if (exactAt.has(j) && !words.includes(tokens[j].text)) {
        all.splice(k, 1);
        break;
      }
  }
  const weight = (h: Hit) => h.term.length * h.score ** 3;
  all.sort((a, b) => weight(b) - weight(a) || b.score - a.score);
  const used = new Array<boolean>(tokens.length).fill(false);
  const picked: Hit[] = [];
  for (const h of all) {
    let free = true;
    for (let j = h.start; j < h.end; j++) if (used[j]) free = false;
    if (!free) continue;
    for (let j = h.start; j < h.end; j++) used[j] = true;
    picked.push(h);
  }
  picked.sort((a, b) => a.start - b.start);

  // Single letters (F, P, D, G, R, L) are only trusted in context: side letters next to a body part,
  // then view letters next to "+", "/" or a body part (with its side letter) on the same line.
  const touches = (o: Hit | undefined, h: Hit) => !!o && (o.end === h.start || o.start === h.end);
  const sides = picked.filter((h, idx) => {
    if (!(h.p.kind === 'side' && h.p.letter)) return true;
    const prev = picked[idx - 1];
    const next = picked[idx + 1];
    const afterPart = touches(prev, h) && (prev!.p.kind === 'anatomy' || prev!.p.kind === 'named');
    const beforePart = touches(next, h) && next!.p.kind === 'anatomy';
    return h.term === '6' ? afterPart : afterPart || beforePart;
  });
  return sides.filter((h, idx) => {
    if (!(h.p.kind === 'view' && h.p.letter)) return true;
    if (tokens[h.start - 1]?.sep || tokens[h.end]?.sep) return true;
    const prev = sides[idx - 1];
    const before = prev?.p.kind === 'side' && touches(prev, h) ? sides[idx - 2] : prev;
    return (
      !!before &&
      (before.p.kind === 'anatomy' || before.p.kind === 'side') &&
      before.end >= h.start - 2 &&
      tokens[before.start].line === tokens[h.start].line
    );
  });
}

/* ------------------------------------------------------------------ */
/* From readings to incidences                                         */
/* ------------------------------------------------------------------ */

export interface ExamItem {
  id: string;
  /** True when the doctor named the region only and RADKIT proposes the usual series. */
  inferred: boolean;
  /** The body part word it came from (the scaphoid and the wrist both give wrist views). */
  from: Anatomy;
}

export interface Exam {
  part: PartId;
  side?: Side;
  items: ExamItem[];
  notes: L[];
  /** The request lines this exam was read from. */
  evidence: string[];
  /** Lowest reading score behind this exam (1 = read exactly). */
  score: number;
}

export interface ReadResult {
  exams: Exam[];
  notCovered: L[];
  otherModality: L[];
}

interface Segment {
  a: Anatomy;
  anatomyTerm: string;
  anatomyScore: number;
  line: number;
  views: Set<View>;
  named: string[];
  mods: Set<Modifier>;
  side?: Side;
  scores: number[];
  lines: Set<number>;
  firstToken: number;
  lastToken: number;
}

const note = {
  hipLat: t(
    'Profil de hanche : Lauenstein proposé. Traumatisme ou prothèse : préférez le profil chirurgical (rayon horizontal).',
    'Hip lateral: frog-leg (Lauenstein) proposed. After trauma or with a prosthesis, use the cross-table lateral instead.'
  ),
  hipSet: t('Beaucoup de protocoles ajoutent un bassin de face.', 'Many protocols add an AP pelvis.'),
  calcLat: t('Profil du calcanéum : profil de pied centré sur le calcanéum.', 'Calcaneus lateral: foot lateral centred on the calcaneus.'),
  sinusLat: t('Profil des sinus : profil de crâne centré sur les sinus.', 'Sinus lateral: skull lateral centred on the sinuses.'),
  finger: t(
    'Doigt : faites la main de face et de 3/4, ou des clichés centrés sur le doigt selon le protocole du service.',
    'Finger: take the hand PA and oblique, or views centred on the finger as per your department protocol.'
  ),
  weightBearing: t('Demandé en charge : réalisez les clichés debout.', 'Weight-bearing requested: take the views standing.'),
  rotation: t(
    'Rotations demandées : répétez la face en rotation interne et externe.',
    'Rotations requested: repeat the AP in internal and external rotation.'
  ),
  ribsChest: t('Gril costal : un thorax de face est souvent associé (pneumothorax).', 'Ribs: a chest PA is often added (pneumothorax).'),
  bedsideChest: t('Patient alité : thorax de face au lit (AP).', 'Patient in bed: chest AP at the bedside.'),
  dfpAngles: t(
    'DFP 30°/60°/90° : même incidence axiale répétée à plusieurs degrés de flexion du genou.',
    'Skyline at 30°/60°/90°: the same axial view repeated at several degrees of knee flexion.'
  ),
  bilateral: t('Bilatéral : un jeu de clichés pour chaque côté, ou un cliché comparatif.', 'Bilateral: one set per side, or a comparative view.'),
  noView: (v: View): L =>
    ({
      front: t('Pas d’incidence de face pour cette région dans RADKIT.', 'No frontal view for this region in RADKIT.'),
      lateral: t('Pas d’incidence de profil pour cette région dans RADKIT.', 'No lateral view for this region in RADKIT.'),
      oblique: t('Pas d’incidence de 3/4 pour cette région dans RADKIT.', 'No oblique view for this region in RADKIT.'),
      axial: t('Pas d’incidence axiale pour cette région dans RADKIT.', 'No axial view for this region in RADKIT.')
    })[v]
};

type ViewMap = Partial<Record<View, string>>;

/** Incidence for each view, and the usual series when the doctor names the region only. */
function series(seg: Segment): { views: ViewMap; usual: string[]; notes: L[] } {
  const m = seg.mods;
  switch (seg.a) {
    case 'chest': {
      const front = m.has('bedside') || (m.has('supine') && !m.has('erect')) ? 'chest-ap-bed' : 'chest-pa';
      return { views: { front, lateral: 'chest-lat' }, usual: [front], notes: front === 'chest-ap-bed' ? [note.bedsideChest] : [] };
    }
    case 'abdomen': {
      const both = m.has('erect') && m.has('supine');
      const usual = both ? ['abdomen-ap', 'abdomen-erect'] : m.has('erect') ? ['abdomen-erect'] : ['abdomen-ap'];
      return { views: { front: usual[0] }, usual, notes: [] };
    }
    case 'shoulder':
      return { views: { front: 'shoulder-ap', lateral: 'shoulder-y' }, usual: ['shoulder-ap', 'shoulder-y'], notes: [] };
    case 'clavicle':
      return { views: { front: 'clavicle-ap' }, usual: ['clavicle-ap'], notes: [] };
    case 'elbow':
      return { views: { front: 'elbow-ap', lateral: 'elbow-lat' }, usual: ['elbow-ap', 'elbow-lat'], notes: [] };
    case 'forearm':
      return { views: { front: 'forearm-ap', lateral: 'forearm-lat' }, usual: ['forearm-ap', 'forearm-lat'], notes: [] };
    case 'wrist':
      return { views: { front: 'wrist-pa', lateral: 'wrist-lat' }, usual: ['wrist-pa', 'wrist-lat'], notes: [] };
    case 'scaphoid':
      return { views: { front: 'wrist-scaphoid' }, usual: ['wrist-scaphoid'], notes: [] };
    case 'hand':
      return { views: { front: 'hand-pa', oblique: 'hand-oblique' }, usual: ['hand-pa', 'hand-oblique'], notes: [] };
    case 'finger':
      return { views: { front: 'hand-pa', oblique: 'hand-oblique' }, usual: ['hand-pa', 'hand-oblique'], notes: [note.finger] };
    case 'pelvis':
      return { views: { front: 'pelvis-ap' }, usual: ['pelvis-ap'], notes: [] };
    case 'hip':
      return {
        views: { front: 'hip-ap', lateral: 'hip-lauenstein', oblique: 'hip-lequesne' },
        usual: ['hip-ap', 'hip-lauenstein'],
        notes: [note.hipSet]
      };
    case 'knee':
      return {
        views: { front: 'knee-ap', lateral: 'knee-lat', axial: 'knee-skyline' },
        usual: ['knee-ap', 'knee-lat'],
        notes: m.has('weightBearing') || m.has('erect') ? [note.weightBearing] : []
      };
    case 'patella':
      return { views: { lateral: 'knee-lat', axial: 'knee-skyline' }, usual: ['knee-lat', 'knee-skyline'], notes: [] };
    case 'ankle':
      return { views: { front: 'ankle-ap', lateral: 'ankle-lat' }, usual: ['ankle-ap', 'ankle-lat'], notes: [] };
    case 'foot':
      return {
        views: { front: 'foot-dp', oblique: 'foot-oblique', lateral: 'foot-lat' },
        usual: ['foot-dp', 'foot-oblique'],
        notes: m.has('weightBearing') || m.has('erect') ? [note.weightBearing] : []
      };
    case 'calcaneus':
      return { views: { lateral: 'foot-lat', axial: 'calcaneus-axial' }, usual: ['foot-lat', 'calcaneus-axial'], notes: [note.calcLat] };
    case 'cspine':
      return { views: { front: 'cspine-ap', lateral: 'cspine-lat', oblique: 'cspine-oblique' }, usual: ['cspine-ap', 'cspine-lat'], notes: [] };
    case 'lspine':
      return { views: { front: 'lspine-ap', lateral: 'lspine-lat', oblique: 'lspine-oblique' }, usual: ['lspine-ap', 'lspine-lat'], notes: [] };
    case 'skull':
      return { views: { front: 'skull-pa', lateral: 'skull-lat', axial: 'skull-hirtz' }, usual: ['skull-pa', 'skull-lat'], notes: [] };
    case 'sinus':
      return { views: { front: 'sinus-blondeau', lateral: 'skull-lat' }, usual: ['sinus-blondeau'], notes: [] };
    case 'thumb':
      return { views: { front: 'thumb-ap', lateral: 'thumb-lat' }, usual: ['thumb-ap', 'thumb-lat'], notes: [] };
    case 'humerus':
      return { views: { front: 'humerus-ap', lateral: 'humerus-lat' }, usual: ['humerus-ap', 'humerus-lat'], notes: [] };
    case 'femur':
      return { views: { front: 'femur-ap', lateral: 'femur-lat' }, usual: ['femur-ap', 'femur-lat'], notes: [] };
    case 'leg':
      return { views: { front: 'leg-ap', lateral: 'leg-lat' }, usual: ['leg-ap', 'leg-lat'], notes: [] };
    case 'tspine':
      return { views: { front: 'tspine-ap', lateral: 'tspine-lat' }, usual: ['tspine-ap', 'tspine-lat'], notes: [] };
    case 'ribs':
      return { views: { front: 'ribs-ap', oblique: 'ribs-oblique' }, usual: ['ribs-ap', 'ribs-oblique'], notes: [note.ribsChest] };
    case 'sternum':
      return { views: { lateral: 'sternum-lat' }, usual: ['sternum-lat'], notes: [] };
    case 'sacrum':
      return { views: { lateral: 'sacrum-lat' }, usual: ['sacrum-lat'], notes: [] };
    case 'sacroiliac':
      return { views: { front: 'sacroiliac' }, usual: ['sacroiliac'], notes: [] };
    case 'mandible':
      return { views: { front: 'mandible-pa' }, usual: ['mandible-pa'], notes: [] };
    case 'nasal':
      return { views: { lateral: 'nasal-lat' }, usual: ['nasal-lat'], notes: [] };
  }
}

const order = new Map(incidences.map((inc, i) => [inc.id, i]));

export function readRequest(text: string): ReadResult {
  const { tokens, lines } = tokenize(text);
  const hits = findHits(tokens);
  const notCovered: L[] = [];
  const otherModality: L[] = [];
  const pushUnique = (list: L[], l: L) => !list.some((x) => x.en === l.en) && list.push(l);

  // 1. Cut the request into segments, one per body part named.
  const segs: Segment[] = [];
  const newSeg = (a: Anatomy, h: Hit): Segment => {
    const s: Segment = {
      a,
      anatomyTerm: h.term,
      anatomyScore: h.score,
      line: tokens[h.start].line,
      views: new Set(),
      named: [],
      mods: new Set(),
      scores: [h.score],
      lines: new Set([tokens[h.start].line]),
      firstToken: h.start,
      lastToken: h.end
    };
    segs.push(s);
    return s;
  };
  let current: Segment | undefined;
  // Readings met before the first body part of a line wait for that part ("Face + profil du genou").
  let pending: Hit[] = [];
  const attach = (s: Segment, h: Hit) => {
    s.scores.push(h.score);
    s.lines.add(tokens[h.start].line);
    s.lastToken = Math.max(s.lastToken, h.end);
    const p = h.p;
    if (p.kind === 'view') p.v.forEach((v) => s.views.add(v));
    else if (p.kind === 'named') s.named.push(p.id);
    else if (p.kind === 'modifier') s.mods.add(p.m);
    else if (p.kind === 'side') s.side = s.side && s.side !== p.s ? 'both' : p.s;
  };
  const open = (a: Anatomy, h: Hit) => {
    current = newSeg(a, h);
    pending.forEach((x) => attach(current!, x));
    pending = [];
    return current;
  };
  const isPart = (h: Hit) => h.p.kind === 'anatomy' || h.p.kind === 'named';

  // "Scanner thoracique + Rx genou": the chest goes with the CT; the knee is a radiograph again.
  let otherUntil = -1;
  const resets = new Set(['+', 'rx', 'radio', 'radiographie', 'cliche', 'cliches', 'xray']);
  const forOtherModality = (h: Hit) => {
    if (otherUntil < 0 || h.start < otherUntil || tokens[h.start].line !== tokens[otherUntil - 1].line) return false;
    for (let j = otherUntil; j < h.start; j++) if (resets.has(tokens[j].text) || tokens[j].line !== tokens[otherUntil - 1].line) return false;
    return true;
  };

  for (let idx = 0; idx < hits.length; idx++) {
    const h = hits[idx];
    const p = h.p;
    const line = tokens[h.start].line;
    if (forOtherModality(h)) continue;
    otherUntil = p.kind === 'other' ? h.end : forOtherModality(h) ? otherUntil : -1;
    if (p.kind === 'notCovered') {
      pushUnique(notCovered, p.label);
      continue;
    }
    if (p.kind === 'other') {
      pushUnique(otherModality, p.label);
      continue;
    }
    if (p.kind === 'anatomy') {
      const s = open(p.a, h);
      if (p.plural) s.side = 'both';
      continue;
    }
    if (p.kind === 'named') {
      const fits = current && anatomyPart[current.a] === anatomyPart[p.a] && current.lastToken >= h.start - 12;
      // A loosely read eponym ("durite" for "defile") cannot start an exam on its own.
      if (!fits && h.score < 0.85) continue;
      attach(fits ? current! : open(p.a, h), h);
      continue;
    }
    // A view, side or modifier: does a body part come later on this line, before any other part?
    const partFirstOnLine = !hits.slice(0, idx).some((x) => tokens[x.start].line === line && isPart(x));
    const partLaterOnLine = hits.slice(idx + 1).some((x) => tokens[x.start].line === line && isPart(x));
    if (!current || (partFirstOnLine && partLaterOnLine)) pending.push(h);
    else attach(current, h);
  }

  // A short body-part word read loosely ("hir" for "hip") only counts if something else on the request backs it.
  for (let i = segs.length - 1; i >= 0; i--) {
    const s = segs[i];
    const loose = s.anatomyScore < 1 && s.anatomyTerm.length <= 3;
    if (loose && !s.views.size && !s.named.length && !s.mods.size && !s.side) segs.splice(i, 1);
  }

  // "Genou et cheville D F+P": an empty segment followed by a connector shares the next one's views.
  for (let i = 0; i < segs.length - 1; i++) {
    const s = segs[i];
    const n = segs[i + 1];
    if (s.views.size || s.named.length || s.mods.size || s.line !== n.line) continue;
    const between = tokens.slice(s.lastToken, n.firstToken).map((tk) => tk.text);
    if (between.every((w) => w === '+' || w === '/' || w === 'et' || w === 'and' || w === ',')) {
      n.views.forEach((v) => s.views.add(v));
      n.mods.forEach((m) => s.mods.add(m));
      if (!s.side) s.side = n.side;
    }
  }

  // 2. Each segment gives incidences; segments of the same region and side are merged.
  const exams: Exam[] = [];
  for (const s of segs) {
    const { views, usual, notes } = series(s);
    const items: ExamItem[] = [];
    const extra: L[] = [...notes];
    const add = (id: string, inferred: boolean) => {
      const have = items.find((x) => x.id === id);
      if (have) have.inferred &&= inferred;
      else items.push({ id, inferred, from: s.a });
    };
    for (const v of ['front', 'lateral', 'oblique', 'axial'] as View[]) {
      if (!s.views.has(v)) continue;
      const id = views[v];
      if (id) add(id, false);
      else extra.push(note.noView(v));
    }
    s.named.forEach((id) => add(id, false));
    if (s.a === 'shoulder' && s.mods.has('rotation')) add('shoulder-ap', false);
    // Naming these is naming the view: there is a single incidence for them.
    const explicitMods = (s.a === 'abdomen' && (s.mods.has('erect') || s.mods.has('supine'))) || ['scaphoid', 'pelvis', 'sinus'].includes(s.a);
    if (!s.views.size && !s.named.length && !items.length) usual.forEach((id) => add(id, !explicitMods));
    else if (s.a === 'abdomen' && !s.views.size) usual.forEach((id) => add(id, false));
    if (items.some((x) => x.id === 'knee-skyline') && [...s.lines].some((l) => /\b(30|45|60|90)\b/.test(lines[l]))) extra.push(note.dfpAngles);
    if (s.a === 'hip' && s.views.has('lateral')) extra.push(note.hipLat);
    if (s.a === 'sinus' && s.views.has('lateral')) extra.push(note.sinusLat);
    if (s.mods.has('rotation') && (s.a === 'shoulder' || items.some((x) => x.id === 'shoulder-ap'))) extra.push(note.rotation);
    if (s.side === 'both') extra.push(note.bilateral);

    const part = anatomyPart[s.a];
    const evidence = [...s.lines].sort((a, b) => a - b).map((l) => lines[l].trim()).filter(Boolean);
    const score = Math.min(...s.scores);
    const same = exams.find((e) => e.part === part && (!s.side || !e.side || e.side === s.side));
    if (same) {
      same.side ??= s.side;
      for (const it of items) {
        const have = same.items.find((x) => x.id === it.id);
        if (have) have.inferred &&= it.inferred;
        else same.items.push(it);
      }
      extra.forEach((n) => !same.notes.some((x) => x.en === n.en) && same.notes.push(n));
      evidence.forEach((e) => !same.evidence.includes(e) && same.evidence.push(e));
      same.score = Math.min(same.score, score);
    } else {
      exams.push({ part, side: s.side, items, notes: extra.filter((n, i) => extra.findIndex((x) => x.en === n.en) === i), evidence, score });
    }
  }
  // When the doctor wrote exact views for a body part somewhere, drop the "usual series" guesses for it.
  for (const e of exams) {
    e.items = e.items.filter((x) => !x.inferred || !e.items.some((y) => !y.inferred && y.from === x.from));
    e.items.sort((a, b) => order.get(a.id)! - order.get(b.id)!);
  }
  return { exams, notCovered, otherModality };
}

/**
 * How much sense a reading makes as an exam request: higher when more incidences are read, read
 * exactly and named explicitly. Used to choose between several readings of the same photo.
 */
export function scoreReading(text: string): number {
  const r = readRequest(text);
  let s = 0;
  for (const e of r.exams) for (const it of e.items) s += (it.inferred ? 0.4 : 1) * e.score;
  return s;
}
