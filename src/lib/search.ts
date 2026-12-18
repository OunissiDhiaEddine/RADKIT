import { incidences, partById, type Incidence } from '../content';

export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’'`]/g, ' ')
    .replace(/[^a-z0-9/°+ ]+/g, ' ')
    .trim();

const index = incidences.map((inc) => {
  const part = partById[inc.part];
  const hay = normalize(
    [inc.name.fr, inc.name.en, inc.projection.fr, inc.projection.en, part.name.fr, part.name.en, ...(inc.aka ?? [])].join(' | ')
  );
  return { inc, hay };
});

/** Every query word must appear somewhere; ranks name/eponym prefix matches first. */
export function searchIncidences(q: string): Incidence[] {
  const words = normalize(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return index
    .filter(({ hay }) => words.every((w) => hay.includes(w)))
    .map(({ inc, hay }) => ({ inc, score: words.reduce((s, w) => s + (hay.includes(' ' + w) || hay.startsWith(w) ? 2 : 1), 0) }))
    .sort((a, b) => b.score - a.score)
    .map((r) => r.inc);
}
