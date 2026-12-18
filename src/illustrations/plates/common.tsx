import type { ReactNode } from 'react';
import { useLang } from '../../i18n';
import { Body, Callout, Caption, Detector, Floor, Plate, Table, Tag, add, dir, pts, type Pt, type Shape } from '../kit';
import { sideFigure, type SideJoints } from '../anatomy';

/** Pick FR/EN inside plates. */
export function useL() {
  const { lang } = useLang();
  return (fr: string, en: string) => (lang === 'fr' ? fr : en);
}

export const CR_LABEL = { fr: 'RD', en: 'CR' };

/** Standard captions. */
export function useCaps() {
  const l = useL();
  return {
    side: l('Vue de profil', 'Side view'),
    front: l('Vue de face', 'Front view'),
    top: l('Vue du dessus', 'Top view'),
    tube: l('Vue du tube (centrage)', 'Tube view (centring)'),
    detector: l('Détecteur', 'Detector'),
    cr: l('RD', 'CR'),
    perp: l('RD ⟂', 'CR ⟂')
  };
}

export function Figure({ far, near, extra, roi }: { far?: Shape[]; near: Shape[]; extra?: Shape[]; roi?: Shape[] }) {
  return (
    <>
      {far && <Body shapes={far} tone="far" />}
      <Body shapes={near} />
      {extra && <Body shapes={extra} />}
      {roi && <Body shapes={roi} tone="roi" />}
    </>
  );
}

/**
 * Seated patient at the end of the table with the forearm/hand on the
 * detector (side view). `tilt` is the tube angle from vertical (positive =
 * towards the patient, i.e. towards the elbow). `targetX` is where the CR hits.
 */
export function SeatedArmScene({ tilt = 0, tiltLabel, targetX = 228, elbowFlexed = true, note }: { tilt?: number; tiltLabel?: string; targetX?: number; elbowFlexed?: boolean; note?: ReactNode }) {
  const c = useCaps();
  const tableY = 150;
  const fig = sideFigure({
    at: [92, 222],
    k: 0.92,
    j: {
      rise: 44,
      hip: [-6, -56],
      knee: [28, -58],
      ankle: [28, -8],
      toe: [42, -3],
      heel: [24, -3],
      kneeF: [25, -58],
      ankleF: [25, -8],
      toeF: [39, -3],
      heelF: [21, -3],
      lean: 8,
      shoulder: [2, -110],
      elbow: elbowFlexed ? [30, -87] : [62, -87],
      wrist: elbowFlexed ? [100, -87] : [132, -87],
      hand: elbowFlexed ? [146, -87] : [160, -87],
      shoulderF: [-1, -110],
      elbowF: [4, -82],
      wristF: [16, -66],
      handF: [20, -60]
    },
    noFarArm: false
  });
  const target: Pt = [targetX, tableY - 9];
  // positive tilt = beam directed towards the patient (elbow side, -x)
  const d = 90 + (tilt ?? 0);
  const from = add(target, dir(d), -112);
  return (
    <Plate>
      <Caption text={c.side} />
      <Floor />
      <Table x1={150} x2={312} y={tableY} />
      <rect x={60} y={170} width={54} height={8} rx={3} className="fig-eq-dark" />
      <rect x={83} y={178} width={8} height={44} className="fig-eq-dark" />
      <Detector c={[232, tableY - 3.5]} len={86} />
      <Figure far={fig.far} near={fig.near} />
      <Body shapes={fig.arm} tone="roi" />
      <BeamTo from={from} to={target} end={[target[0] - Math.tan((tilt * Math.PI) / 180) * 3, tableY - 6]} />
      <TubeAt at={from} deg={d} />
      {tilt !== 0 && tiltLabel && <AngleAt at={target} tilt={tilt} label={tiltLabel} />}
      {note}
    </Plate>
  );
}

/* Small wrappers to keep plates terse. */
import { Beam, Tube, Angle } from '../kit';
export const BeamTo = ({ from, to, end, spread }: { from: Pt; to: Pt; end?: Pt; spread?: number }) => <Beam from={from} to={to} end={end} spread={spread} />;
export const TubeAt = ({ at, deg }: { at: Pt; deg: number }) => <Tube at={at} deg={deg} />;
/** Angle between vertical (pointing up from the target) and the incoming CR. */
export const AngleAt = ({ at, tilt, label, r = 40 }: { at: Pt; tilt: number; label: string; r?: number }) => <Angle at={at} a1={-90} a2={-90 + tilt} r={r} label={label} />;

/** Supine patient (side view), head to the left, lying on a surface at y = surfaceY. `feetX` = x of the feet. */
export function supine(feetX: number, surfaceY: number, k: number, j?: Partial<SideJoints>) {
  return sideFigure({ at: [feetX, surfaceY - 17 * k], deg: -90, k, j });
}

/**
 * Top view cross-section diagram: detector line at the bottom, a body section
 * (ellipse) rotated by `deg` relative to it, the beam coming from above.
 */
export function SectionView({
  title,
  rx,
  ry,
  deg,
  label,
  pivot = 'left',
  children,
  ends
}: {
  title: string;
  rx: number;
  ry: number;
  deg: number;
  label: string;
  pivot?: 'left' | 'right' | 'center';
  children?: ReactNode;
  /** Labels for the two ends of the section's long axis ([low end, high end]). */
  ends?: [string, string];
}) {
  const c = useCaps();
  const detY = 186;
  const s = pivot === 'right' ? -1 : 1;
  const theta = s * deg;
  // place ellipse so that its lowest point touches the detector
  const t = (theta * Math.PI) / 180;
  const hy = Math.sqrt((rx * Math.sin(t)) ** 2 + (ry * Math.cos(t)) ** 2);
  const cx = 160;
  const cy = detY - 5 - hy;
  const axis = (sgn: number): Pt => add([cx, cy], dir(theta), sgn * (rx + 22));
  return (
    <Plate>
      <Caption text={title} />
      <Detector c={[160, detY]} len={220} />
      <text x={268} y={detY + 14} className="fig-lbl" textAnchor="end">
        {c.detector}
      </text>
      <line x1={50} x2={270} y1={detY - 4} y2={detY - 4} className="fig-ref" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${theta} ${cx} ${cy})`} className="fig-xsec" />
      <line x1={axis(-1)[0]} y1={axis(-1)[1]} x2={axis(1)[0]} y2={axis(1)[1]} className="fig-baseline" />
      {ends &&
        (() => {
          const a1 = add(axis(1), dir(theta), 14);
          const a0 = add(axis(-1), dir(theta), -14);
          const [low, high] = a1[1] > a0[1] ? [a1, a0] : [a0, a1];
          return (
            <>
              {ends[0] && (
                <Callout from={low[0] < 160 ? [24, 112] : [296, 112]} to={add(low, dir(theta), low === a1 ? -14 : 14)} text={ends[0]} anchor={low[0] < 160 ? 'start' : 'end'} />
              )}
              {ends[1] && <Tag at={[Math.min(Math.max(high[0], 50), 270), high[1]]} text={ends[1]} />}
            </>
          );
        })()}
      {children}
      <line x1={cx} y1={30} x2={cx} y2={detY - 6} className="fig-cr" markerEnd="url(#rk-arrow)" />
      <Tag at={[cx, 30]} text={c.perp} tone="cr" />
      <ArcBetween c={[cx, cy]} r={rx + 14} a1={s > 0 ? 0 : 180} a2={s > 0 ? theta : 180 + theta} label={label} />
    </Plate>
  );
}

export function ArcBetween({ c, r, a1, a2, label }: { c: Pt; r: number; a1: number; a2: number; label: string }) {
  const p1 = add(c, dir(a1), r);
  const p2 = add(c, dir(a2), r);
  const delta = a2 - a1;
  const mid = add(c, dir(a1 + delta / 2), r + 14);
  return (
    <g>
      <line x1={c[0]} y1={c[1]} x2={add(c, dir(a1), r + 8)[0]} y2={add(c, dir(a1), r + 8)[1]} className="fig-ref" />
      <path d={`M${p1[0]},${p1[1]} A${r},${r} 0 0 ${delta > 0 ? 1 : 0} ${p2[0]},${p2[1]}`} className="fig-angle" />
      <Tag at={mid} text={label} tone="cr" />
    </g>
  );
}

export { pts };
