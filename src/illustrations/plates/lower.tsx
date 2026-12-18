import { Angle, Body, Callout, Caption, Centre, Cross, Detector, Field, Floor, Plate, RefLine, Surface, Table, Tag, TiltBadge, WallStand, XRay, add, chain, ell, poly, seg, type Pt } from '../kit';
import { footDP, footLat, frontFigure, sideFigure } from '../anatomy';
import { ArcBetween, Figure, SectionView, useCaps, useL } from './common';

/* ───────── Foot ───────── */
export function FootDPTop() {
  const c = useCaps();
  const l = useL();
  const f = footDP({ at: [150, 112], k: 1.25 });
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={70} y={22} w={160} h={190} />
      <Body shapes={f.shapes} />
      <Field x={104} y={f.P([0, -74])[1]} w={92} h={f.P([0, 78])[1] - f.P([0, -74])[1]} />
      <Cross at={f.P([0, 0])} />
      <TiltBadge at={[262, 120]} deg={90} text={l('10° → talon', '10° → heel')} />
      <Centre text={l('Base du 3e métatarsien', 'Base of the 3rd metatarsal')} />
    </Plate>
  );
}

/** Supine, knee flexed, sole flat on the detector (side view). */
export function FootFlatScene({ tilt = 10 }: { tilt?: number }) {
  const c = useCaps();
  const l = useL();
  const tableY = 170;
  const hip: Pt = [20, 150];
  const knee: Pt = [118, 74];
  const ankle: Pt = [184, 152];
  const legs = [...chain([hip, knee, ankle], [22, 16]), seg([180, 160], [240, 161], 10)];
  const far = [...chain([add(hip, [-4, 0]), add(knee, [-4, 0]), add(ankle, [-4, 0])], [22, 16]), seg([176, 160], [236, 161], 10)];
  const target: Pt = [214, 154];
  const d = 90 + tilt;
  return (
    <Plate>
      <Caption text={c.side} />
      <Floor />
      <Table x1={0} x2={300} y={tableY} />
      <Detector c={[210, tableY - 3.5]} len={84} />
      <Figure far={far} near={legs} />
      <XRay to={target} deg={d} dist={118} end={[target[0] - 2, tableY - 7]} spread={22} />
      <Angle at={target} a1={-90} a2={-90 + tilt} r={52} label={`${tilt}°`} />
      <Tag at={[64, 46]} text={l('Vers le talon', 'Towards the heel')} tone="cr" />
      <Centre text={l('RD incliné de 10° vers le talon', 'CR angled 10° towards the heel')} />
    </Plate>
  );
}

export function FootObliqueTop() {
  const c = useCaps();
  const l = useL();
  const f = footDP({ at: [150, 112], k: 1.25, narrow: 0.78 });
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={70} y={22} w={160} h={190} />
      <Body shapes={f.shapes} />
      <Field x={110} y={f.P([0, -74])[1]} w={80} h={f.P([0, 78])[1] - f.P([0, -74])[1]} />
      <Cross at={f.P([0, 0])} />
      <Centre text={l('Base du 3e métatarsien · RD vertical', 'Base of the 3rd metatarsal · vertical CR')} />
    </Plate>
  );
}
export function FootObliqueSection() {
  const l = useL();
  return <SectionView title={l('Vue depuis les orteils', 'Viewed from the toes')} rx={44} ry={12} deg={38} label="30–45°" pivot="left" ends={[l('Bord médial', 'Medial border'), l('Bord latéral', 'Lateral border')]} />;
}

export function FootLatTop() {
  const c = useCaps();
  const l = useL();
  const f = footLat({ at: [130, 168], k: 1.35 });
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={40} y={22} w={246} h={190} />
      <Body shapes={f.shapes} />
      <Field x={70} y={100} w={192} h={86} />
      <Cross at={f.lm.cuneiform} />
      <Tag at={[232, 70]} text={l('Plante ⟂ détecteur', 'Sole ⟂ detector')} tone="accent" />
      <Centre text={l('Cunéiforme médial (base du 3e métatarsien)', 'Medial cuneiform (base of 3rd metatarsal)')} />
    </Plate>
  );
}

export function CalcaneusScene() {
  const c = useCaps();
  const l = useL();
  const tableY = 172;
  const leg = [seg([0, 152], [196, 152], 20)];
  const foot = [
    poly([
      [176, 168],
      [206, 168],
      [216, 150],
      [228, 84],
      [226, 68],
      [212, 66],
      [204, 92],
      [194, 128],
      [186, 140]
    ])
  ];
  const target: Pt = [222, 112];
  return (
    <Plate>
      <Caption text={c.side} />
      <Floor />
      <Table x1={0} x2={300} y={tableY} />
      <Detector c={[196, tableY - 3.5]} len={70} />
      <Body shapes={[...leg, ...foot]} />
      <path d="M220,70 Q170,30 110,92" className="fig-detail" style={{ strokeWidth: 2 }} />
      <XRay to={target} deg={130} dist={98} end={[196, tableY - 7]} spread={16} />
      <Angle at={target} a1={-90} a2={-50} r={40} label="40°" />
      <Tag at={[110, 52]} text={l('Bande : flexion dorsale', 'Strap: dorsiflexion')} tone="accent" />
      <Centre text={l('RD céphalique 40° · entrée à la base du 3e métatarsien', '40° cephalic CR · enters at the 3rd metatarsal base')} />
    </Plate>
  );
}

/* ───────── Ankle ───────── */
export function AnkleAPTop() {
  const c = useCaps();
  const l = useL();
  const shapes = [seg([160, 10], [160, 132], 40), ell([142, 146], 10, 11), ell([180, 152], 9, 11), poly([[140, 152], [182, 156], [184, 196], [170, 214], [150, 212], [138, 190]])];
  const mid: Pt = [161, 149];
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={86} y={10} w={148} h={204} />
      <Body shapes={shapes} />
      <RefLine a={[132, 146]} b={[190, 152]} text={l('bimalléolaire', 'intermalleolar')} ext={6} />
      <Field x={112} y={66} w={98} h={140} />
      <Cross at={mid} />
      <Centre text={l('Entre les deux malléoles', 'Midway between the malleoli')} />
    </Plate>
  );
}

export function AnkleMortiseView() {
  const l = useL();
  const detY = 186;
  const c: Pt = [160, 136];
  const rotDeg = -18;
  const toe = add(c, [Math.sin((-rotDeg * Math.PI) / 180) * -1 * 66, -Math.cos((rotDeg * Math.PI) / 180) * 66]);
  return (
    <Plate>
      <Caption text={l('Vue depuis les pieds', 'Viewed from the feet')} />
      <Detector c={[160, detY]} len={220} label={l('Détecteur', 'Detector')} />
      <ellipse cx={c[0]} cy={c[1]} rx={36} ry={26} className="fig-xsec" transform={`rotate(${rotDeg / 3} ${c[0]} ${c[1]})`} />
      <Body shapes={[seg(c, toe, 16)]} />
      <circle cx={c[0] - 34} cy={c[1] + 4} r={7} className="fig-xsec" />
      <circle cx={c[0] + 34} cy={c[1] + 4} r={7} className="fig-xsec" />
      <RefLine a={[c[0] - 44, c[1] + 4]} b={[c[0] + 44, c[1] + 4]} text={l('parallèle', 'parallel')} />
      <line x1={c[0]} y1={c[1]} x2={c[0]} y2={c[1] - 82} className="fig-ref" />
      <ArcBetween c={c} r={52} a1={-90} a2={-90 + rotDeg} label="15–20°" />
      <Tag at={[c[0] - 70, 52]} text={l('Rotation interne', 'Internal rotation')} tone="accent" />
      <Centre text={l('Ligne bimalléolaire parallèle au détecteur', 'Intermalleolar line parallel to the detector')} />
    </Plate>
  );
}

export function AnkleLatTop() {
  const c = useCaps();
  const l = useL();
  const f = footLat({ at: [130, 168], k: 1.35 });
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={40} y={10} w={246} h={202} />
      <Body shapes={f.shapes} />
      <Field x={60} y={30} w={150} h={156} />
      <Cross at={f.lm.medMalleolus} />
      <Tag at={[240, 60]} text={l('Cheville à 90°', 'Ankle at 90°')} tone="accent" />
      <Centre text={l('Malléole médiale', 'Medial malleolus')} />
    </Plate>
  );
}

/* ───────── Knee ───────── */
export function KneeAPTop() {
  const c = useCaps();
  const l = useL();
  const shapes = [seg([160, 0], [160, 118], 52), seg([160, 122], [160, 240], 38), ell([160, 120], 32, 16)];
  const patella = [ell([160, 102], 12, 15)];
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={92} y={22} w={136} h={190} />
      <Body shapes={shapes} />
      <Body shapes={patella} tone="roi" />
      <Field x={110} y={52} w={100} h={140} />
      <Cross at={[160, 126]} />
      <Callout from={[244, 80]} to={[170, 96]} text={l('Rotule', 'Patella')} anchor="middle" />
      <Tag at={[64, 40]} text={l('RI 3–5°', 'IR 3–5°')} tone="accent" />
      <Centre text={l('1–1,5 cm sous la pointe de la rotule', '1–1.5 cm below the patellar apex')} />
    </Plate>
  );
}

export function KneeLatTop() {
  const c = useCaps();
  const l = useL();
  const knee: Pt = [150, 120];
  const ankleDir: Pt = [Math.cos((25 * Math.PI) / 180), Math.sin((25 * Math.PI) / 180)];
  const shapes = [seg([0, 116], knee, 50), seg(knee, add(knee, ankleDir, 200), 38), ell(knee, 24, 26)];
  const patella = [ell([150, 92], 8, 14, 10)];
  const cross = add(knee, [14, 4]);
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={20} y={22} w={280} h={190} />
      <Body shapes={shapes} />
      <Body shapes={patella} tone="roi" />
      <Field x={88} y={60} w={130} h={110} />
      <Cross at={cross} />
      <TiltBadge at={[262, 66]} deg={180} text={l('5–7° céphalique', '5–7° cephalic')} />
      <Tag at={[70, 186]} text={l('Flexion 20–30°', 'Flexion 20–30°')} tone="accent" />
      <Centre text={l('2,5 cm sous l’épicondyle médial', '2.5 cm distal to the medial epicondyle')} />
    </Plate>
  );
}

export function SkylineScene() {
  const c = useCaps();
  const l = useL();
  const tableY = 150;
  const knee: Pt = [180, 136];
  const shinDir: Pt = [Math.cos((45 * Math.PI) / 180), Math.sin((45 * Math.PI) / 180)];
  const ankle = add(knee, shinDir, 92);
  const leg = [seg([20, 136], knee, 22), seg(knee, ankle, 16), seg(ankle, add(ankle, [16, -4]), 9)];
  const patella: Pt = [182, 124];
  const bd = 30;
  const det = add(patella, [Math.cos((bd * Math.PI) / 180), Math.sin((bd * Math.PI) / 180)], 74);
  return (
    <Plate>
      <Caption text={c.side} />
      <Floor />
      <Table x1={0} x2={186} y={tableY} legs={false} />
      <rect x={60} y={158} width={28} height={64} className="fig-eq-dark" rx={2} />
      <path d={`M186,150 L250,214 L262,214 L198,150 Z`} className="fig-eq" opacity={0.5} />
      <Body shapes={leg} />
      <Body shapes={[ell(patella, 6, 8, 40)]} tone="roi" />
      <XRay to={patella} deg={bd} dist={140} end={det} spread={16} />
      <Detector c={det} len={64} deg={bd + 90} />
      <Angle at={patella} a1={180} a2={180 + bd} r={66} label="30°" />
      <Tag at={[268, 96]} text={l('Genoux ≈ 45°', 'Knees ≈ 45°')} tone="accent" />
      <Centre text={l('RD vers les pieds, tangent à l’interligne', 'CR towards the feet, tangential to the joint')} />
    </Plate>
  );
}

export function SchussScene() {
  const c = useCaps();
  const l = useL();
  const det = 236;
  const fig = sideFigure({
    at: [206, 222],
    k: 0.98,
    j: { hip: [-8, -94], knee: [26, -52], ankle: [4, -8], toe: [20, -3], heel: [-2, -3], kneeF: [23, -52], ankleF: [1, -8], toeF: [17, -3], heelF: [-5, -3], lean: 14, shoulder: [10, -148], elbow: [34, -132], wrist: [56, -126], hand: [62, -124], shoulderF: [8, -148], elbowF: [32, -132], wristF: [54, -126], handF: [60, -124] }
  });
  const knee = fig.P([12, -52]);
  return (
    <Plate>
      <Caption text={c.side} />
      <Floor />
      <WallStand x={det} y={knee[1]} len={90} />
      <Figure far={fig.far} near={fig.near} />
      <Body shapes={fig.arm} />
      <XRay to={knee} deg={10} dist={150} end={[det, knee[1] + 3]} spread={22} />
      <Angle at={knee} a1={180} a2={190} r={70} label="10°" />
      <Tag at={[110, 40]} text={l('Flexion 30° · en charge', '30° flexion · weight-bearing')} tone="accent" />
      <Centre text={l('Interlignes (pointe des rotules) · RD 10° caudal', 'Joint lines (patellar apex) · 10° caudal CR')} />
    </Plate>
  );
}

/* ───────── Pelvis & hip ───────── */
function PelvisBase({ frog = false }: { frog?: boolean }) {
  const j = frog
    ? { kneeR: [-44, -66], ankleR: [-6, -48], footR: [4, -52] }
    : { ankleR: [-12, -9], footR: [-6, -3], ankleL: [12, -9], footL: [6, -3] };
  return frontFigure({ at: [160, 330], k: 1.9, j: j as never });
}

export function PelvisAPTop() {
  const c = useCaps();
  const l = useL();
  const fig = PelvisBase({});
  const P = fig.P;
  const asisY = P([0, -97])[1];
  const sym = P([0, -86]);
  const cross: Pt = [160, (asisY + sym[1]) / 2];
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={40} y={22} w={240} h={190} />
      <Body shapes={[...fig.shapes, ...fig.arms]} />
      <RefLine a={P([-26, -97])} b={P([26, -97])} />
      <circle cx={P([-15, -97])[0]} cy={asisY} r={3} className="fig-leader-dot" />
      <circle cx={P([15, -97])[0]} cy={asisY} r={3} className="fig-leader-dot" />
      <Field x={70} y={P([0, -110])[1]} w={180} h={P([0, -70])[1] - P([0, -110])[1]} />
      <Cross at={cross} />
      <Callout from={[262, 96]} to={P([15, -97])} text={l('EIAS', 'ASIS')} anchor="middle" />
      <Callout from={[262, 190]} to={sym} text={l('Symphyse', 'Symphysis')} anchor="middle" />
      <Centre text={l('Mi-distance EIAS – symphyse (≈ 5 cm sous les EIAS)', 'Midway ASIS – symphysis (≈ 5 cm below the ASIS)')} />
    </Plate>
  );
}

export function FeetRotationView() {
  const l = useL();
  const y = 150;
  const foot = (x: number, deg: number) => (
    <g transform={`rotate(${deg} ${x} ${y})`}>
      <rect x={x - 9} y={y - 70} width={18} height={74} rx={9} className="fig-xsec" />
    </g>
  );
  return (
    <Plate>
      <Caption text={l('Vue depuis les pieds', 'Viewed from the feet')} />
      <circle cx={122} cy={y} r={20} className="fig-xsec" />
      <circle cx={198} cy={y} r={20} className="fig-xsec" />
      {foot(122, 18)}
      {foot(198, -18)}
      <line x1={122} y1={y} x2={122} y2={y - 86} className="fig-ref" />
      <line x1={198} y1={y} x2={198} y2={y - 86} className="fig-ref" />
      <ArcBetween c={[122, y]} r={58} a1={-90} a2={-72} label="15–20°" />
      <Detector c={[160, 186]} len={220} label={l('Table / détecteur', 'Table / detector')} />
      <Centre text={l('Gros orteils joints, talons écartés', 'Big toes together, heels apart')} />
    </Plate>
  );
}

export function HipAPTop() {
  const c = useCaps();
  const l = useL();
  const fig = frontFigure({ at: [196, 386], k: 2.3 });
  const P = fig.P;
  const asis = P([-15, -97]);
  const sym = P([0, -86]);
  const mid: Pt = [(asis[0] + sym[0]) / 2, (asis[1] + sym[1]) / 2];
  const dx = sym[0] - asis[0];
  const dy = sym[1] - asis[1];
  const len = Math.hypot(dx, dy);
  const n: Pt = [-dy / len, dx / len];
  const neck = add(mid, n[1] > 0 ? n : [-n[0], -n[1]], 28);
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={20} y={22} w={260} h={190} />
      <Body shapes={[...fig.shapes, ...fig.arms]} />
      <RefLine a={asis} b={sym} />
      <line x1={mid[0]} y1={mid[1]} x2={neck[0]} y2={neck[1]} className="fig-baseline" />
      <circle cx={asis[0]} cy={asis[1]} r={3} className="fig-leader-dot" />
      <circle cx={sym[0]} cy={sym[1]} r={3} className="fig-leader-dot" />
      <Field x={neck[0] - 60} y={neck[1] - 60} w={120} h={130} />
      <Cross at={neck} />
      <Callout from={[56, 60]} to={asis} text={l('EIAS', 'ASIS')} anchor="middle" />
      <Callout from={[276, 120]} to={sym} text={l('Symphyse', 'Symphysis')} anchor="middle" />
      <Centre text={l('Col fémoral : 2,5–5 cm sous le milieu EIAS – symphyse', 'Femoral neck: 2.5–5 cm below mid ASIS – symphysis')} />
    </Plate>
  );
}

export function LauensteinTop() {
  const c = useCaps();
  const l = useL();
  const fig = PelvisBase({ frog: true });
  const P = fig.P;
  const neck = P([-11, -92]);
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={20} y={22} w={280} h={190} />
      <Body shapes={[...fig.shapes, ...fig.arms]} />
      <Field x={neck[0] - 56} y={neck[1] - 56} w={112} h={112} />
      <Cross at={neck} />
      <ArcBetween c={P([-10, -96])} r={56} a1={90} a2={90 + 45} label="45°" />
      <Centre text={l('Col fémoral · cuisse en abduction 45°', 'Femoral neck · thigh abducted 45°')} />
    </Plate>
  );
}

export function LequesneSection() {
  const l = useL();
  return (
    <SectionView title={l('Vue du dessus', 'Top view')} rx={58} ry={26} deg={65} label="65°" pivot="left" ends={[l('Hanche examinée', 'Examined hip'), '']}>
      <rect x={196} y={170} width={56} height={11} rx={5.5} className="fig-xsec" />
      <Tag at={[110, 60]} text={l('Pied du côté examiné // détecteur', 'Examined-side foot // detector')} tone="accent" />
    </SectionView>
  );
}
