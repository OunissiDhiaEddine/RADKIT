import { Angle, Body, Callout, Caption, Centre, Cross, Field, Floor, Plate, Surface, Tag, TiltBadge, WallStand, XRay, add, seg, ell, type Pt } from '../kit';
import { armStraight, frontFigure, handLat, handPA, sideFigure } from '../anatomy';
import { Figure, SectionView, SeatedArmScene, useCaps, useL } from './common';

/* ───────── Hand ───────── */
export function HandPATop() {
  const c = useCaps();
  const l = useL();
  const h = handPA({ at: [160, 108], k: 1.08 });
  const fa = armStraight({ at: h.P([2, 56]), k: 1.08, forearm: 120, upper: 0 });
  const top = h.P([0, -58])[1];
  const bot = h.P([0, 72])[1];
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={76} y={26} w={168} h={184} />
      <Body shapes={[...fa.shapes, ...h.shapes]} />
      <Field x={100} y={top} w={120} h={bot - top} />
      <Cross at={h.P([0, 0])} />
      <Centre text={l('Tête du 3e métacarpien', '3rd metacarpal head')} />
    </Plate>
  );
}
export const HandSeated = () => <SeatedArmScene />;

export function HandObliqueTop() {
  const c = useCaps();
  const l = useL();
  const h = handPA({ at: [160, 108], k: 1.08, narrow: 0.74, spread: 0.6 });
  const fa = armStraight({ at: h.P([2, 56]), k: 1.08, forearm: 120, upper: 0 });
  const top = h.P([0, -58])[1];
  const bot = h.P([0, 72])[1];
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={76} y={26} w={168} h={184} />
      <Body shapes={[...fa.shapes, ...h.shapes]} />
      <Field x={108} y={top} w={104} h={bot - top} />
      <Cross at={h.P([0, 0])} />
      <Centre text={l('Tête du 3e métacarpien', '3rd metacarpal head')} />
    </Plate>
  );
}
export function HandObliqueSection() {
  const l = useL();
  return <SectionView title={l('Vue depuis les doigts', 'Viewed from the fingertips')} rx={42} ry={11} deg={45} label="45°" pivot="right" ends={[l('Bord ulnaire', 'Ulnar side'), l('Pouce', 'Thumb')]} />;
}

/* ───────── Wrist ───────── */
function WristTop({ dev = 0, centre, tilt }: { dev?: number; centre: 'mid' | 'scaphoid'; tilt?: string }) {
  const c = useCaps();
  const l = useL();
  const k = 1.05;
  const wrist: Pt = [160, 150];
  const h = handPA({ at: add(wrist, [-2 * k, -56 * k]), k });
  // rotate the hand around the wrist for ulnar deviation
  const R = (p: Pt): Pt => {
    const a = (dev * Math.PI) / 180;
    const x = p[0] - wrist[0];
    const y = p[1] - wrist[1];
    return [wrist[0] + x * Math.cos(a) - y * Math.sin(a), wrist[1] + x * Math.sin(a) + y * Math.cos(a)];
  };
  const hand = dev ? handPA({ at: R(add(wrist, [-2 * k, -56 * k])), k, deg: dev }) : h;
  const fa = armStraight({ at: wrist, k, forearm: 110, upper: 0 });
  const point = centre === 'mid' ? hand.P([2, 47]) : hand.P([-12, 47]);
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={76} y={26} w={168} h={184} />
      <Body shapes={[...fa.shapes, ...hand.shapes]} />
      <Field x={centre === 'mid' ? 108 : 112} y={point[1] - 48} w={centre === 'mid' ? 104 : 86} h={centre === 'mid' ? 100 : 80} />
      <Cross at={point} />
      {tilt && <TiltBadge at={[258, 150]} deg={90} text={tilt} />}
      <Centre text={centre === 'mid' ? l('Milieu du carpe (entre les styloïdes)', 'Mid-carpus (between the styloids)') : l('Scaphoïde (tabatière anatomique)', 'Scaphoid (anatomical snuffbox)')} />
    </Plate>
  );
}
export const WristPATop = () => <WristTop centre="mid" />;
export const WristSeated = () => <SeatedArmScene targetX={222} />;
export function ScaphoidTop() {
  const l = useL();
  return <WristTop centre="scaphoid" dev={20} tilt={l('10–15° → coude', '10–15° → elbow')} />;
}
export function ScaphoidSeated() {
  const l = useL();
  return <SeatedArmScene targetX={220} tilt={15} tiltLabel="10–15°" note={<Tag at={[100, 40]} text={l('Vers le coude', 'Towards the elbow')} tone="cr" />} />;
}

export function WristLatTop() {
  const c = useCaps();
  const l = useL();
  const k = 1.05;
  const wrist: Pt = [160, 150];
  const h = handLat({ at: add(wrist, [0, -56 * k]), k });
  const fa = armStraight({ at: wrist, k, forearm: 110, upper: 0 });
  const point = add(wrist, [0, -8]);
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={76} y={26} w={168} h={184} />
      <Body shapes={[...fa.shapes.map((s) => (s.s === 'seg' ? { ...s, w: 24 * k } : s)), ...h.back]} />
      <Body shapes={h.thumb} />
      <Field x={124} y={point[1] - 50} w={72} h={102} />
      <Cross at={point} />
      <Tag at={[214, 70]} text={l('Pouce en haut', 'Thumb up')} tone="accent" />
      <Centre text={l('Carpe, au niveau de la styloïde radiale', 'Carpus, at the radial styloid')} />
    </Plate>
  );
}
export function WristLatSection() {
  const l = useL();
  return <SectionView title={l('Vue depuis les doigts', 'Viewed from the fingertips')} rx={40} ry={12} deg={90} label="90°" ends={[l('Bord ulnaire', 'Ulnar side'), l('Pouce', 'Thumb')]} />;
}

/* ───────── Forearm & elbow ───────── */
function ArmExtendedTop({ focus }: { focus: 'forearm' | 'elbow' }) {
  const c = useCaps();
  const l = useL();
  const k = 0.95;
  const wrist: Pt = [226, 118];
  const fa = armStraight({ at: wrist, deg: 90, k, forearm: 140, upper: 110 });
  const hand = handPA({ at: add(wrist, [56 * k, 2 * k]), deg: 90, k, flip: true });
  const elbow = fa.elbow;
  const mid = fa.mid;
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={14} y={56} w={292} h={124} />
      <Body shapes={[...fa.shapes, ...hand.shapes]} />
      {focus === 'forearm' ? <Field x={elbow[0] - 22} y={86} w={wrist[0] - elbow[0] + 44} h={64} /> : <Field x={elbow[0] - 44} y={84} w={88} h={68} />}
      <Cross at={focus === 'forearm' ? mid : add(elbow, [6, 0])} />
      <Tag at={[wrist[0] + 6, 70]} text={l('Paume vers le haut', 'Palm up')} tone="accent" />
      <Centre text={focus === 'forearm' ? l('Milieu de l’avant-bras · coude et poignet inclus', 'Mid-forearm · elbow and wrist included') : l('Interligne du coude (2 cm sous les épicondyles)', 'Elbow joint (2 cm below the epicondyles)')} />
    </Plate>
  );
}
export const ForearmAPTop = () => <ArmExtendedTop focus="forearm" />;
export const ElbowAPTop = () => <ArmExtendedTop focus="elbow" />;
export const ArmSeated = () => <SeatedArmScene elbowFlexed={false} targetX={228} />;

function ArmFlexedTop({ focus }: { focus: 'forearm' | 'elbow' }) {
  const c = useCaps();
  const l = useL();
  const k = 0.72;
  const elbow: Pt = [130, 192];
  const wrist: Pt = [130, 192 - 92];
  const shapes = [seg(elbow, [10, 172], 34 * k), seg(elbow, wrist, 26 * k), ell(elbow, 18 * k, 20 * k)];
  const h = handLat({ at: add(wrist, [0, -56 * k]), k });
  const mid: Pt = [130, (elbow[1] + wrist[1]) / 2];
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={14} y={22} w={292} h={190} />
      <Body shapes={[...shapes, ...h.back]} />
      <Body shapes={h.thumb} />
      {focus === 'forearm' ? <Field x={104} y={wrist[1] - 12} w={52} h={elbow[1] - wrist[1] + 30} /> : <Field x={84} y={elbow[1] - 46} w={92} h={64} />}
      <Cross at={focus === 'forearm' ? mid : elbow} />
      <Tag at={[214, 60]} text={l('Coude à 90° · pouce en haut', 'Elbow at 90° · thumb up')} tone="accent" />
      <Centre text={focus === 'forearm' ? l('Milieu de l’avant-bras', 'Mid-forearm') : l('Interligne du coude (épicondyle latéral)', 'Elbow joint (lateral epicondyle)')} />
    </Plate>
  );
}
export const ForearmLatTop = () => <ArmFlexedTop focus="forearm" />;
export const ElbowLatTop = () => <ArmFlexedTop focus="elbow" />;

/* ───────── Shoulder ───────── */
export function ShoulderAPTop() {
  const c = useCaps();
  const l = useL();
  const fig = frontFigure({ at: [196, 404], k: 1.9 });
  const P = fig.P;
  const pt = P([-18, -147]);
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={40} y={60} w={160} h={150} />
      <Body shapes={[...fig.shapes, ...fig.arms]} />
      <path d={`M${P([-2, -160]).join(',')} Q${P([-12, -163]).join(',')} ${P([-23, -158]).join(',')}`} className="fig-detail" />
      <Field x={pt[0] - 64} y={pt[1] - 52} w={128} h={110} />
      <Cross at={pt} />
      <Callout from={[262, 70]} to={P([-17, -152])} text={l('Coracoïde', 'Coracoid')} anchor="middle" />
      <Centre text={l('2 cm sous la coracoïde', '2 cm below the coracoid')} />
    </Plate>
  );
}
export function ShoulderGrashey() {
  const l = useL();
  return (
    <SectionView title={l('Variante Grashey · vue du dessus', 'Grashey variant · top view')} rx={56} ry={24} deg={40} label="35–45°" pivot="left" ends={[l('Épaule examinée', 'Affected side'), '']}>
      <Tag at={[70, 60]} text={l('Dos au détecteur', 'Back to the detector')} tone="accent" />
      <circle cx={160} cy={186 - 5 - Math.sqrt((56 * Math.sin(0.698)) ** 2 + (24 * Math.cos(0.698)) ** 2)} r={12} className="fig-xsec" />
    </SectionView>
  );
}

export function ShoulderYSection() {
  const l = useL();
  const theta = -52;
  const t = (theta * Math.PI) / 180;
  const hy = Math.sqrt((56 * Math.sin(t)) ** 2 + (24 * Math.cos(t)) ** 2);
  const cy = 186 - 5 - hy;
  const front: Pt = [-Math.sin(t), Math.cos(t)];
  const nose = add([160, cy], front, 16);
  return (
    <SectionView title={l('Vue du dessus', 'Top view')} rx={56} ry={24} deg={52} label="45–60°" pivot="right" ends={[l('Épaule examinée', 'Affected side'), '']}>
      <circle cx={160} cy={cy} r={12} className="fig-xsec" />
      <circle cx={nose[0]} cy={nose[1]} r={3.5} className="fig-xsec" />
      <Tag at={[64, 120]} text={l('Face au détecteur', 'Facing the detector')} tone="accent" />
    </SectionView>
  );
}

/** Expected image of a scapular Y view. */
export function ShoulderYImage() {
  const l = useL();
  const c: Pt = [160, 112];
  return (
    <Plate>
      <Caption text={l('Image attendue', 'Expected image')} />
      <path d={`M${c[0] - 6},${c[1] + 4} L${c[0] - 18},214 L${c[0] + 6},214 L${c[0] + 8},${c[1] + 6} Z`} className="fig-xsec" />
      <path d={`M${c[0] - 8},${c[1] - 2} Q${c[0] - 40},${c[1] - 46} ${c[0] - 70},${c[1] - 62} L${c[0] - 58},${c[1] - 74} Q${c[0] - 22},${c[1] - 52} ${c[0] + 2},${c[1] - 10} Z`} className="fig-xsec" />
      <path d={`M${c[0] + 4},${c[1] - 4} Q${c[0] + 34},${c[1] - 30} ${c[0] + 56},${c[1] - 40} L${c[0] + 62},${c[1] - 28} Q${c[0] + 34},${c[1] - 18} ${c[0] + 8},${c[1] + 6} Z`} className="fig-xsec" />
      <circle cx={c[0]} cy={c[1]} r={30} className="fig-halo" />
      <circle cx={c[0]} cy={c[1]} r={24} fill="none" className="fig-baseline" />
      <Callout from={[38, 40]} to={[c[0] - 62, c[1] - 66]} text="Acromion" />
      <Callout from={[262, 50]} to={[c[0] + 58, c[1] - 34]} text={l('Coracoïde', 'Coracoid')} anchor="middle" />
      <Callout from={[244, 186]} to={[c[0] + 4, 200]} text={l('Corps', 'Body')} />
      <Callout from={[244, 120]} to={[c[0] + 24, c[1]]} text={l('Tête humérale', 'Humeral head')} />
      <Centre text={l('Tête centrée sur le Y = pas de luxation', 'Head centred on the Y = no dislocation')} />
    </Plate>
  );
}

/* ───────── Clavicle ───────── */
export function ClavicleTop() {
  const c = useCaps();
  const l = useL();
  const fig = frontFigure({ at: [180, 404], k: 1.9 });
  const P = fig.P;
  const a = P([-2, -160]);
  const b = P([-23, -158]);
  const mid = P([-12, -161]);
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={30} y={60} w={200} h={150} />
      <Body shapes={[...fig.shapes, ...fig.arms]} />
      <path d={`M${a.join(',')} Q${P([-12, -164]).join(',')} ${b.join(',')}`} className="fig-detail" style={{ strokeWidth: 3, opacity: 0.6 }} />
      <Field x={b[0] - 20} y={mid[1] - 34} w={a[0] - b[0] + 40} h={62} />
      <Cross at={mid} />
      <Centre text={l('Milieu de la clavicule', 'Mid-clavicle')} />
    </Plate>
  );
}
export function ClavicleSide() {
  const c = useCaps();
  const l = useL();
  const fig = sideFigure({ at: [228, 222], k: 0.98, flip: true });
  const det = 254;
  const target = fig.P([12, -156]);
  return (
    <Plate>
      <Caption text={c.side} />
      <Floor />
      <WallStand x={det} y={target[1] + 6} len={70} />
      <Figure far={fig.far} near={fig.near} />
      <Body shapes={fig.arm} />
      <XRay to={target} deg={-22} dist={150} end={[det, target[1] - 10.5]} spread={18} />
      <Angle at={target} a1={180} a2={158} r={60} label="15–30°" />
      <Centre text={l('Incidence ascendante : rayon céphalique 15–30°', 'Axial view: 15–30° cephalic beam')} />
    </Plate>
  );
}
