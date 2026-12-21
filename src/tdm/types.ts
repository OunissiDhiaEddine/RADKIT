import type { L } from '../content/types';

export type CtRegionId = 'head' | 'chest' | 'abdomen' | 'vascular' | 'bone' | 'child';

export type SourceId =
  | 'esur'
  | 'cirtaciOnco'
  | 'cirtaciVasc'
  | 'lbw'
  | 'nrd'
  | 'cardiac'
  | 'aapmHead'
  | 'aapmPerfusion'
  | 'aapmChest'
  | 'aapmScreening'
  | 'aapmAbdomen'
  | 'aapmCap'
  | 'aapmLiver'
  | 'aapmColon'
  | 'aapmChildHead'
  | 'aapmChildChest'
  | 'aapmChildAbdomen'
  | 'dartmouth'
  | 'utsw';

/** One acquisition of a protocol, in the order it is performed. */
export interface CtPhase {
  name: L;
  /** When to start: fixed delay or bolus tracking. */
  timing: L;
  /** Scan range. */
  range: L;
  /** Only done when asked for or when needed. */
  optional?: boolean;
}

export interface CtInjection {
  /** Flow rate, e.g. "4–5 mL/s". */
  rate?: L;
  volume?: L;
  cannula?: L;
  /** Saline chaser, split bolus… */
  note?: L;
}

/** none: never injected · iv: injected · optional: depends on the indication · bladder: contrast in the bladder. */
export type CtContrast = 'none' | 'iv' | 'optional' | 'bladder';

export interface CtProtocol {
  id: string;
  region: CtRegionId;
  name: L;
  /** Other names used for search. */
  aka: string[];
  contrast: CtContrast;
  indications: L[];
  prep?: L[];
  position: L;
  breathing: L;
  phases: CtPhase[];
  injection?: CtInjection;
  recons: L[];
  tips?: L[];
  /** Which contrast calculator applies. */
  calc?: 'body' | 'vessel';
  /** Rows of the bolus timing guide that explain this protocol. */
  timing?: string[];
  /** Rows of the French reference levels. */
  drl?: string[];
  sources: SourceId[];
}

export interface TimingRow {
  id: string;
  /** Large label: "70 s", "100 HU + 20 s"… */
  when: L;
  name: L;
  shows: L;
  how: L;
  sources: SourceId[];
}

export interface DrlRow {
  id: string;
  exam: L;
  /** Children only: weight band and indicative age. */
  weight?: L;
  age?: L;
  /** Reference level: CTDIvol (mGy) and DLP (mGy·cm), for a single acquisition. */
  ctdi: number;
  dlp: number;
  /** Guide value (VGD), the target for further optimisation. */
  gCtdi?: number;
  gDlp?: number;
}
