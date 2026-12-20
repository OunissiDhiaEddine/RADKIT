import type { L } from './types';

/**
 * Real reference radiographs, one per incidence, shown beside the success criteria.
 *
 * Each image is a real, anonymised radiograph of that exact projection, performed correctly, taken
 * from Wikimedia Commons under a free licence (CC0, public domain or CC BY / CC BY-SA). The files are
 * resized grayscale WebP copies kept with the private assets (`refs/` in the assets repository,
 * served from `/refs/`). They keep their own licence: RADKIT's licence does not apply to them.
 * Incidences with no image that clearly meets its criteria have no entry (better none than a doubtful one).
 */
export interface RefImage {
  /** Incidence name, kept here so the public licence page needs no protected content. */
  label: L;
  /** Served path of the processed image. */
  src: string;
  w: number;
  h: number;
  /** File name on Wikimedia Commons. */
  title: string;
  author: string;
  licence: string;
  licenceUrl: string;
  sourceUrl: string;
  /** What was changed from the original (resized, cropped…), for the attribution. */
  changes: L;
  /** Optional remark on the image (e.g. a small deviation from the ideal). */
  note?: L;
}

const commons = (title: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(title)}`;

export const LICENCES = {
  cc0: { licence: 'CC0 1.0', licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  pd: { licence: 'Public domain', licenceUrl: 'https://commons.wikimedia.org/wiki/Template:PD-US-medical-imaging' },
  'cc-by-3.0': { licence: 'CC BY 3.0', licenceUrl: 'https://creativecommons.org/licenses/by/3.0/' },
  'cc-by-4.0': { licence: 'CC BY 4.0', licenceUrl: 'https://creativecommons.org/licenses/by/4.0/' },
  'cc-by-sa-3.0': { licence: 'CC BY-SA 3.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  'cc-by-sa-4.0': { licence: 'CC BY-SA 4.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' }
} as const;

type Raw = [id: string, label: L, w: number, h: number, title: string, author: string, licence: keyof typeof LICENCES, cropped: boolean, note?: L];

const RESIZED: L = { fr: 'converti en niveaux de gris et redimensionné', en: 'converted to grayscale and resized' };
const CROPPED: L = { fr: 'recadré, converti en niveaux de gris et redimensionné', en: 'cropped, converted to grayscale and resized' };

// prettier-ignore
const RAW: Raw[] = [
  // REFS:START
  // REFS:END
];

export const references: Record<string, RefImage> = Object.fromEntries(
  RAW.map(([id, label, w, h, title, author, lic, cropped, note]) => [
    id,
    { label, src: `/refs/${id}.webp`, w, h, title, author, ...LICENCES[lic], sourceUrl: commons(title), changes: cropped ? CROPPED : RESIZED, note }
  ])
);

export const referenceFor = (id: string): RefImage | undefined => references[id];
