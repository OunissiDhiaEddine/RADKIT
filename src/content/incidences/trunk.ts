import type { Incidence } from '../types';
import { t } from '../t';

export const trunk: Incidence[] = [
  {
    id: 'chest-pa',
    part: 'chest',
    name: t('Thorax de face (PA debout)', 'Chest PA (erect)'),
    projection: t('PA', 'PA'),
    aka: ['poumons', 'lungs', 'CXR', 'radio pulmonaire', 'RP', 'thorax face'],
    description: t(
      "Radiographie thoracique de référence : poumons, cœur, médiastin, hiles, plèvre, coupoles diaphragmatiques et cage thoracique. L'incidence postéro-antérieure limite l'agrandissement du cœur et permet de dégager les omoplates des champs pulmonaires.",
      'The reference chest radiograph: lungs, heart, mediastinum, hila, pleura, diaphragm and bony thorax. The postero-anterior direction limits cardiac magnification and allows the scapulae to be cleared from the lung fields.'
    ),
    positioning: [
      t('Patient debout, face au détecteur, menton relevé et posé au-dessus du bord supérieur du détecteur.', 'Patient standing facing the detector, chin raised and resting above the top edge of the detector.'),
      t('Plan sagittal médian centré et perpendiculaire au détecteur, sans rotation ; poids réparti sur les deux pieds.', 'Midsagittal plane centred and perpendicular to the detector, no rotation; weight evenly on both feet.'),
      t('Dos des mains sur les hanches, coudes et épaules enroulés vers l’avant contre le détecteur pour dégager les omoplates.', 'Backs of the hands on the hips, elbows and shoulders rolled forward against the detector to move the scapulae out of the lung fields.'),
      t('Épaules abaissées pour projeter les clavicules sous les apex.', 'Shoulders depressed to bring the clavicles below the lung apices.'),
      t('Bord supérieur du détecteur environ 5 cm au-dessus des épaules.', 'Top of the detector about 5 cm above the shoulders.'),
      t('Retirer bijoux, collier, soutien-gorge et tout objet métallique ; attacher les cheveux longs.', 'Remove jewellery, necklace, bra and any metal objects; tie long hair up.')
    ],
    centralRay: [
      t('Horizontal, perpendiculaire au détecteur.', 'Horizontal, perpendicular to the detector.'),
      t('Centré sur le plan sagittal médian, au niveau de T7 (pointe des omoplates, environ 18 à 20 cm sous la vertèbre proéminente C7).', 'Centred on the midsagittal plane at the level of T7 (inferior angles of the scapulae, about 18 to 20 cm below the vertebra prominens C7).')
    ],
    collimation: t('Latéralement aux bords cutanés ; en haut 5 cm au-dessus des apex ; en bas sous les culs-de-sac costo-diaphragmatiques.', 'Laterally to the skin margins; superiorly 5 cm above the apices; inferiorly below the costophrenic angles.'),
    criteria: [
      t('Poumons entiers, des apex aux culs-de-sac costo-diaphragmatiques.', 'Whole lungs, from the apices to the costophrenic angles.'),
      t('Pas de rotation : extrémités internes des clavicules à égale distance des épineuses.', 'No rotation: medial ends of the clavicles equidistant from the spinous processes.'),
      t('Omoplates hors des champs pulmonaires.', 'Scapulae projected outside the lung fields.'),
      t('Bonne inspiration : au moins 10 arcs costaux postérieurs visibles au-dessus de la coupole droite.', 'Good inspiration: at least 10 posterior ribs visible above the right hemidiaphragm.'),
      t('Vaisseaux visibles derrière le cœur, vertèbres thoraciques devinées à travers la silhouette cardiaque.', 'Vessels visible behind the heart, thoracic vertebrae faintly seen through the cardiac shadow.')
    ],
    pathologies: [
      t('Pneumopathie (foyer de condensation alvéolaire)', 'Pneumonia (alveolar consolidation)'),
      t('Épanchement pleural', 'Pleural effusion'),
      t('Pneumothorax', 'Pneumothorax'),
      t('Cardiomégalie (index cardio-thoracique > 0,5)', 'Cardiomegaly (cardiothoracic ratio > 0.5)'),
      t('Œdème pulmonaire, insuffisance cardiaque', 'Pulmonary oedema, heart failure'),
      t('Nodule ou masse (cancer, métastases)', 'Nodule or mass (cancer, metastases)'),
      t('Tuberculose (infiltrat ou caverne des sommets, miliaire)', 'Tuberculosis (apical infiltrate or cavity, miliary pattern)'),
      t('Atélectasie, distension (BPCO, emphysème)', 'Atelectasis, hyperinflation (COPD, emphysema)'),
      t('Élargissement du médiastin, fractures de côtes', 'Mediastinal widening, rib fractures')
    ],
    exposure: {
      kv: [110, 125],
      mas: [1, 3],
      sid: 180,
      grid: true,
      detector: '35 × 43 cm',
      orientation: 'portrait',
      aec: t('Cellules latérales (champs pulmonaires)', 'Two lateral chambers (lung fields)'),
      breathing: t('Inspiration profonde bloquée (2e inspiration)', 'Deep inspiration, held (on the second breath)'),
      note: t('Détecteur en paysage chez les patients larges (bréviligne).', 'Landscape detector for broad-chested patients.')
    },
    tips: [
      t('Vérifier l’absence de grossesse chez la femme en âge de procréer.', 'Check pregnancy status in women of childbearing age.'),
      t('Cliché en expiration uniquement sur demande médicale (petit pneumothorax).', 'Expiration image only on medical request (small pneumothorax).'),
      t('Patient ne tenant pas debout : face assise ou couchée (voir AP au lit).', 'Patient unable to stand: seated PA or supine AP (see bedside AP).')
    ]
  },
  {
    id: 'chest-lat',
    part: 'chest',
    name: t('Thorax de profil (gauche)', 'Chest lateral (left)'),
    projection: t('Profil', 'Lateral'),
    aka: ['profil gauche', 'left lateral', 'thorax profil'],
    description: t(
      'Complète la face : localise une lésion (lobe, segment), explore les espaces rétro-cardiaque et rétro-sternal, les culs-de-sac postérieurs (petits épanchements) et le rachis thoracique.',
      'Complements the PA view: localises a lesion (lobe, segment), shows the retrocardiac and retrosternal spaces, the posterior costophrenic angles (small effusions) and the thoracic spine.'
    ),
    positioning: [
      t('Patient debout, côté gauche contre le détecteur (côté droit uniquement si demandé pour une lésion droite).', 'Patient standing with the left side against the detector (right side only when requested for a right-sided lesion).'),
      t('Bras levés au-dessus de la tête, avant-bras croisés ou mains tenant la poignée.', 'Arms raised above the head, forearms crossed or hands holding the support bar.'),
      t('Plan sagittal médian parallèle et plan frontal (coronal) médian perpendiculaire au détecteur, sans rotation ni inclinaison.', 'Midsagittal plane parallel and midcoronal plane perpendicular to the detector, with no rotation or tilt.'),
      t('Menton relevé ; bord supérieur du détecteur 5 cm au-dessus des épaules.', 'Chin raised; top of the detector 5 cm above the shoulders.')
    ],
    centralRay: [
      t('Horizontal, perpendiculaire au détecteur.', 'Horizontal, perpendicular to the detector.'),
      t('Centré sur le plan frontal médian au niveau de T7 (environ 8 à 10 cm sous la fourchette sternale).', 'Centred on the midcoronal plane at the level of T7 (about 8 to 10 cm below the jugular notch).')
    ],
    collimation: t('Du sternum en avant au rachis en arrière ; des apex aux culs-de-sac postérieurs.', 'From the sternum anteriorly to the spine posteriorly; from the apices to the posterior costophrenic angles.'),
    criteria: [
      t('Arcs costaux postérieurs droits et gauches presque superposés (écart de moins de 1 cm).', 'Right and left posterior ribs nearly superimposed (less than 1 cm apart).'),
      t('Bras hors des apex ; sternum vu de profil.', 'Arms clear of the apices; sternum seen in profile.'),
      t('Culs-de-sac costo-diaphragmatiques postérieurs inclus.', 'Posterior costophrenic angles included.'),
      t('Rachis thoracique de profil, espaces intervertébraux visibles.', 'Thoracic spine in profile with visible disc spaces.')
    ],
    pathologies: [
      t('Localisation d’une opacité vue de face (lobe, segment)', 'Localisation of an opacity seen on the PA (lobe, segment)'),
      t('Petit épanchement pleural (cul-de-sac postérieur émoussé)', 'Small pleural effusion (blunted posterior costophrenic angle)'),
      t('Lésion rétro-cardiaque ou rétro-sternale', 'Retrocardiac or retrosternal lesion'),
      t('Masse médiastinale antérieure ou postérieure', 'Anterior or posterior mediastinal mass'),
      t('Hernie hiatale', 'Hiatal hernia'),
      t('Tassement vertébral thoracique, fracture du sternum', 'Thoracic vertebral compression, sternal fracture')
    ],
    exposure: {
      kv: [110, 125],
      mas: [3, 6],
      sid: 180,
      grid: true,
      detector: '35 × 43 cm',
      orientation: 'portrait',
      aec: t('Cellule centrale', 'Central chamber'),
      breathing: t('Inspiration profonde bloquée', 'Deep inspiration, held')
    }
  },
  {
    id: 'chest-ap-bed',
    part: 'chest',
    name: t('Thorax de face au lit (AP)', 'Chest AP (bedside / supine)'),
    projection: t('AP', 'AP'),
    aka: ['thorax couché', 'thorax au lit', 'portable', 'mobile', 'réanimation', 'ICU', 'semi-assis'],
    description: t(
      'Réalisé quand le patient ne peut pas se lever : réanimation, polytraumatisé, patient alité. Le cœur est agrandi et les niveaux liquides ou l’air libre sont moins visibles qu’en position debout. Sert aussi au contrôle des sondes, cathéters et drains.',
      'Used when the patient cannot stand: intensive care, major trauma, bedridden patients. The heart is magnified and fluid levels or free air are less visible than when erect. Also used to check tubes, lines and drains.'
    ),
    positioning: [
      t('Patient en décubitus dorsal, ou semi-assis le plus droit possible (préférable pour les épanchements).', 'Patient supine, or semi-erect as upright as possible (preferred for effusions).'),
      t('Détecteur glissé sous le thorax, bord supérieur 5 cm au-dessus des épaules, plan sagittal médian centré, sans rotation.', 'Detector placed under the thorax, top edge 5 cm above the shoulders, midsagittal plane centred, no rotation.'),
      t('Bras le long du corps en rotation interne, ou écartés du thorax si possible, pour dégager les omoplates.', 'Arms along the body in internal rotation, or moved away from the thorax when possible, to clear the scapulae.'),
      t('Écarter du champ les électrodes, câbles et tubulures quand c’est sans risque.', 'Move ECG leads, cables and tubing out of the field when it is safe to do so.')
    ],
    centralRay: [
      t('Perpendiculaire au sternum : incliné d’environ 3 à 5° vers les pieds (caudal) pour éviter que les clavicules ne masquent les apex.', 'Perpendicular to the sternum: angled about 3 to 5° caudally so that the clavicles do not hide the apices.'),
      t('Centré sur la ligne médiane à hauteur de T7, environ 8 à 10 cm sous la fourchette sternale.', 'Centred on the midline at T7, about 8 to 10 cm below the jugular notch.')
    ],
    collimation: t('Des apex aux coupoles, bords cutanés latéraux.', 'From the apices to the diaphragm, lateral skin margins.'),
    criteria: [
      t('Poumons entiers et pas de rotation (clavicules symétriques).', 'Whole lungs and no rotation (symmetrical clavicles).'),
      t('Clavicules au-dessus des apex, non projetées dans les champs pulmonaires.', 'Clavicles above the apices, not projected over the lung fields.'),
      t('Sondes, cathéters et drains visibles sur toute leur longueur.', 'Tubes, lines and drains visible along their whole course.')
    ],
    pathologies: [
      t('Position de la sonde d’intubation, du cathéter central, de la sonde gastrique, des drains', 'Position of the endotracheal tube, central line, nasogastric tube and drains'),
      t('Pneumothorax (souvent antérieur en décubitus : signe du sillon profond)', 'Pneumothorax (often anterior when supine: deep sulcus sign)'),
      t('Épanchement pleural, hémothorax', 'Pleural effusion, haemothorax'),
      t('Œdème pulmonaire, SDRA', 'Pulmonary oedema, ARDS'),
      t('Atélectasie, pneumopathie d’inhalation', 'Atelectasis, aspiration pneumonia')
    ],
    exposure: {
      kv: [85, 100],
      mas: [1.6, 3.2],
      sid: [100, 120],
      grid: false,
      detector: '35 × 43 cm',
      breathing: t('Inspiration bloquée (ou en fin d’insufflation chez le patient ventilé)', 'Inspiration held (or at peak inflation in ventilated patients)'),
      note: t('Grille possible si le détecteur mobile en est équipé : bien la centrer et ne pas l’incliner.', 'A grid may be used if available on the mobile detector: keep it centred and untilted.')
    },
    tips: [
      t('Indiquer sur l’image « AP couché » ou « semi-assis » ainsi que l’heure.', 'Annotate the image “AP supine” or “semi-erect” and the time.'),
      t('Utiliser la plus grande distance foyer-détecteur possible.', 'Use the longest source-to-image distance possible.'),
      t('Radioprotection : tablier plombé, et personnel à 2 m minimum du tube pendant l’exposition.', 'Radiation protection: lead apron, and staff at least 2 m from the tube during exposure.')
    ]
  },
  {
    id: 'abdomen-ap',
    part: 'abdomen',
    name: t('ASP de face couché', 'Abdomen AP supine (KUB)'),
    projection: t('AP', 'AP'),
    aka: ['abdomen sans préparation', 'ASP', 'KUB', 'arbre urinaire', 'AUSP', 'plain abdomen'],
    description: t(
      'Vue d’ensemble de l’abdomen des coupoles diaphragmatiques à la symphyse pubienne : répartition des gaz digestifs, calcifications, corps étrangers radio-opaques, contours des parties molles (foie, reins, psoas). Largement remplacé par le scanner pour beaucoup d’indications.',
      'Overview of the abdomen from the diaphragm to the pubic symphysis: bowel gas pattern, calcifications, radio-opaque foreign bodies, soft-tissue outlines (liver, kidneys, psoas). Largely replaced by CT for many indications.'
    ),
    positioning: [
      t('Patient en décubitus dorsal, plan sagittal médian centré sur la table, sans rotation (épines iliaques antéro-supérieures à égale distance de la table).', 'Patient supine, midsagittal plane centred on the table, no rotation (anterior superior iliac spines equidistant from the table).'),
      t('Bras le long du corps, écartés de l’abdomen ; jambes allongées, coussin sous les genoux pour le confort.', 'Arms beside the body, away from the abdomen; legs extended, pad under the knees for comfort.'),
      t('Le champ doit inclure la symphyse pubienne en bas et les coupoles en haut.', 'The field must include the pubic symphysis inferiorly and the diaphragm superiorly.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré sur la ligne médiane à hauteur des crêtes iliaques (L4), en vérifiant que le bord inférieur du champ passe sous la symphyse.', 'Centred on the midline at the level of the iliac crests (L4), making sure the lower edge of the field is below the symphysis.'),
      t('Si les coupoles ne sont pas incluses (patient grand), ajouter un cliché centré sur l’abdomen supérieur.', 'If the diaphragm is not included (tall patient), add a second image of the upper abdomen.')
    ],
    collimation: t('Bords cutanés latéraux, des coupoles à la symphyse pubienne.', 'Lateral skin margins, from the diaphragm to the pubic symphysis.'),
    criteria: [
      t('Des coupoles à la symphyse (en un ou deux clichés).', 'From the diaphragm to the symphysis (in one or two images).'),
      t('Pas de rotation : ailes iliaques et trous obturés symétriques, épineuses sur la ligne médiane.', 'No rotation: symmetrical iliac wings and obturator foramina, spinous processes on the midline.'),
      t('Bords des psoas et contours rénaux visibles ; pas de flou cinétique.', 'Psoas margins and renal outlines visible; no motion blur.')
    ],
    pathologies: [
      t('Occlusion intestinale (anses dilatées)', 'Bowel obstruction (dilated loops)'),
      t('Lithiase urinaire (rein, uretère, vessie)', 'Urinary stones (kidney, ureter, bladder)'),
      t('Corps étranger ingéré ou intra-corporel (body packing)', 'Ingested or concealed foreign body (body packing)'),
      t('Volvulus du sigmoïde ou du cæcum, mégacôlon toxique', 'Sigmoid or caecal volvulus, toxic megacolon'),
      t('Stase stercorale (constipation)', 'Faecal loading (constipation)'),
      t('Calcifications anormales (vésiculaires, pancréatiques, vasculaires, anévrisme aortique)', 'Abnormal calcifications (gallbladder, pancreas, vessels, aortic aneurysm)')
    ],
    exposure: {
      kv: [75, 85],
      mas: [15, 30],
      sid: [100, 115],
      grid: true,
      detector: '35 × 43 cm',
      orientation: 'portrait',
      aec: t('Cellule centrale (ou deux cellules latérales)', 'Central chamber (or two lateral chambers)'),
      breathing: t('Expiration bloquée', 'Expiration, held')
    },
    tips: [
      t('Vérifier l’absence de grossesse chez la femme en âge de procréer.', 'Check pregnancy status in women of childbearing age.'),
      t('Pneumopéritoine suspecté : préférer le cliché debout ou le thorax de face debout centré sur les coupoles.', 'Suspected pneumoperitoneum: prefer the erect view or an erect chest PA centred on the diaphragm.')
    ]
  },
  {
    id: 'abdomen-erect',
    part: 'abdomen',
    name: t('ASP de face debout', 'Abdomen AP erect'),
    projection: t('AP', 'AP'),
    aka: ['ASP debout', 'niveaux hydro-aériques', 'pneumopéritoine', 'erect abdomen', 'air-fluid levels'],
    description: t(
      'Patient vertical pour mettre en évidence les niveaux hydro-aériques et l’air libre sous les coupoles diaphragmatiques.',
      'Patient upright to demonstrate air-fluid levels and free intraperitoneal air under the hemidiaphragms.'
    ),
    positioning: [
      t('Patient debout (ou assis), dos contre le détecteur, plan sagittal médian centré, sans rotation.', 'Patient standing (or seated), back against the detector, midsagittal plane centred, no rotation.'),
      t('Bras le long du corps, écartés de l’abdomen.', 'Arms beside the body, away from the abdomen.'),
      t('Laisser le patient en position verticale au moins 5 minutes (idéalement 10 à 20) avant l’exposition pour que l’air libre migre sous les coupoles.', 'Keep the patient upright for at least 5 minutes (ideally 10 to 20) before exposure so free air can rise under the diaphragm.'),
      t('Bord supérieur du champ incluant les coupoles.', 'Top of the field including the diaphragm.')
    ],
    centralRay: [
      t('Horizontal, perpendiculaire au détecteur.', 'Horizontal, perpendicular to the detector.'),
      t('Centré sur la ligne médiane environ 5 cm au-dessus des crêtes iliaques, de façon à inclure les coupoles.', 'Centred on the midline about 5 cm above the iliac crests, so as to include the diaphragm.')
    ],
    collimation: t('Bords cutanés latéraux, coupoles incluses en haut.', 'Lateral skin margins, diaphragm included superiorly.'),
    criteria: [
      t('Coupoles diaphragmatiques incluses et nettes.', 'Hemidiaphragms included and sharp.'),
      t('Pas de rotation ; pas de flou cinétique.', 'No rotation; no motion blur.'),
      t('Rayon horizontal : niveaux liquides nets et horizontaux.', 'Horizontal beam: sharp, horizontal fluid levels.')
    ],
    pathologies: [
      t('Pneumopéritoine (perforation d’organe creux) : croissant clair sous les coupoles', 'Pneumoperitoneum (perforated viscus): lucent crescent under the diaphragm'),
      t('Niveaux hydro-aériques de l’occlusion : grêliques (centraux, plus larges que hauts) ou coliques (périphériques, plus hauts que larges)', 'Air-fluid levels in bowel obstruction: small bowel (central) or colonic (peripheral)')
    ],
    exposure: {
      kv: [75, 85],
      mas: [20, 35],
      sid: [100, 115],
      grid: true,
      detector: '35 × 43 cm',
      orientation: 'portrait',
      aec: t('Cellule centrale', 'Central chamber'),
      breathing: t('Expiration bloquée', 'Expiration, held')
    },
    tips: [
      t('Patient ne pouvant se lever : décubitus latéral gauche avec rayon horizontal.', 'Patient unable to stand: left lateral decubitus with a horizontal beam.'),
      t('Le thorax de face debout est plus sensible pour un petit pneumopéritoine.', 'An erect chest PA is more sensitive for a small pneumoperitoneum.')
    ]
  }
];
