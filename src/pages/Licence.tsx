import { ArrowLeft, ExternalLink, FileText, Image as ImageIcon, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import licenceText from '../../LICENSE?raw';
import thirdParty from '../../public/licenses.txt?raw';
import { allReferences } from '../content/references';
import { useT } from '../i18n';
import { AUTHOR, YEAR } from '../lib/origin';

/**
 * Licence and credits, public (shown before sign-in too): RADKIT's own licence, the third-party
 * components and the credits of the real reference radiographs.
 */
export function Licence() {
  const tr = useT();
  const refs = allReferences.filter((r) => r.status === 'approved');
  return (
    <article className="licence">
      <Link to="/" className="back">
        <ArrowLeft size={16} /> {tr('back')}
      </Link>
      <h1>{tr('licenceTitle')}</h1>
      <p className="muted">
        © {YEAR} {AUTHOR}. {tr('rightsReserved')}.
      </p>

      <section className="card sec">
        <h2>
          <FileText /> {tr('licenceRadkit')}
        </h2>
        <p>{tr('licenceSummary')}</p>
        <pre className="licence-text">{licenceText.trim()}</pre>
      </section>

      <section className="card sec">
        <h2>
          <ImageIcon /> {tr('licenceRefs')}
        </h2>
        <p>{tr('licenceRefsText')}</p>
        {refs.length > 0 && (
          <ul className="licence-refs">
            {refs.map((r) => (
              <li key={r.id}>
                <b>{tr(r.label)}</b>
                <span>
                  {r.title.replace(/_/g, ' ')} · {r.author} ·{' '}
                  <a href={r.licenceUrl} target="_blank" rel="noreferrer noopener">
                    {r.licence}
                  </a>{' '}
                  · {tr(r.changes)} ·{' '}
                  <a href={r.sourceUrl} target="_blank" rel="noreferrer noopener">
                    {tr('source')} <ExternalLink size={11} />
                  </a>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card sec">
        <h2>
          <Package /> {tr('licences')}
        </h2>
        <pre className="licence-text">{thirdParty.trim()}</pre>
      </section>
    </article>
  );
}
