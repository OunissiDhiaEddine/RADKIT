import manifest from '../three/plates.json';

const plates = manifest as Record<string, number>;

/** Number of pre-rendered 3D plates of an incidence (see scripts/3d/render-plates.mjs). */
export const plateCount = (id: string) => plates[id] ?? 0;
export const plateSrc = (id: string, view: number) => `/plates/${id}-${view}.webp`;

/** First plate of an incidence, small, used as a thumbnail. */
export function Thumb({ id }: { id: string }) {
  return plates[id] ? <img src={`/plates/${id}-thumb.webp`} alt="" loading="lazy" decoding="async" width={360} height={270} /> : null;
}
