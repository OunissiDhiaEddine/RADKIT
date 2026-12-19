export type Lang = 'fr' | 'en';

/** A bilingual string. Every user-facing text in RADKIT exists in both languages. */
export interface L {
  fr: string;
  en: string;
}

export type RegionId = 'trunk' | 'upper' | 'lower' | 'spine' | 'head';

export type PartId =
  | 'chest'
  | 'ribs'
  | 'abdomen'
  | 'arm'
  | 'hand'
  | 'wrist'
  | 'forearm'
  | 'elbow'
  | 'shoulder'
  | 'foot'
  | 'ankle'
  | 'knee'
  | 'leg'
  | 'thigh'
  | 'hip'
  | 'cspine'
  | 'tspine'
  | 'lspine'
  | 'skull';

export interface Region {
  id: RegionId;
  name: L;
}

export interface Part {
  id: PartId;
  region: RegionId;
  name: L;
}

export interface Exposure {
  /** Tube voltage range in kV. */
  kv: [number, number];
  /** Tube current-time product range in mAs (adult of average build, digital detector). */
  mas: [number, number];
  /** Source-to-image distance in cm (single value or range). */
  sid: number | [number, number];
  /** Anti-scatter grid (Bucky) used or not. */
  grid: boolean;
  /** Detector / cassette format. */
  detector: string;
  /** Detector orientation. */
  orientation?: 'portrait' | 'landscape';
  /** Automatic exposure control chambers, if relevant. */
  aec?: L;
  /** Breathing instruction. */
  breathing?: L;
  /** Small exposure-related note. */
  note?: L;
}

export interface Incidence {
  id: string;
  part: PartId;
  /** Main name, as usually written on the request. */
  name: L;
  /** Short projection label shown as a chip (PA, AP, Lat…). */
  projection: L;
  /** Eponyms and other names used for search (Waters, Blondeau, Lamy…). */
  aka?: string[];
  /** What the incidence shows and when it is requested. */
  description: L;
  /** Patient positioning, step by step. */
  positioning: L[];
  /** Central ray: direction, angle and centring point. */
  centralRay: L[];
  /** Collimation / field. */
  collimation: L;
  /** Quality criteria for a successful image. */
  criteria: L[];
  /** What the requesting doctor is usually looking for. */
  pathologies: L[];
  exposure: Exposure;
  /** Practical tips, pitfalls and radiation protection. */
  tips?: L[];
}
