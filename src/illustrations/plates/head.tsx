import { Angle, Body, Callout, Caption, Centre, Cross, Detector, Field, Plate, RefLine, Surface, Tag, XRay, add, poly, seg, type Pt } from '../kit';
import { head } from '../anatomy';
import { ArcBetween, useCaps, useL } from './common';

const DET = 236;

/** Places a head so that its most extreme point on the detector side touches x = face. */
function headAgainst(deg: number, k: number, y: number, face: number, opts: { jaw?: number; flip?: boolean; neck?: boolean } = {}) {
  const probe = head({ at: [0, 0], deg, k, ...opts });
  const xs = opts.flip
    ? [probe.lm.vertex[0], probe.lm.occiput[0]]
    : [probe.lm.noseTip[0], probe.lm.chin[0], probe.lm.glabella[0]];
  const front = Math.max(...xs);
  return head({ at: [face - front - 1, y], deg, k, ...opts });
}

/** Line a→b extended until x = X. */
const toX = (a: Pt, b: Pt, X: number): Pt => [X, a[1] + ((b[1] - a[1]) * (X - a[0])) / (b[0] - a[0])];

/* ───────── Blondeau / Waters ───────── */
export function BlondeauSide() {
  const c = useCaps();
  const l = useL();
  const h = headAgainst(-38, 1.0, 112, DET - 3, { neck: false });
  const ac = h.lm.acanthion;
  const hit = toX(h.lm.eam, h.lm.canthus, DET - 3);
  return (
    <Plate>
      <Caption text={c.side} />
      <Detector c={[DET, 116]} len={196} deg={90} th={6} />
      <Body shapes={[...h.shapes, seg(h.lm.skullBase, [h.lm.skullBase[0] + 10, 250], 46)]} />
      {h.details}
      <RefLine a={h.lm.eam} b={hit} />
      <Tag at={add(h.lm.eam, [-10, 16])} text={l('LOM', 'OML')} tone="accent" />
      <ArcBetween c={hit} r={26} a1={90} a2={90 + 51} label="≈45°" />
      <XRay to={ac} deg={0} dist={176} end={[DET - 3, ac[1]]} spread={34} />
      <Centre text={l('Nez-menton-plaque · RD horizontal sortant à l’acanthion', 'Nose & chin on detector · horizontal CR exits at acanthion')} />
    </Plate>
  );
}

/* ───────── Skull PA ───────── */
export function SkullPASide() {
  const c = useCaps();
  const l = useL();
  const h = headAgainst(7, 1.0, 112, DET - 3, { neck: false });
  const na = h.lm.nasion;
  const back = add(na, [-Math.cos((15 * Math.PI) / 180) * 190, -Math.sin((15 * Math.PI) / 180) * 190]);
  return (
    <Plate>
      <Caption text={c.side} />
      <Detector c={[DET, 116]} len={196} deg={90} th={6} />
      <Body shapes={[...h.shapes, seg(h.lm.skullBase, [h.lm.skullBase[0] - 6, 250], 46)]} />
      {h.details}
      <RefLine a={add(h.lm.eam, [-30, 0])} b={toX(h.lm.eam, h.lm.canthus, DET - 3)} text={l('LOM ⟂', 'OML ⟂')} />
      <XRay to={na} deg={0} dist={176} end={[DET - 3, na[1]]} spread={42} />
      <line x1={back[0]} y1={back[1]} x2={na[0]} y2={na[1]} className="fig-ref" style={{ strokeWidth: 1.4, stroke: 'var(--fig-cr)' }} />
      <Angle at={na} a1={180} a2={195} r={82} label="Caldwell 15°" ref={false} />
      <Centre text={l('Front et nez au détecteur · RD sortant au nasion', 'Forehead and nose on detector · CR exits at nasion')} />
    </Plate>
  );
}

/* ───────── Skull lateral (tube view) ───────── */
export function SkullLatTop() {
  const c = useCaps();
  const l = useL();
  const h = head({ at: [158, 118], k: 1.12 });
  const cross = h.P([-16, -20]);
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={60} y={26} w={200} h={184} />
      <Body shapes={h.shapes} />
      {h.details}
      <RefLine a={add(h.lm.eam, [-20, 0])} b={add(h.lm.infraorbital, [26, 0])} text={l('LIOM', 'IOML')} />
      <line x1={cross[0]} y1={cross[1]} x2={h.lm.eam[0]} y2={h.lm.eam[1]} className="fig-ref" />
      <Field x={70} y={36} w={164} h={156} />
      <Cross at={cross} />
      <Callout from={[96, 200]} to={h.lm.eam} text={l('CAE', 'EAM')} anchor="middle" />
      <Centre text={l('5 cm au-dessus du conduit auditif externe', '5 cm above the external acoustic meatus')} />
    </Plate>
  );
}

/* ───────── Hirtz (submentovertex) ───────── */
export function HirtzSide() {
  const c = useCaps();
  const l = useL();
  const h = headAgainst(90, 0.82, 104, DET - 3, { flip: true, neck: false });
  const entry = h.P([14, 70]);
  const io = h.lm.infraorbital;
  const eam = h.lm.eam;
  return (
    <Plate>
      <Caption text={c.side} />
      <Detector c={[DET, 112]} len={196} deg={90} th={6} />
      <Body shapes={[...h.shapes, seg(h.lm.skullBase, [h.lm.skullBase[0] - 22, 250], 46)]} />
      {h.details}
      <RefLine a={add(io, [0, -18])} b={add(eam, [0, 16])} />
      <Tag at={[DET - 46, 34]} text={l('LIOM // détecteur', 'IOML // detector')} tone="accent" />
      <XRay to={entry} deg={0} dist={104} end={[DET - 3, entry[1]]} spread={28} />
      <Centre text={l('Vertex au détecteur · RD ⟂ LIOM, sous la mandibule', 'Vertex on detector · CR ⟂ IOML, below the mandible')} />
    </Plate>
  );
}

/* ───────── Cervical spine ───────── */
function cBust(deg: number, jaw = 0) {
  const h = headAgainst(deg, 0.86, 84, DET - 3 - 0, { flip: true, jaw, neck: true });
  return h;
}

export function CSpineAPSide() {
  const c = useCaps();
  const l = useL();
  const h = cBust(10);
  const thy = h.lm.thyroid;
  return (
    <Plate>
      <Caption text={c.side} />
      <Detector c={[DET, 120]} len={190} deg={90} th={6} />
      <Body shapes={[...h.shapes, poly([[h.lm.c4[0] - 50, 214], [DET - 3, 196], [DET - 3, 250], [h.lm.c4[0] - 64, 250]])]} />
      {h.details}
      <XRay to={thy} deg={-17.5} dist={120} end={[DET - 3, thy[1] - Math.tan((17.5 * Math.PI) / 180) * (DET - 3 - thy[0])]} spread={20} />
      <Angle at={thy} a1={180} a2={162.5} r={64} label="15–20°" />
      <Centre text={l('C4 (cartilage thyroïde) · RD céphalique 15–20°', 'C4 (thyroid cartilage) · 15–20° cephalic CR')} />
    </Plate>
  );
}

export function OdontoidSide() {
  const c = useCaps();
  const l = useL();
  const h = cBust(8, 24);
  const inc = h.lm.upperIncisor;
  const target = add(inc, [2, 6]);
  return (
    <Plate>
      <Caption text={c.side} />
      <Detector c={[DET, 120]} len={190} deg={90} th={6} />
      <Body shapes={[...h.shapes, poly([[h.lm.c4[0] - 50, 214], [DET - 3, 196], [DET - 3, 250], [h.lm.c4[0] - 64, 250]])]} />
      {h.details}
      <RefLine a={add(inc, [-16, 0])} b={[DET - 3, inc[1]]} />
      <Tag at={[96, 40]} text={l('Incisives – mastoïdes ⟂ détecteur', 'Incisors – mastoids ⟂ detector')} tone="accent" />
      <XRay to={target} deg={0} dist={120} end={[DET - 3, target[1]]} spread={16} />
      <Centre text={l('Bouche ouverte · RD ⟂ au centre de la bouche', 'Mouth open · CR ⟂ through the open mouth')} />
    </Plate>
  );
}

export function CSpineLatTop() {
  const c = useCaps();
  const l = useL();
  const h = head({ at: [156, 82], k: 0.9 });
  const c4 = h.lm.c4;
  const shoulders = [poly([[96, 186], [220, 186], [236, 240], [80, 240]]), seg([126, 150], [124, 200], 44)];
  return (
    <Plate>
      <Caption text={c.tube} />
      <Surface x={60} y={22} w={200} h={190} />
      <Body shapes={[...h.shapes, ...shoulders]} />
      {h.details}
      <Field x={c4[0] - 50} y={h.lm.occiput[1] + 10} w={110} h={150} />
      <Cross at={c4} />
      <Tag at={[248, 40]} text={l('DFD 150–180 cm', 'SID 150–180 cm')} tone="accent" />
      <Tag at={[232, 204]} text={l('Épaules abaissées', 'Shoulders down')} tone="accent" />
      <Centre text={l('C4 (bord supérieur du cartilage thyroïde)', 'C4 (upper border of the thyroid cartilage)')} />
    </Plate>
  );
}
