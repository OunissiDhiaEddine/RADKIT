import type { L } from './types';

/** Shorthand for a bilingual string: t(french, english). */
export const t = (fr: string, en: string): L => ({ fr, en });
