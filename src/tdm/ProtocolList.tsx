import { Layers, Search, Syringe, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useT } from '../i18n';
import { CtStage } from './CtStage';
import { TdmPage } from './parts';
import { ProtocolThumb } from './ProtocolThumb';
import { ctRegions, protocols } from './protocols';
import { searchProtocols } from './search';
import { x } from './text';
import type { StageView } from './three/stage';
import type { CtProtocol, CtRegionId } from './types';
import { enhance } from './views';

function ProtocolTile({ p }: { p: CtProtocol }) {
  const tr = useT();
  const n = p.phases.length;
  return (
    <Link to={`/tdm/protocols/${p.id}`} className="ct-tile">
      <ProtocolThumb id={p.id} />
      <b>{tr(p.name)}</b>
      <span className="marks">
        {p.contrast !== 'none' && (
          <i className={p.contrast} title={tr(p.contrast === 'optional' ? x.contrastOptional : p.contrast === 'bladder' ? x.contrastBladder : x.contrastIv)}>
            <Syringe />
          </i>
        )}
        {n > 1 && (
          <i title={`${n} ${tr(x.phaseMany)}`}>
            <Layers /> {n}
          </i>
        )}
      </span>
    </Link>
  );
}

const body = { pose: 'armsDown', enh: enhance.none, frame: ['vertex', 'toes'] } as const;
const zones: Record<CtRegionId | '', StageView> = {
  '': { ...body, frame: ['vertex', 'toes'], focus: ['brain', 'leftHeart', 'rightHeart', 'aorta', 'liver', 'spleen', 'stomach', 'colon', 'bowel', 'kidneys', 'bladder', 'lungs'] },
  head: { ...body, frame: ['vertex', 'clavicles'], from: 'vertex', to: 'clavicles', focus: ['brain', 'headArteries'] },
  chest: { ...body, frame: ['mandible', 'l1'], from: 'neckBase', to: 'lungBase', focus: ['lungs', 'leftHeart', 'rightHeart', 'pulmonary', 'aorta'] },
  abdomen: { ...body, frame: ['heartApex', 'ischium'], from: 'dome', to: 'ischium', focus: ['liver', 'spleen', 'stomach', 'kidneys', 'colon', 'bowel', 'bladder', 'pancreas'] },
  vascular: { ...body, frame: ['vertex', 'toes'], enh: enhance.arterial, focus: ['aorta', 'headArteries', 'limbArteries', 'visceral'] },
  bone: { ...body, frame: ['vertex', 'toes'], focus: ['bones'] },
  child: { ...body, child: true, frame: ['vertex', 'toes'], focus: ['brain', 'leftHeart', 'rightHeart', 'aorta', 'liver', 'spleen', 'kidneys', 'bowel', 'bladder', 'lungs'] }
};

/** Region under a tap, from its height and its distance to the midline. */
const regionAt = (y: number, d: number): CtRegionId => (y > 0.585 ? 'head' : d > 0.2 || y < -0.06 ? 'bone' : y > 0.385 ? 'chest' : 'abdomen');

export function ProtocolList() {
  const tr = useT();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const region = (ctRegions.find((r) => r.id === params.get('r'))?.id ?? '') as CtRegionId | '';
  const set = (next: { q?: string; r?: string }) => setParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v)) as Record<string, string>, { replace: true });
  const found = q.trim() ? searchProtocols(q) : [];
  const shown = ctRegions.filter((r) => !region || r.id === region);
  return (
    <TdmPage>
      <div className="search ct-search">
        <Search />
        <input type="search" value={q} placeholder={tr(x.search)} aria-label={tr(x.finder)} enterKeyHint="search" onChange={(e) => set({ q: e.target.value, r: region })} />
        {q && (
          <button className="clear" aria-label={tr(x.clear)} onClick={() => set({ r: region })}>
            <X size={18} />
          </button>
        )}
      </div>
      {q.trim() ? (
        found.length ? (
          <div className="ct-tiles">
            {found.map((p) => (
              <ProtocolTile key={p.id} p={p} />
            ))}
          </div>
        ) : (
          <div className="card empty">{tr(x.noResult)}</div>
        )
      ) : (
        <>
          <CtStage view={zones[region]} className="finder" bottom={56} onTap={(y, d) => set({ r: regionAt(y, d) })}>
            <div className="ct-regions" role="group" aria-label={tr('bodyPart')}>
              {ctRegions.map((r) => (
                <button key={r.id} type="button" aria-pressed={region === r.id} onClick={() => set({ r: region === r.id ? '' : r.id })}>
                  {tr(x.regionShort[r.id])}
                </button>
              ))}
            </div>
          </CtStage>
          {shown.map((r) => (
            <section key={r.id}>
              <h2 className="section-title">{tr(r.name)}</h2>
              <div className={`ct-tiles${region ? '' : ' strip'}`}>
                {protocols
                  .filter((p) => p.region === r.id)
                  .map((p) => (
                    <ProtocolTile key={p.id} p={p} />
                  ))}
              </div>
            </section>
          ))}
        </>
      )}
    </TdmPage>
  );
}
