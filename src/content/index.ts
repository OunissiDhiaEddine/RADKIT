import type { Incidence, PartId } from './types';
import { trunk } from './incidences/trunk';
import { upper } from './incidences/upper';
import { lower } from './incidences/lower';
import { spine, head } from './incidences/spine-head';
import { upperMore } from './incidences/upper-more';
import { trunkMore } from './incidences/trunk-more';
import { lowerMore } from './incidences/lower-more';
import { spineMore, headMore } from './incidences/spine-head-more';

export * from './types';
export * from './parts';

export const incidences: Incidence[] = [...trunk, ...trunkMore, ...upper, ...upperMore, ...lower, ...lowerMore, ...spine, ...spineMore, ...head, ...headMore];

export const incidenceById: Record<string, Incidence> = Object.fromEntries(incidences.map((i) => [i.id, i]));

export const incidencesByPart = (part: PartId): Incidence[] => incidences.filter((i) => i.part === part);
