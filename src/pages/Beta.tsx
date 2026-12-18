import { Camera, PenLine } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useT } from '../i18n';

export function Beta({ kind }: { kind: 'camera' | 'handwriting' }) {
  const tr = useT();
  return (
    <div className="card beta-page">
      <div className="tool-icon">{kind === 'camera' ? <Camera /> : <PenLine />}</div>
      <span className="chip beta">{tr('beta')}</span>
      <h1 style={{ fontSize: 22 }}>{tr(kind)}</h1>
      <p>{tr(kind === 'camera' ? 'cameraDesc' : 'handwritingDesc')}</p>
      <p>{tr('soonText')}</p>
      <Link to="/incidences" className="chip accent" style={{ padding: '6px 14px', fontSize: 13.5 }}>
        {tr('finder')}
      </Link>
    </div>
  );
}
