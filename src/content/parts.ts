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
  { id: 'ribs', region: 'trunk', name: { fr: 'Gril costal et sternum', en: 'Ribs and sternum' } },
  { id: 'abdomen', region: 'trunk', name: { fr: 'Abdomen (ASP)', en: 'Abdomen (KUB)' } },
  { id: 'shoulder', region: 'upper', name: { fr: 'Épaule et clavicule', en: 'Shoulder and clavicle' } },
  { id: 'arm', region: 'upper', name: { fr: 'Bras (humérus)', en: 'Arm (humerus)' } },
  { id: 'elbow', region: 'upper', name: { fr: 'Coude', en: 'Elbow' } },
  { id: 'forearm', region: 'upper', name: { fr: 'Avant-bras', en: 'Forearm' } },
  { id: 'wrist', region: 'upper', name: { fr: 'Poignet', en: 'Wrist' } },
  { id: 'hand', region: 'upper', name: { fr: 'Main', en: 'Hand' } },
  { id: 'hip', region: 'lower', name: { fr: 'Bassin et hanche', en: 'Pelvis and hip' } },
  { id: 'thigh', region: 'lower', name: { fr: 'Cuisse (fémur)', en: 'Thigh (femur)' } },
  { id: 'knee', region: 'lower', name: { fr: 'Genou', en: 'Knee' } },
  { id: 'leg', region: 'lower', name: { fr: 'Jambe (tibia et fibula)', en: 'Leg (tibia and fibula)' } },
  { id: 'ankle', region: 'lower', name: { fr: 'Cheville', en: 'Ankle' } },
  { id: 'foot', region: 'lower', name: { fr: 'Pied et calcanéum', en: 'Foot and calcaneus' } },
  { id: 'cspine', region: 'spine', name: { fr: 'Rachis cervical', en: 'Cervical spine' } },
  { id: 'tspine', region: 'spine', name: { fr: 'Rachis dorsal', en: 'Thoracic spine' } },
  { id: 'lspine', region: 'spine', name: { fr: 'Rachis lombaire et sacrum', en: 'Lumbar spine and sacrum' } },
  { id: 'skull', region: 'head', name: { fr: 'Crâne, face et sinus', en: 'Skull, face and sinuses' } }
];

export const partById = Object.fromEntries(parts.map((p) => [p.id, p])) as Record<Part['id'], Part>;
