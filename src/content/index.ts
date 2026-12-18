import type { Incidence, PartId } from './types';
import { trunk } from './incidences/trunk';
import { upper } from './incidences/upper';
import { lower } from './incidences/lower';
import { spine, head } from './incidences/spine-head';

export * from './types';
export * from './parts';

export const incidences: Incidence[] = [...trunk, ...upper, ...lower, ...spine, ...head];

export const incidenceById: Record<string, Incidence> = Object.fromEntries(incidences.map((i) => [i.id, i]));

export const incidencesByPart = (part: PartId): Incidence[] => incidences.filter((i) => i.part === part);
