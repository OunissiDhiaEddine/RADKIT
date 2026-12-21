import { normalize } from '../lib/search';
import { ctRegions, protocols } from './protocols';
import type { CtProtocol } from './types';

const regionName = Object.fromEntries(ctRegions.map((r) => [r.id, r.name]));

const index = protocols.map((p) => {
  const region = regionName[p.region];
  const names = ` ${normalize([p.name.fr, p.name.en, ...p.aka].join(' '))}`;
  const rest = ` ${normalize([region.fr, region.en, ...p.indications.flatMap((i) => [i.fr, i.en])].join(' '))}`;
  return { p, names, rest };
});

/** Every query word must start a word of the protocol; matches in the names come first. */
export function searchProtocols(q: string): CtProtocol[] {
  const words = normalize(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return index
    .map(({ p, names, rest }) => {
      let score = 0;
      for (const w of words) {
        if (names.includes(` ${w}`)) score += 2;
        else if (rest.includes(` ${w}`)) score += 1;
        else return { p, score: 0 };
      }
      return { p, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.p);
}
