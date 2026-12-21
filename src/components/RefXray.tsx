import { ExternalLink, Maximize2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAccess } from '../access/AccessProvider';
import { referenceFor, type RefImage } from '../content/references';
import { useT } from '../i18n';

/**
 * A real radiograph of the incidence done correctly, shown beside its success criteria.
 * Images are freely licensed (CC0, public domain or CC BY), credited under the image and on the licence page.
 */
export function RefXray({ id, image }: { id: string; image?: RefImage }) {
  const tr = useT();
  const { profile } = useAccess();
  const ref = image ?? referenceFor(id, !!profile?.is_admin);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!ref || failed) return null;
  const credit = (
    <>
      {ref.author} · {ref.licence} ·{' '}
      <a href={ref.sourceUrl} target="_blank" rel="noreferrer noopener">
        Wikimedia Commons <ExternalLink size={11} />
      </a>
    </>
  );
  return (
    <figure className="ref-xray">
      <button className="ref-img" onClick={() => setOpen(true)} aria-label={tr('refEnlarge')}>
        <img
          src={ref.src}
          width={ref.w}
          height={ref.h}
          alt={tr('refAlt')}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
        <span className="ref-zoom" aria-hidden>
          <Maximize2 size={14} />
        </span>
      </button>
      <figcaption>
        <b>
          {tr('refTitle')}
          {ref.status === 'proposed' && <span className="ref-badge">{tr('refProposed')}</span>}
        </b>
        {ref.note && <span className="ref-note">{tr(ref.note)}</span>}
        <span className="ref-credit">{credit}</span>
      </figcaption>
      {open && (
        <div className="ref-overlay" role="dialog" aria-modal="true" aria-label={tr('refTitle')} onClick={() => setOpen(false)}>
          <button className="ref-close" onClick={() => setOpen(false)} aria-label={tr('close')}>
            <X size={20} />
          </button>
          <img src={ref.src} alt={tr('refAlt')} onClick={(e) => e.stopPropagation()} />
          <div className="ref-overlay-credit" onClick={(e) => e.stopPropagation()}>
            {credit}
          </div>
        </div>
      )}
    </figure>
  );
}
