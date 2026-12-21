import type { L } from './types';

/**
 * Real reference radiographs, one per incidence, shown beside the success criteria.
 *
 * Each image is a real, anonymised radiograph of that exact projection, performed correctly, taken
 * from Wikimedia Commons under a free licence (CC0, public domain or CC BY / CC BY-SA). The files are
 * resized grayscale WebP copies kept with the private assets (`refs/` in the assets repository,
 * served from `/refs/`). They keep their own licence: RADKIT's licence does not apply to them.
 *
 * `proposed` images are only shown to the admin (incidence page + admin review page) until approved.
 * Incidences with no image that clearly meets its criteria are listed in `skipped` instead.
 */
export type RefStatus = 'proposed' | 'approved';

export interface RefImage {
  id: string;
  status: RefStatus;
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
  /** Why this image was chosen: how it meets the criteria. Shown on the admin review page. */
  verdict: L;
  /** Optional remark shown under the image (e.g. a small deviation from the ideal). */
  note?: L;
}

export interface SkippedRef {
  id: string;
  label: L;
  reason: L;
}

export const LICENCES = {
  cc0: { licence: 'CC0 1.0', licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  pd: { licence: 'Public domain', licenceUrl: 'https://commons.wikimedia.org/wiki/Template:PD-US-medical-imaging' },
  'cc-by-3.0': { licence: 'CC BY 3.0', licenceUrl: 'https://creativecommons.org/licenses/by/3.0/' },
  'cc-by-4.0': { licence: 'CC BY 4.0', licenceUrl: 'https://creativecommons.org/licenses/by/4.0/' },
  'cc-by-sa-3.0': { licence: 'CC BY-SA 3.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  'cc-by-sa-4.0': { licence: 'CC BY-SA 4.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' }
} as const;

interface Raw {
  id: string;
  status: RefStatus;
  label: L;
  w: number;
  h: number;
  title: string;
  author: string;
  lic: keyof typeof LICENCES;
  cropped: boolean;
  verdict: L;
  note?: L;
}

const RESIZED: L = { fr: 'converti en niveaux de gris et redimensionné', en: 'converted to grayscale and resized' };
const CROPPED: L = { fr: 'recadré, converti en niveaux de gris et redimensionné', en: 'cropped, converted to grayscale and resized' };

// Edit `status` to approve an image.
// prettier-ignore
const RAW: Raw[] = [
  // REFS:START
  // REFS:END
];

// prettier-ignore
export const skipped: SkippedRef[] = [
  // SKIPPED:START
  // SKIPPED:END
];

export const allReferences: RefImage[] = RAW.map(({ lic, cropped, title, ...r }) => ({
  ...r,
  title,
  src: `/refs/${r.id}.webp`,
  ...LICENCES[lic],
  sourceUrl: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(title)}`,
  changes: cropped ? CROPPED : RESIZED
}));

const byId: Record<string, RefImage> = Object.fromEntries(allReferences.map((r) => [r.id, r]));

/** The reference image of an incidence: approved ones for everyone, proposed ones only for the admin. */
export const referenceFor = (id: string, admin = false): RefImage | undefined => {
  const r = byId[id];
  return r && (r.status === 'approved' || admin) ? r : undefined;
};
