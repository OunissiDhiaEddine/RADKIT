import type { Part, Region } from './types';

export const regions: Region[] = [
  { id: 'trunk', name: { fr: 'Thorax et abdomen', en: 'Chest and abdomen' } },
  { id: 'upper', name: { fr: 'Membre supérieur', en: 'Upper limb' } },
  { id: 'lower', name: { fr: 'Membre inférieur', en: 'Lower limb' } },
  { id: 'spine', name: { fr: 'Rachis', en: 'Spine' } },
  { id: 'head', name: { fr: 'Crâne et face', en: 'Skull and face' } }
];

export const parts: Part[] = [
  { id: 'chest', region: 'trunk', name: { fr: 'Thorax', en: 'Chest' } },
  { id: 'abdomen', region: 'trunk', name: { fr: 'Abdomen (ASP)', en: 'Abdomen (KUB)' } },
  { id: 'shoulder', region: 'upper', name: { fr: 'Épaule et clavicule', en: 'Shoulder and clavicle' } },
  { id: 'elbow', region: 'upper', name: { fr: 'Coude', en: 'Elbow' } },
  { id: 'forearm', region: 'upper', name: { fr: 'Avant-bras', en: 'Forearm' } },
  { id: 'wrist', region: 'upper', name: { fr: 'Poignet', en: 'Wrist' } },
  { id: 'hand', region: 'upper', name: { fr: 'Main', en: 'Hand' } },
  { id: 'hip', region: 'lower', name: { fr: 'Bassin et hanche', en: 'Pelvis and hip' } },
  { id: 'knee', region: 'lower', name: { fr: 'Genou', en: 'Knee' } },
  { id: 'ankle', region: 'lower', name: { fr: 'Cheville', en: 'Ankle' } },
  { id: 'foot', region: 'lower', name: { fr: 'Pied et calcanéum', en: 'Foot and calcaneus' } },
  { id: 'cspine', region: 'spine', name: { fr: 'Rachis cervical', en: 'Cervical spine' } },
  { id: 'lspine', region: 'spine', name: { fr: 'Rachis lombaire', en: 'Lumbar spine' } },
  { id: 'skull', region: 'head', name: { fr: 'Crâne et sinus', en: 'Skull and sinuses' } }
];

export const partById = Object.fromEntries(parts.map((p) => [p.id, p])) as Record<Part['id'], Part>;
