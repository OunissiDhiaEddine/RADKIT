import { t } from '../content/t';
import type { DrlRow } from './types';

/**
 * French diagnostic reference levels for CT, in force (ASN decision 2019-DC-0667, ASNR website).
 * Values are for ONE acquisition. Phantom: 32 cm for the trunk, 16 cm for the head and neck.
 */
export const adultDrl: DrlRow[] = [
  { id: 'head', exam: t('Encéphale', 'Head (brain)'), ctdi: 46, dlp: 850, gCtdi: 40, gDlp: 725 },
  { id: 'sinus', exam: t('Sinus de la face', 'Paranasal sinuses'), ctdi: 14, dlp: 250 },
  { id: 'chest', exam: t('Thorax', 'Chest'), ctdi: 9.5, dlp: 350, gCtdi: 7.5, gDlp: 275 },
  { id: 'chest-abdomen', exam: t('Thorax-abdomen', 'Chest-abdomen'), ctdi: 11, dlp: 550, gCtdi: 9.5, gDlp: 475 },
  { id: 'abdomen-pelvis', exam: t('Abdomen-pelvis', 'Abdomen-pelvis'), ctdi: 13, dlp: 625, gCtdi: 11, gDlp: 525 },
  { id: 'cap', exam: t('Thorax-abdomen-pelvis', 'Chest-abdomen-pelvis'), ctdi: 11, dlp: 750, gCtdi: 9.5, gDlp: 650 },
  { id: 'heart-pro', exam: t('Cœur, synchronisation prospective', 'Heart, prospective ECG gating'), ctdi: 26, dlp: 375, gCtdi: 18, gDlp: 325 },
  { id: 'heart-retro', exam: t('Cœur, synchronisation rétrospective', 'Heart, retrospective ECG gating'), ctdi: 44, dlp: 875, gCtdi: 30, gDlp: 550 },
  { id: 'lspine', exam: t('Rachis lombaire', 'Lumbar spine'), ctdi: 28, dlp: 725, gCtdi: 23, gDlp: 625 }
];

const w0 = t('< 10 kg', '< 10 kg');
const w10 = t('10 à < 20 kg', '10 to < 20 kg');
const w20 = t('20 à < 30 kg', '20 to < 30 kg');
const w30 = t('30 à < 50 kg', '30 to < 50 kg');
const a0 = t('0 à 1 an', '0 to 1 year');
const a1 = t('1 à 5 ans', '1 to 5 years');
const a5 = t('5 à 10 ans', '5 to 10 years');
const a10 = t('10 à 18 ans', '10 to 18 years');
const cHead = t('Encéphale', 'Head (brain)');
const cBone = t('Rochers', 'Temporal bones');
const cChest = t('Thorax', 'Chest');
const cAp = t('Abdomen-pelvis', 'Abdomen-pelvis');

export const childDrl: DrlRow[] = [
  { id: 'c-head-0', exam: cHead, weight: w0, age: a0, ctdi: 20, dlp: 320 },
  { id: 'c-head-1', exam: cHead, weight: w10, age: a1, ctdi: 22, dlp: 360 },
  { id: 'c-head-2', exam: cHead, weight: w20, age: a5, ctdi: 26, dlp: 470 },
  { id: 'c-temporal-1', exam: cBone, weight: w10, age: a1, ctdi: 43, dlp: 240 },
  { id: 'c-temporal-2', exam: cBone, weight: w20, age: a5, ctdi: 51, dlp: 330 },
  { id: 'c-chest-0', exam: cChest, weight: w0, age: a0, ctdi: 1.1, dlp: 20 },
  { id: 'c-chest-1', exam: cChest, weight: w10, age: a1, ctdi: 1.3, dlp: 26 },
  { id: 'c-chest-2', exam: cChest, weight: w20, age: a5, ctdi: 1.4, dlp: 40 },
  { id: 'c-ap-1', exam: cAp, weight: w10, age: a1, ctdi: 2, dlp: 65 },
  { id: 'c-ap-2', exam: cAp, weight: w20, age: a5, ctdi: 2.5, dlp: 95 },
  { id: 'c-ap-3', exam: cAp, weight: w30, age: a10, ctdi: 4, dlp: 180 }
];

export const drlById = Object.fromEntries([...adultDrl, ...childDrl].map((r) => [r.id, r])) as Record<string, DrlRow>;
