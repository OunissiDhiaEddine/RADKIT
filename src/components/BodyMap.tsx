import { useNavigate } from 'react-router-dom';
import { Body } from '../illustrations/kit';
import { frontFigure } from '../illustrations/anatomy';
import { partById, type PartId } from '../content';
import { useT } from '../i18n';
import type { Pt } from '../illustrations/kit';

/** Hotspots in the front-figure local frame (patient's right = viewer's left). */
const SPOTS: { id: PartId; p: Pt; side: 'l' | 'r' }[] = [
  { id: 'skull', p: [0, -186], side: 'r' },
  { id: 'cspine', p: [0, -166], side: 'r' },
  { id: 'shoulder', p: [-21, -152], side: 'l' },
  { id: 'chest', p: [6, -140], side: 'r' },
  { id: 'elbow', p: [-27, -121], side: 'l' },
  { id: 'abdomen', p: [6, -118], side: 'r' },
  { id: 'forearm', p: [-29, -106], side: 'l' },
  { id: 'lspine', p: [6, -104], side: 'r' },
  { id: 'wrist', p: [-30, -92], side: 'l' },
  { id: 'hip', p: [12, -92], side: 'r' },
  { id: 'hand', p: [-31, -80], side: 'l' },
  { id: 'knee', p: [11, -52], side: 'r' },
  { id: 'ankle', p: [11, -12], side: 'r' },
  { id: 'foot', p: [-14, -4], side: 'l' }
];

export function BodyMap({ active }: { active?: PartId }) {
  const tr = useT();
  const nav = useNavigate();
  const fig = frontFigure({ at: [160, 412], k: 1.95 });
  return (
    <svg className="bodymap fig" viewBox="0 0 320 420" role="group" aria-label={tr('bodyPart')}>
      <Body shapes={[...fig.shapes, ...fig.arms]} />
      {SPOTS.map((s) => {
        const [x, y] = fig.P(s.p);
        const lx = s.side === 'l' ? 74 : 246;
        const label = tr(partById[s.id].name).replace(/ \(.*\)/, '').split(/ et | and /)[0];
        const go = () => nav(`/incidences/${s.id}`);
        return (
          <g
            key={s.id}
            className={`hot${active === s.id ? ' on' : ''}`}
            role="link"
            tabIndex={0}
            aria-label={label}
            onClick={go}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && go()}
          >
            <line x1={x} y1={y} x2={s.side === 'l' ? lx + 4 : lx - 4} y2={y} className="fig-leader" />
            <circle cx={x} cy={y} r={9} className="ring" />
            <circle cx={x} cy={y} r={4.5} />
            <text x={lx} y={y + 3} textAnchor={s.side === 'l' ? 'end' : 'start'}>
              {label}
            </text>
            <rect x={s.side === 'l' ? 0 : lx - 6} y={y - 10} width={s.side === 'l' ? x + 10 : 320 - lx + 6} height={20} fill="transparent" />
          </g>
        );
      })}
    </svg>
  );
}
