/** Contrast and kidney calculations. Pure functions, checked by scripts/check-tdm.mjs. */

export type Kv = 80 | 100 | 120;
export type Sex = 'f' | 'm';

/** Starting iodine dose for organ studies, g iodine per kg (CIRTACI-SFR 2020). */
export const IODINE_PER_KG: Record<Kv, number> = { 120: 0.5, 100: 0.4, 80: 0.3 };

/** Iodine delivery rate for vascular studies, g iodine per second (CIRTACI-SFR 2020). */
export const IODINE_RATE: Record<Kv, [number, number]> = { 120: [1.2, 1.6], 100: [1.0, 1.3], 80: [0.8, 1.0] };

export const CONCENTRATIONS = [270, 300, 320, 350, 370, 400];

export const bmi = (kg: number, cm: number) => kg / (cm / 100) ** 2;

/** Lean body weight in kg, Boer formula. */
export const leanWeight = (sex: Sex, kg: number, cm: number) => (sex === 'm' ? 0.407 * kg + 0.267 * cm - 19.2 : 0.252 * kg + 0.473 * cm - 48.3);

/** Organ study: total iodine (g) and volume (mL) for a concentration in mg iodine/mL. */
export function bodyDose(kg: number, kv: Kv, conc: number) {
  const iodine = IODINE_PER_KG[kv] * kg;
  return { iodine, volume: (iodine * 1000) / conc };
}

/** Organ study at 120 kV with 0.7 g iodine per kg of lean body weight. */
export function leanDose(sex: Sex, kg: number, cm: number, conc: number) {
  const lean = leanWeight(sex, kg, cm);
  const iodine = 0.7 * lean;
  return { lean, iodine, volume: (iodine * 1000) / conc };
}

/** Vascular study: flow rate range in mL/s, and volume range when the injection lasts `seconds`. */
export function vesselFlow(kv: Kv, conc: number, seconds?: number) {
  const flow = IODINE_RATE[kv].map((r) => (r * 1000) / conc) as [number, number];
  const volume = seconds ? (flow.map((f) => f * seconds) as [number, number]) : undefined;
  return { flow, volume };
}

export type CreatUnit = 'umol' | 'mgl' | 'mgdl';
export const toUmol = (v: number, unit: CreatUnit) => (unit === 'umol' ? v : unit === 'mgl' ? v * 8.84 : v * 88.4);

/** Adult eGFR in mL/min/1.73 m², CKD-EPI 2009 as given by ESUR 2026 (creatinine in µmol/L). */
export function egfr(sex: Sex, age: number, umol: number) {
  const k = sex === 'f' ? 62 : 80;
  const low = sex === 'f' ? -0.329 : -0.411;
  const base = sex === 'f' ? 144 : 141;
  return base * (umol / k) ** (umol <= k ? low : -1.209) * 0.993 ** age;
}

export type KidneyBand = 'normal' | 'moderate' | 'severe';
/** Bands used by ESUR for waiting times. A value of exactly 60 is counted as moderate. */
export const bandOf = (gfr: number): KidneyBand => (gfr > 60 ? 'normal' : gfr >= 30 ? 'moderate' : 'severe');

/** At risk of kidney injury after an intravenous injection (ESUR 2026). */
export const atRisk = (gfr: number, acute: boolean, icu: boolean) => acute || gfr < (icu ? 45 : 30);

/** Middle value of a list, used to compare a department with the reference levels. */
export function median(values: number[]) {
  const v = [...values].sort((a, b) => a - b);
  const m = v.length >> 1;
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}
