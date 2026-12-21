import { ArrowRight, Camera, PenLine, ScanSearch, Star, History, Torus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { Thumb } from '../components/PlateView';
import { incidenceById, partById } from '../content';
import { useT } from '../i18n';
import { useFavorites, useRecent } from '../lib/store';

export function IncRow({ id }: { id: string }) {
  const tr = useT();
  const inc = incidenceById[id];
  if (!inc) return null;
  return (
    <Link to={`/incidences/${inc.part}/${inc.id}`} className="inc-row">
      <div className="mini">
        <Thumb id={inc.id} />
      </div>
      <div className="t">
        <b>{tr(inc.name)}</b>
        <span>{tr(partById[inc.part].name)}</span>
      </div>
      <span className="chip">{tr(inc.projection)}</span>
    </Link>
  );
}

export function Home() {
  const tr = useT();
  const { list: favs } = useFavorites();
  const recent = useRecent();
  return (
    <>
      <section className="hero">
        <div className="hero-mark">
          <Logo size={56} />
        </div>
        <div>
          <h1>RADKIT</h1>
          <p>{tr('appTagline')}</p>
        </div>
      </section>

      <div className="tools">
        <Link to="/incidences" className="card tool primary">
          <div className="tool-icon">
            <ScanSearch />
          </div>
          <h2>{tr('finder')}</h2>
          <p>{tr('finderDesc')}</p>
          <span className="go">
            {tr('open')} <ArrowRight size={16} />
          </span>
        </Link>
        <Link to="/camera" className="card tool">
          <div className="tool-icon">
            <Camera />
          </div>
          <h2>
            {tr('camera')} <span className="chip beta">{tr('beta')}</span>
          </h2>
          <p>{tr('cameraDesc')}</p>
          <span className="go">
            {tr('open')} <ArrowRight size={16} />
          </span>
        </Link>
        <Link to="/handwriting" className="card tool">
          <div className="tool-icon">
            <PenLine />
          </div>
          <h2>
            {tr('handwriting')} <span className="chip beta">{tr('beta')}</span>
          </h2>
          <p>{tr('handwritingDesc')}</p>
          <span className="go">
            {tr('open')} <ArrowRight size={16} />
          </span>
        </Link>
        <Link to="/tdm" className="card tool">
          <div className="tool-icon">
            <Torus />
          </div>
          <h2>
            {tr('tdm')} <span className="chip beta">{tr('beta')}</span>
          </h2>
          <p>{tr('tdmDesc')}</p>
          <span className="go">
            {tr('open')} <ArrowRight size={16} />
          </span>
        </Link>
      </div>

      {favs.length > 0 && (
        <>
          <h2 className="section-title">
            <Star size={13} style={{ verticalAlign: -2 }} /> {tr('favorites')}
          </h2>
          <div className="card">
            {favs.map((id) => (
              <IncRow key={id} id={id} />
            ))}
          </div>
        </>
      )}
      {recent.length > 0 && (
        <>
          <h2 className="section-title">
            <History size={13} style={{ verticalAlign: -2 }} /> {tr('recent')}
          </h2>
          <div className="card">
            {recent.slice(0, 5).map((id) => (
              <IncRow key={id} id={id} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
