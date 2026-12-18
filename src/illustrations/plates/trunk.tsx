import { Angle, Body, Callout, Caption, Centre, Cross, Detector, Dim, Field, Floor, Plate, RefLine, Surface, Table, Tag, WallStand, XRay, add, type Pt } from '../kit';
import { frontFigure, sideFigure } from '../anatomy';
import { Figure, supine, useCaps, useL } from './common';

const HIPS_ON_HIPS = { shoulder: [3, -150], elbow: [19, -124], wrist: [3, -104], hand: [-3, -100], shoulderF: [1, -150], elbowF: [16, -124], wristF: [0, -104], handF: [-5, -100] } as const;

/* ───────── Chest PA ───────── */
export function ChestPASide() {
  const c = useCaps();
  const l = useL();
  const fig = sideFigure({ at: [214, 222], k: 0.98, j: { ...HIPS_ON_HIPS, headDeg: -10 } as never });
  const det = 248;
  const t7 = fig.P([-15, -132]);
  return (
    <Plate>
      <Caption text={c.side} />
      <Floor />
      <WallStand x={det - 2} y={t7[1] + 6} len={112} />
      <Figure far={fig.far} near={fig.near} />
      <Body shapes={fig.arm} />
      <XRay to={t7} deg={0} dist={150} end={[det - 2, t7[1]]} spread={30} />
      <Dim a={[t7[0] - 150, 32]} b={[det, 32]} text="180 cm" />
      <Centre text={l('RD horizontal · T7 (pointe des omoplates)', 'Horizontal CR · T7 (scapular tips)')} />
    </Plate>
  );
}

export function ChestPABack() {
  const l = useL();
  const fig = frontFigure({
    at: [160, 296],
    k: 1.2,
    j: { shoulderR: [-21, -152], elbowR: [-40, -125], wristR: [-26, -104], handR: [-20, -101], shoulderL: [21, -152], elbowL: [40, -125], wristL: [26, -104], handL: [20, -101] }
  });
  const top = fig.P([0, -171])[1];
  const bot = fig.P([0, -110])[1];
  return (
    <Plate>
      <Caption text={l('Vue du tube (de dos)', 'Tube view (from behind)')} />
      <Surface x={96} y={28} w={128} h={180} />
      <Body shapes={[...fig.shapes, ...fig.arms]} />
      <Field x={122} y={top} w={76} h={bot - top} />
      <Cross at={fig.lm.t7} />
      <Callout from={[250, top + 4]} to={[199, top]} text="+5 cm" />
      <Centre text={l('T7 · plan sagittal médian', 'T7 · midsagittal plane')} />
    </Plate>
  );
}

/* ───────── Chest lateral ───────── */
const ARMS_UP = { shoulderR: [-21, -152], elbowR: [-30, -182], wristR: [-8, -198], handR: [2, -200], shoulderL: [21, -152], elbowL: [30, -182], wristL: [8, -198], handL: [-2, -200] } as const;

export function ChestLatFront() {
  const c = useCaps();
  const l = useL();
  const fig = frontFigure({ at: [200, 222], k: 0.96, j: ARMS_UP as never });
  const det = 232;
  const t7 = fig.P([-24, -133]);
  return (
    <Plate>
      <Caption text={c.front} />
      <Floor />
      <WallStand x={det} y={t7[1] + 4} len={112} />
      <Body shapes={[...fig.shapes, ...fig.arms]} />
      <XRay to={t7} deg={0} dist={135} end={[det, t7[1]]} spread={32} />
      <Tag at={[det - 32, 60]} text={l('Côté gauche', 'Left side')} tone="accent" />
      <Dim a={[t7[0] - 135, 30]} b={[det + 2, 30]} text="180 cm" />
      <Centre text={l('RD horizontal · T7 · plan frontal médian', 'Horizontal CR · T7 · midcoronal plane')} />
    </Plate>
  );
}

export function ChestLatTube() {
  const c = useCaps();
  const l = useL();
  const fig = sideFigure({
    at: [160, 296],
    k: 1.2,
    j: { shoulder: [1, -150], elbow: [6, -184], wrist: [-6, -202], hand: [-10, -206], shoulderF: [-1, -150], elbowF: [3, -184], wristF: [-8, -202], handF: [-12, -206], headDeg: -6 }
  });
  const top = fig.P([0, -171])[1];
  const bot = fig.P([0, -108])[1];
  const t7 = fig.P([0, -133]);
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={100} y={28} w={120} h={180} />
      <Figure far={fig.far} near={fig.near} />
      <Body shapes={fig.arm} />
      <Field x={130} y={top} w={60} h={bot - top} />
      <Cross at={t7} />
      <Callout from={[246, t7[1] - 30]} to={add(t7, [8, -5])} text={l('Plan frontal', 'Midcoronal')} />
      <Centre text={l('T7 · 8–10 cm sous la fourchette sternale', 'T7 · 8–10 cm below the jugular notch')} />
    </Plate>
  );
}

/* ───────── Chest AP bedside ───────── */
export function ChestBedSide() {
  const c = useCaps();
  const l = useL();
  const k = 0.95;
  const tableY = 150;
  const fig = supine(292, tableY - 7, k);
  const chest = fig.P([16, -133]);
  return (
    <Plate>
      <Caption text={c.side} />
      <Floor />
      <Table x1={30} x2={300} y={tableY} />
      <Detector c={[fig.P([0, -133])[0], tableY - 4]} len={52} />
      <Figure far={fig.far} near={fig.near} />
      <Body shapes={fig.arm} />
      <XRay to={chest} deg={85} dist={100} end={[chest[0] + 3.5, tableY - 7]} spread={26} />
      <Angle at={chest} a1={-90} a2={-95} r={44} label="3–5°" />
      <Centre text={l('T7 · 8–10 cm sous la fourchette sternale', 'T7 · 8–10 cm below the jugular notch')} />
    </Plate>
  );
}

/* ───────── Abdomen ───────── */
export function AbdoSupineSide() {
  const c = useCaps();
  const l = useL();
  const k = 0.95;
  const tableY = 132;
  const fig = supine(292, tableY, k);
  const crest = fig.P([13, -104]);
  return (
    <Plate>
      <Caption text={c.side} />
      <Floor />
      <Table x1={30} x2={300} y={tableY} />
      <Detector c={[crest[0], tableY + 14]} len={50} label="Bucky" />
      <Figure far={fig.far} near={fig.near} />
      <Body shapes={fig.arm} />
      <XRay to={crest} deg={90} dist={86} end={[crest[0], tableY + 10]} spread={26} />
      <Centre text={l('RD vertical · crêtes iliaques (L4)', 'Vertical CR · iliac crests (L4)')} />
    </Plate>
  );
}

function AbdoFront({ high }: { high?: boolean }) {
  const l = useL();
  const fig = frontFigure({ at: [160, 292], k: 1.15 });
  const crestY = fig.P([0, -104])[1];
  const cross: Pt = high ? [160, fig.P([0, -109])[1]] : [160, crestY];
  const top = fig.P([0, high ? -135 : -131])[1];
  const bot = fig.P([0, -83])[1];
  return (
    <Plate>
      <Caption text={useCaps().tube} />
      <Surface x={100} y={28} w={120} h={182} />
      <Body shapes={[...fig.shapes, ...fig.arms]} />
      <RefLine a={[118, crestY]} b={[204, crestY]} />
      <Field x={128} y={top} w={64} h={bot - top} />
      <Cross at={cross} />
      <Callout from={[252, crestY + 12]} to={[204, crestY]} text={l('Crêtes', 'Crests')} />
      <Callout from={[252, top - 2]} to={[192, top + 2]} text={l('Coupoles', 'Diaphragm')} />
      <Callout from={[252, bot + 4]} to={[180, bot - 3]} text="Symphyse" />
      <Centre text={high ? l('5 cm au-dessus des crêtes iliaques', '5 cm above the iliac crests') : l('Ligne médiane · crêtes iliaques', 'Midline · iliac crests')} />
    </Plate>
  );
}
export const AbdoSupineTube = () => <AbdoFront />;
export const AbdoErectTube = () => <AbdoFront high />;

export function AbdoErectSide() {
  const c = useCaps();
  const l = useL();
  const fig = sideFigure({ at: [226, 222], k: 0.98, flip: true });
  const det = 252;
  const target = fig.P([13, -110]);
  return (
    <Plate>
      <Caption text={c.side} />
      <Floor />
      <WallStand x={det} y={target[1]} len={100} />
      <Figure far={fig.far} near={fig.near} />
      <Body shapes={fig.arm} />
      <XRay to={target} deg={0} dist={110} end={[det, target[1]]} spread={30} />
      <Tag at={[110, 46]} text={l('Debout ≥ 5 min', 'Upright ≥ 5 min')} tone="accent" />
      <Centre text={l('RD horizontal · 5 cm au-dessus des crêtes', 'Horizontal CR · 5 cm above the crests')} />
    </Plate>
  );
}

/* ───────── Lumbar spine ───────── */
const KNEES_UP = { knee: [34, -70], ankle: [-8, -42], heel: [-14, -44], toe: [-13, -26], kneeF: [31, -70], ankleF: [-10, -42], heelF: [-16, -44], toeF: [-15, -26] } as const;

export function LSpineAPSide() {
  const c = useCaps();
  const l = useL();
  const k = 0.95;
  const tableY = 132;
  const fig = supine(300, tableY, k, KNEES_UP as never);
  const crest = fig.P([13, -104]);
  return (
    <Plate>
      <Caption text={c.side} />
      <Floor />
      <Table x1={30} x2={304} y={tableY} />
      <Detector c={[crest[0] - 6, tableY + 14]} len={50} label="Bucky" />
      <Figure far={fig.far} near={fig.near} />
      <Body shapes={fig.arm} />
      <XRay to={crest} deg={90} dist={86} end={[crest[0], tableY + 10]} spread={24} />
      <Tag at={[262, 62]} text={l('Genoux fléchis', 'Knees flexed')} tone="accent" />
      <Centre text={l('Crêtes iliaques (L4–L5) · détecteur 35 × 43', 'Iliac crests (L4–L5) · 35 × 43 detector')} />
    </Plate>
  );
}

export function LSpineAPTube() {
  const l = useL();
  const fig = frontFigure({ at: [160, 292], k: 1.15, j: { handR: [-14, -140], wristR: [-22, -132], elbowR: [-30, -124], handL: [14, -140], wristL: [22, -132], elbowL: [30, -124] } });
  const crestY = fig.P([0, -104])[1];
  const top = fig.P([0, -128])[1];
  const bot = fig.P([0, -84])[1];
  return (
    <Plate>
      <Caption text={useCaps().tube} />
      <Surface x={100} y={28} w={120} h={182} />
      <Body shapes={[...fig.shapes, ...fig.arms]} />
      <RefLine a={[118, crestY]} b={[204, crestY]} />
      <Field x={141} y={top} w={38} h={bot - top} />
      <Cross at={[160, crestY]} />
      <Callout from={[252, top + 2]} to={[179, top + 4]} text="T12" />
      <Callout from={[252, crestY + 14]} to={[204, crestY]} text={l('Crêtes', 'Crests')} />
      <Callout from={[252, bot + 4]} to={[179, bot - 3]} text="Sacrum" />
      <Centre text={l('Ligne médiane · crêtes iliaques', 'Midline · iliac crests')} />
    </Plate>
  );
}

export function LSpineLatTube() {
  const l = useL();
  // lateral recumbent seen from the tube: side figure lying horizontally, hips and knees flexed
  const k = 1.0;
  const fig = sideFigure({
    at: [262, 160],
    deg: -90,
    k,
    j: {
      knee: [44, -78],
      ankle: [20, -40],
      toe: [34, -38],
      heel: [16, -42],
      kneeF: [46, -74],
      ankleF: [22, -36],
      toeF: [36, -34],
      heelF: [18, -38],
      shoulder: [1, -150],
      elbow: [22, -136],
      wrist: [40, -150],
      hand: [46, -158],
      shoulderF: [-1, -150],
      elbowF: [20, -132],
      wristF: [38, -146],
      handF: [44, -154]
    }
  });
  const crest = fig.P([-2, -104]);
  return (
    <Plate>
      <Caption text={useCaps().tube} />
      <Surface x={24} y={56} w={272} h={150} />
      <Figure far={fig.far} near={fig.near} />
      <Body shapes={fig.arm} />
      <Field x={crest[0] - 46} y={crest[1] - 26} w={64} h={42} />
      <Cross at={crest} />
      <Tag at={[84, 40]} text={l('Cale sous la taille', 'Pad under the waist')} tone="accent" />
      <Centre text={l('L4 (crête iliaque) · plan frontal médian', 'L4 (iliac crest) · midcoronal plane')} />
    </Plate>
  );
}
