import type { L } from './types';

/**
 * Real reference radiographs, one per incidence, shown beside the success criteria.
 *
 * Each image is a real, anonymised radiograph of that exact projection, performed correctly, taken
 * from Wikimedia Commons under a free licence (CC0, public domain or CC BY / CC BY-SA). The files are
 * resized grayscale WebP copies kept with the private assets (`refs/` in the assets repository,
 * served from `/refs/`). They keep their own licence: RADKIT's licence does not apply to them.
 *
 * `proposed` images are only shown to the admin (incidence page + admin review page) until approved.
 * Incidences with no image that clearly meets its criteria are listed in `skipped` instead.
 */
export type RefStatus = 'proposed' | 'approved';

export interface RefImage {
  id: string;
  status: RefStatus;
  /** Incidence name, kept here so the public licence page needs no protected content. */
  label: L;
  /** Served path of the processed image. */
  src: string;
  w: number;
  h: number;
  /** File name on Wikimedia Commons. */
  title: string;
  author: string;
  licence: string;
  licenceUrl: string;
  sourceUrl: string;
  /** What was changed from the original (resized, cropped…), for the attribution. */
  changes: L;
  /** Why this image was chosen: how it meets the criteria. Shown on the admin review page. */
  verdict: L;
  /** Optional remark shown under the image (e.g. a small deviation from the ideal). */
  note?: L;
}

export interface SkippedRef {
  id: string;
  label: L;
  reason: L;
}

export const LICENCES = {
  cc0: { licence: 'CC0 1.0', licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  pd: { licence: 'Public domain', licenceUrl: 'https://creativecommons.org/publicdomain/mark/1.0/' },
  'cc-by-3.0': { licence: 'CC BY 3.0', licenceUrl: 'https://creativecommons.org/licenses/by/3.0/' },
  'cc-by-4.0': { licence: 'CC BY 4.0', licenceUrl: 'https://creativecommons.org/licenses/by/4.0/' },
  'cc-by-sa-3.0': { licence: 'CC BY-SA 3.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  'cc-by-sa-4.0': { licence: 'CC BY-SA 4.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' }
} as const;

interface Raw {
  id: string;
  status: RefStatus;
  label: L;
  w: number;
  h: number;
  title: string;
  author: string;
  lic: keyof typeof LICENCES;
  cropped: boolean;
  verdict: L;
  note?: L;
}

const RESIZED: L = { fr: 'converti en niveaux de gris et redimensionné', en: 'converted to grayscale and resized' };
const CROPPED: L = { fr: 'recadré, converti en niveaux de gris et redimensionné', en: 'cropped, converted to grayscale and resized' };

// Edit `status` to approve an image.
// prettier-ignore
const RAW: Raw[] = [
  // REFS:START
  { id: 'chest-pa', status: 'approved', label: { fr: 'Thorax de face (PA debout)', en: 'Chest PA (erect)' }, w: 1224, h: 1400,
    title: 'Normal_posteroanterior_(PA)_chest_radiograph_(X-ray).jpg', author: 'Mikael Häggström, M.D.', lic: 'cc0', cropped: false,
    verdict: { fr: 'Apex aux culs-de-sac inclus ; extrémités internes des clavicules équidistantes des épineuses ; omoplates dégagées des champs pulmonaires.', en: 'Apices to costophrenic angles included; medial clavicle ends equidistant from the spinous processes; scapulae clear of the lung fields.' } },
  { id: 'chest-lat', status: 'approved', label: { fr: 'Thorax de profil (gauche)', en: 'Chest lateral (left)' }, w: 1010, h: 1400,
    title: 'Normal_lateral_chest_radiograph_(X-ray).jpg', author: 'Mikael Häggström, M.D.', lic: 'cc0', cropped: false,
    verdict: { fr: 'Profil strict : arcs postérieurs des côtes superposés, poumons entiers des apex aux culs-de-sac.', en: 'True lateral: posterior rib arcs superimposed, whole lungs from apices to costophrenic angles.' },
    note: { fr: 'Les bras se projettent un peu sur le haut du médiastin antérieur.', en: 'The arms project slightly over the upper anterior mediastinum.' } },
  { id: 'ankle-ap', status: 'approved', label: { fr: 'Cheville de face (mortaise, RI 15–20°)', en: 'Ankle AP mortise (15–20° internal rotation)' }, w: 716, h: 1400,
    title: 'X-ray_of_normal_ankle_-_15_degrees_internal_rotation.jpg', author: 'Mikael Häggström, M.D.', lic: 'cc0', cropped: false,
    verdict: { fr: 'Face en rotation interne (mortaise) : interligne tibio-talien ouvert sur toute sa longueur, malléoles dégagées.', en: 'Internal-rotation (mortise) AP: tibiotalar joint space open all round, malleoli clear.' } },
  { id: 'elbow-ap', status: 'approved', label: { fr: 'Coude de face', en: 'Elbow AP' }, w: 849, h: 1138,
    title: 'X-ray_of_normal_elbow_by_anteroposterior_projection.jpg', author: 'Mikael Häggström, M.D.', lic: 'cc0', cropped: false,
    verdict: { fr: 'Coude en extension, interligne huméro-radial et huméro-ulnaire ouverts, épicondyles de profil.', en: 'Elbow extended, radiocapitellar and ulnohumeral joints open, epicondyles in profile.' } },
  { id: 'elbow-lat', status: 'approved', label: { fr: 'Coude de profil', en: 'Elbow lateral' }, w: 1086, h: 1103,
    title: 'X-ray_of_normal_elbow_by_lateral_projection.jpg', author: 'Mikael Häggström, M.D.', lic: 'cc0', cropped: false,
    verdict: { fr: 'Coude fléchi à 90°, condyles huméraux superposés (cercles concentriques), olécrane de profil.', en: 'Elbow flexed 90°, humeral condyles superimposed (concentric circles), olecranon in profile.' } },
  { id: 'foot-dp', status: 'approved', label: { fr: 'Pied de face (dorso-plantaire)', en: 'Foot DP (AP)' }, w: 611, h: 1400,
    title: 'X-ray_of_normal_right_foot_by_dorsoplantar_projection.jpg', author: 'Mikael Häggström, M.D.', lic: 'cc0', cropped: false,
    verdict: { fr: 'Avant-pied et tarse inclus, métatarsiens peu superposés, interlignes tarso-métatarsiens visibles.', en: 'Forefoot and tarsus included, little metatarsal overlap, tarsometatarsal joints visible.' } },
  { id: 'foot-oblique', status: 'approved', label: { fr: 'Pied de 3/4 (oblique interne)', en: 'Foot oblique (medial)' }, w: 743, h: 1400,
    title: 'X-ray_of_normal_right_foot_by_oblique_projection.jpg', author: 'Mikael Häggström, M.D.', lic: 'cc0', cropped: false,
    verdict: { fr: 'Oblique interne : métatarsiens 3 à 5 dégagés, interligne cuboïdo-métatarsien ouvert.', en: 'Medial oblique: metatarsals 3 to 5 separated, cuboid–metatarsal joints open.' },
    note: { fr: 'Le talon est coupé en bas du cliché.', en: 'The heel is cut off at the bottom of the image.' } },
  { id: 'foot-lat', status: 'approved', label: { fr: 'Pied de profil', en: 'Foot lateral' }, w: 1400, h: 631,
    title: 'X-ray_of_normal_right_foot_by_lateral_projection.jpg', author: 'Mikael Häggström, M.D.', lic: 'cc0', cropped: true,
    verdict: { fr: 'Profil : dôme du talus et articulation sous-talienne visibles, métatarsiens superposés, calcanéum entier.', en: 'Lateral: talar dome and subtalar joint visible, metatarsals superimposed, whole calcaneus.' } },
  { id: 'hand-pa', status: 'approved', label: { fr: 'Main de face', en: 'Hand PA' }, w: 986, h: 1400,
    title: 'X-ray_of_normal_hand_by_dorsoplantar_projection.jpg', author: 'Mikael Häggström, M.D.', lic: 'cc0', cropped: false,
    verdict: { fr: 'Doigts écartés, interlignes métacarpo-phalangiens et interphalangiens ouverts, sans rotation.', en: 'Fingers spread, MCP and IP joints open, no rotation.' } },
  { id: 'hand-oblique', status: 'approved', label: { fr: 'Main de 3/4', en: 'Hand oblique (PA oblique)' }, w: 669, h: 1400,
    title: 'X-ray_of_normal_hand_by_oblique_projection.jpg', author: 'Mikael Häggström, M.D.', lic: 'cc0', cropped: false,
    verdict: { fr: 'Oblique à 45° : métacarpiens peu superposés, interlignes ouverts.', en: '45° oblique: little metacarpal overlap, joints open.' } },
  { id: 'hand-lat', status: 'approved', label: { fr: 'Main de profil', en: 'Hand lateral' }, w: 452, h: 1400,
    title: 'X-ray_of_normal_hand_by_lateral_projection.jpg', author: 'Mikael Häggström, M.D.', lic: 'cc0', cropped: false,
    verdict: { fr: 'Métacarpiens superposés, radius et ulna superposés, pouce dégagé en avant.', en: 'Metacarpals superimposed, radius and ulna superimposed, thumb free in front.' } },
  { id: 'wrist-pa', status: 'approved', label: { fr: 'Poignet de face', en: 'Wrist PA' }, w: 690, h: 1273,
    title: 'X-ray_of_normal_wrist_by_dorsoplantar_projection.jpg', author: 'Mikael Häggström, M.D.', lic: 'cc0', cropped: true,
    verdict: { fr: 'Radius, ulna, carpe et bases des métacarpiens inclus ; styloïde ulnaire de profil ; interlignes du carpe visibles.', en: 'Distal radius and ulna, carpus and metacarpal bases included; ulnar styloid in profile; intercarpal spaces visible.' } },
  { id: 'wrist-lat', status: 'approved', label: { fr: 'Poignet de profil', en: 'Wrist lateral' }, w: 559, h: 1053,
    title: 'X-ray_of_normal_wrist_by_lateral_projection.jpg', author: 'Mikael Häggström, M.D.', lic: 'cc0', cropped: true,
    verdict: { fr: 'Radius et ulna superposés, métacarpiens superposés, radius–lunatum–capitatum alignés.', en: 'Radius and ulna superimposed, metacarpals superimposed, radius–lunate–capitate aligned.' } },
  { id: 'knee-ap', status: 'approved', label: { fr: 'Genou de face', en: 'Knee AP' }, w: 781, h: 1400,
    title: 'X-ray_of_a_normal_knee_by_anteroposterior_projection.jpg', author: 'Mikael Häggström, M.D.', lic: 'cc0', cropped: false,
    verdict: { fr: 'Interligne fémoro-tibial ouvert, condyles symétriques, épines tibiales centrées, tête fibulaire légèrement recouverte.', en: 'Femorotibial joint open, symmetrical condyles, tibial spines centred, fibular head slightly overlapped.' } },
  { id: 'knee-lat', status: 'approved', label: { fr: 'Genou de profil', en: 'Knee lateral' }, w: 818, h: 1400,
    title: 'X-ray_of_a_normal_knee_by_lateral_projection.jpg', author: 'Mikael Häggström, M.D.', lic: 'cc0', cropped: false,
    verdict: { fr: 'Bords postérieurs des condyles superposés, rotule de profil avec interligne fémoro-patellaire ouvert.', en: 'Posterior condylar borders superimposed, patella in profile with the patellofemoral joint open.' } },
  { id: 'thumb-lat', status: 'approved', label: { fr: 'Pouce de profil', en: 'Thumb lateral' }, w: 752, h: 1400,
    title: 'X-ray_of_the_thumb_of_an_18_year_old_male_-_lateral.jpg', author: 'Staff at the Department of Radiology, UC San Diego Health (bonepit.com)', lic: 'pd', cropped: false,
    verdict: { fr: 'Pouce de profil strict, ongle de profil, trapèze et base du 1er métacarpien visibles.', en: 'Thumb in true lateral, nail in profile, trapezium and 1st metacarpal base visible.' } },
  { id: 'cspine-ap', status: 'approved', label: { fr: 'Rachis cervical de face', en: 'Cervical spine AP' }, w: 896, h: 1400,
    title: 'X-ray_of_the_cervical_spine_of_a_20_year_old_male_-_anteroposterior.jpg', author: 'Staff at the Department of Radiology, UC San Diego Health (bonepit.com)', lic: 'pd', cropped: false,
    verdict: { fr: 'C3 à T2 visibles, épineuses sur la ligne médiane, pédicules symétriques, mandibule projetée sur l\'occiput.', en: 'C3 to T2 visible, spinous processes midline, symmetrical pedicles, mandible over the occiput.' } },
  { id: 'cspine-odontoid', status: 'approved', label: { fr: 'C1–C2 bouche ouverte', en: 'Open-mouth odontoid (C1–C2)' }, w: 1390, h: 1204,
    title: 'X-ray_of_the_cervical_spine_of_a_20_year_old_male_-_odontoid.jpg', author: 'Staff at the Department of Radiology, UC San Diego Health (bonepit.com)', lic: 'pd', cropped: false,
    verdict: { fr: 'Dent et masses latérales de C1–C2 visibles, articulations C1–C2 ouvertes et symétriques.', en: 'Dens and C1–C2 lateral masses visible, C1–C2 joints open and symmetrical.' },
    note: { fr: 'La pointe de la dent touche la base du crâne : à vérifier.', en: 'The dens tip touches the skull base: please check.' } },
  { id: 'shoulder-y', status: 'approved', label: { fr: 'Profil de Lamy (profil d’omoplate)', en: 'Scapular Y view (Lamy lateral)' }, w: 536, h: 892,
    title: 'Y_CR_shoulder.jpg', author: 'RSatUSZ, Universitätsspital Zürich', lic: 'cc-by-sa-4.0', cropped: false,
    verdict: { fr: 'Corps de l\'omoplate de profil, branches du Y symétriques, tête humérale centrée sur le Y.', en: 'Scapular body in profile, symmetrical arms of the Y, humeral head centred on the Y.' } },
  { id: 'sinus-blondeau', status: 'approved', label: { fr: 'Incidence de Blondeau (nez-menton-plaque)', en: 'Blondeau / Waters (occipitomental)' }, w: 1096, h: 870,
    title: 'Paranasal_sinuses_radiograph_occipitomental_projection.jpg', author: 'Ptrump16', lic: 'cc-by-sa-4.0', cropped: false,
    verdict: { fr: 'Rochers projetés sous le plancher des sinus maxillaires, sinus maxillaires dégagés, pas de rotation.', en: 'Petrous ridges below the maxillary sinus floors, maxillary sinuses clear, no rotation.' } },
  // REFS:END
];

// prettier-ignore
export const skipped: SkippedRef[] = [
  // SKIPPED:START
  { id: 'chest-ap-bed', label: { fr: 'Thorax de face au lit (AP)', en: 'Chest AP (bedside / supine)' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'abdomen-ap', label: { fr: 'ASP de face couché', en: 'Abdomen AP supine (KUB)' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'abdomen-erect', label: { fr: 'ASP de face debout', en: 'Abdomen AP erect' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'ribs-ap', label: { fr: 'Gril costal de face', en: 'Ribs AP' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'ribs-oblique', label: { fr: 'Gril costal en oblique', en: 'Ribs oblique' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'sternum-lat', label: { fr: 'Sternum de profil', en: 'Sternum lateral' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'chest-lordotic', label: { fr: 'Apicogramme (thorax en lordose)', en: 'Apical lordotic chest' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'abdomen-decubitus', label: { fr: 'ASP en décubitus latéral gauche (rayon horizontal)', en: 'Abdomen left lateral decubitus' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'wrist-scaphoid', label: { fr: 'Scaphoïde (face en inclinaison ulnaire)', en: 'Scaphoid (PA ulnar deviation)' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'forearm-ap', label: { fr: 'Avant-bras de face', en: 'Forearm AP' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'forearm-lat', label: { fr: 'Avant-bras de profil', en: 'Forearm lateral' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'shoulder-ap', label: { fr: 'Épaule de face (rotation neutre)', en: 'Shoulder AP (neutral rotation)' }, reason: { fr: 'Seules images libres : un Grashey (autre incidence) et une face annotée (trait dessiné sur l\'image).', en: 'Only free images: a Grashey view (a different projection) and an AP with a line drawn on it.' } },
  { id: 'clavicle-ap', label: { fr: 'Clavicule de face', en: 'Clavicle AP' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'thumb-ap', label: { fr: 'Pouce de face', en: 'Thumb AP' }, reason: { fr: 'Seul un pouce de face en PA a été trouvé, pas en AP.', en: 'Only a PA thumb was found, not an AP.' } },
  { id: 'wrist-tunnel', label: { fr: 'Défilé du canal carpien', en: 'Carpal tunnel (tangential)' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'elbow-radial-head', label: { fr: 'Coude — tête radiale (Greenspan)', en: 'Elbow — radial head (Coyle / Greenspan)' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'humerus-ap', label: { fr: 'Humérus de face', en: 'Humerus AP' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'humerus-lat', label: { fr: 'Humérus de profil', en: 'Humerus lateral' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'shoulder-axillary', label: { fr: 'Épaule — profil axillaire', en: 'Shoulder — axillary view' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'ac-joints', label: { fr: 'Articulations acromio-claviculaires (face comparative)', en: 'Acromioclavicular joints (bilateral AP)' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'clavicle-axial', label: { fr: 'Clavicule — incidence ascendante', en: 'Clavicle — AP axial' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'calcaneus-axial', label: { fr: 'Calcanéum rétro-tibial (axial)', en: 'Calcaneus axial (plantodorsal)' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'ankle-lat', label: { fr: 'Cheville de profil', en: 'Ankle lateral' }, reason: { fr: 'Une image jugée imparfaite par son auteur, l\'autre montre une fracture.', en: 'One image is called suboptimal by its uploader; the other shows a fracture.' } },
  { id: 'knee-skyline', label: { fr: 'Défilé fémoro-patellaire (Merchant)', en: 'Patellofemoral axial (Merchant skyline)' }, reason: { fr: 'La seule image montre un seul genou très recadré, technique (Merchant) invérifiable.', en: 'The only image is one tightly cropped knee; the Merchant technique can\'t be checked.' } },
  { id: 'knee-schuss', label: { fr: 'Genoux en Schuss (PA en charge, flexion 30°)', en: 'Schuss view (PA weight-bearing, 30° flexion)' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'pelvis-ap', label: { fr: 'Bassin de face', en: 'Pelvis AP' }, reason: { fr: 'Sur les 3 bassins, les petits trochanters sont bien visibles (pas de rotation interne des pieds).', en: 'In all 3 pelvises the lesser trochanters are clearly visible (feet not internally rotated).' } },
  { id: 'hip-ap', label: { fr: 'Hanche de face', en: 'Hip AP' }, reason: { fr: 'Petit trochanter bien visible sur les 2 images (rotation interne insuffisante).', en: 'Lesser trochanter clearly visible on both images (not enough internal rotation).' } },
  { id: 'hip-lauenstein', label: { fr: 'Hanche de profil (Lauenstein)', en: 'Hip frog-leg lateral (Lauenstein)' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'hip-lequesne', label: { fr: 'Faux profil de Lequesne', en: 'Lequesne false profile' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'femur-ap', label: { fr: 'Fémur de face', en: 'Femur AP' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'femur-lat', label: { fr: 'Fémur de profil', en: 'Femur lateral' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'leg-ap', label: { fr: 'Jambe de face', en: 'Tibia and fibula AP' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'leg-lat', label: { fr: 'Jambe de profil', en: 'Tibia and fibula lateral' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'knee-notch', label: { fr: 'Genou — échancrure intercondylienne (tunnel)', en: 'Knee — intercondylar notch (tunnel)' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'foot-lat-wb', label: { fr: 'Pied de profil en charge', en: 'Foot lateral (weight-bearing)' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'sacroiliac', label: { fr: 'Articulations sacro-iliaques', en: 'Sacroiliac joints' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'hip-crosstable', label: { fr: 'Hanche — profil chirurgical (rayon horizontal)', en: 'Hip — cross-table lateral' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'cspine-lat', label: { fr: 'Rachis cervical de profil', en: 'Cervical spine lateral' }, reason: { fr: 'Les épaules masquent la jonction C7–T1 sur les 2 images.', en: 'The shoulders hide the C7–T1 junction on both images.' } },
  { id: 'lspine-ap', label: { fr: 'Rachis lombaire de face', en: 'Lumbar spine AP' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'lspine-lat', label: { fr: 'Rachis lombaire de profil', en: 'Lumbar spine lateral' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'cspine-oblique', label: { fr: 'Rachis cervical de 3/4', en: 'Cervical spine oblique' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'cspine-dynamic', label: { fr: 'Rachis cervical — profils dynamiques', en: 'Cervical spine — flexion and extension' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'cspine-swimmer', label: { fr: 'Charnière cervico-thoracique (profil du nageur)', en: 'Cervicothoracic swimmer’s lateral' }, reason: { fr: 'C7–T1 illisibles sur la seule image trouvée.', en: 'C7–T1 not readable on the only image found.' } },
  { id: 'tspine-ap', label: { fr: 'Rachis dorsal de face', en: 'Thoracic spine AP' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'tspine-lat', label: { fr: 'Rachis dorsal de profil', en: 'Thoracic spine lateral' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'lspine-oblique', label: { fr: 'Rachis lombaire de 3/4', en: 'Lumbar spine oblique' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'l5s1-lat', label: { fr: 'Charnière lombo-sacrée de profil (L5–S1)', en: 'Lumbosacral junction lateral (L5–S1)' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'sacrum-lat', label: { fr: 'Sacrum et coccyx de profil', en: 'Sacrum and coccyx lateral' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'skull-pa', label: { fr: 'Crâne de face (PA)', en: 'Skull PA' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'skull-lat', label: { fr: 'Crâne de profil', en: 'Skull lateral' }, reason: { fr: 'Branches mandibulaires dédoublées (légère rotation), selle turcique peu lisible.', en: 'Doubled mandibular rami (slight rotation), sella turcica unclear.' } },
  { id: 'skull-hirtz', label: { fr: 'Incidence de Hirtz (axiale)', en: 'Submentovertex (Hirtz)' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'skull-towne', label: { fr: 'Crâne — incidence de Worms (Towne)', en: 'Skull — Towne view (AP axial)' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'nasal-lat', label: { fr: 'Os propres du nez de profil', en: 'Nasal bones lateral' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  { id: 'mandible-pa', label: { fr: 'Mandibule de face (PA)', en: 'Mandible PA' }, reason: { fr: 'Aucune image sous licence libre montrant clairement les critères.', en: 'No freely licensed image clearly showing the criteria.' } },
  // SKIPPED:END
];

export const allReferences: RefImage[] = RAW.map(({ lic, cropped, title, ...r }) => ({
  ...r,
  title,
  src: `/refs/${r.id}.webp`,
  ...LICENCES[lic],
  sourceUrl: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(title)}`,
  changes: cropped ? CROPPED : RESIZED
}));

const byId: Record<string, RefImage> = Object.fromEntries(allReferences.map((r) => [r.id, r]));

/** The reference image of an incidence: approved ones for everyone, proposed ones only for the admin. */
export const referenceFor = (id: string, admin = false): RefImage | undefined => {
  const r = byId[id];
  return r && (r.status === 'approved' || admin) ? r : undefined;
};
