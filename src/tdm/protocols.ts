import { t } from '../content/t';
import type { L } from '../content/types';
import type { CtProtocol, CtRegionId } from './types';

/**
 * CT protocols: phases, timing, coverage, injection and reconstructions.
 * Written from the documents listed in sources.ts. A value without a source is left out, and
 * tube settings (kV, mAs) are not given on purpose: they depend on the scanner.
 */
export const ctRegions: { id: CtRegionId; name: L }[] = [
  { id: 'head', name: t('Crâne, face et cou', 'Head, face and neck') },
  { id: 'chest', name: t('Thorax et cœur', 'Chest and heart') },
  { id: 'abdomen', name: t('Abdomen et pelvis', 'Abdomen and pelvis') },
  { id: 'vascular', name: t('Vaisseaux et urgences', 'Vessels and trauma') },
  { id: 'bone', name: t('Rachis et os', 'Spine and bones') },
  { id: 'child', name: t('Enfant', 'Children') }
];

const supineArmsUp = t('Décubitus dorsal, bras au-dessus de la tête, patient bien centré dans l’anneau.', 'Supine, arms above the head, patient well centred in the gantry.');
const supineHead = t(
  'Décubitus dorsal, tête dans la têtière, conduit auditif externe au centre de l’anneau.',
  'Supine, head in the head holder, external auditory meatus at the centre of the gantry.'
);
const inspiration = t('Apnée en inspiration.', 'Breath-hold in inspiration.');
const still = t('Sans apnée : immobilité stricte.', 'No breath-hold: keep perfectly still.');
const neckHold = t('Apnée en inspiration, ne pas avaler.', 'Breath-hold in inspiration, no swallowing.');
const plain = t('Sans injection', 'Without contrast');
const portal = t('Temps portal', 'Portal venous phase');
const lateArt = t('Temps artériel tardif', 'Late arterial phase');
const arterial = t('Temps artériel', 'Arterial phase');
const none = t('Pas de délai', 'No delay');
const bodyWeight = t('Selon le poids : utilisez le calculateur.', 'By body weight: use the calculator.');
const g1820 = t('18 à 20 G', '18 to 20 G');
const g20 = t('20 G de préférence. Avec un 22 G, ne pas dépasser 2,5 mL/s.', '20 G preferred. With a 22 G, do not go above 2.5 mL/s.');
const domeToCrest = t('Coupoles diaphragmatiques → crêtes iliaques', 'Diaphragm → iliac crests');
const domeToSymph = t('Coupoles diaphragmatiques → symphyse pubienne', 'Diaphragm → pubic symphysis');
const mpr3 = t('Reformations coronales et sagittales 3 mm', 'Coronal and sagittal reformats 3 mm');
const mpr2 = t('Reformations coronales et sagittales 2 mm', 'Coronal and sagittal reformats 2 mm');
const thin = t('Coupes fines ≤ 1 mm pour les reformations', 'Thin slices ≤ 1 mm for reformats');
const ax3 = t('Axiales 3 mm, filtre standard', 'Axial 3 mm, standard kernel');
const mip = t('MIP coronaux et sagittaux', 'Coronal and sagittal MIPs');
const lungMip = t('MIP axiaux pour les nodules (7 à 10 mm d’épaisseur)', 'Axial MIPs for nodules (7 to 10 mm thick)');
const childHold = t(
  'Apnée en inspiration si l’enfant coopère, sinon respiration calme.',
  'Breath-hold in inspiration if the child cooperates, otherwise quiet breathing.'
);
const childAec = t(
  'Dose la plus faible possible : modulation automatique, reconstruction itérative si disponible.',
  'Lowest possible dose: automatic exposure control, iterative reconstruction if available.'
);
const childOnce = t('Évitez les passages répétés et tardifs sauf indication médicale.', 'Avoid repeated and delayed scans unless medically indicated.');
const childContrast = t(
  'Volume selon la taille et le poids de l’enfant, prescrit par le radiologue. Vérifiez que le produit est autorisé pour son âge.',
  'Volume by the child’s size and weight, prescribed by the radiologist. Check that the product is approved for the age.'
);

/** Bone and joint protocols share the same structure. */
function bone(id: string, name: L, aka: string[], range: L, position: L, mm: [number, number], indications?: L[]): CtProtocol {
  return {
    id,
    region: 'bone',
    name,
    aka,
    contrast: 'none',
    indications: indications ?? [t('Fracture', 'Fracture'), t('Arthropathie dégénérative', 'Degenerative joint disease'), t('Corps étranger intra-articulaire', 'Loose body in the joint')],
    position,
    breathing: still,
    phases: [{ name: plain, timing: none, range }],
    recons: [
      t(`Filtre osseux : axiales, coronales et sagittales ${mm[0]} mm`, `Bone kernel: axial, coronal and sagittal ${mm[0]} mm`),
      t(`Filtre parties molles : axiales, coronales et sagittales ${mm[1]} mm`, `Soft tissue kernel: axial, coronal and sagittal ${mm[1]} mm`)
    ],
    tips: [
      t('Placez un repère cutané sur la zone douloureuse.', 'Place a skin marker on the painful spot.'),
      t(
        `Matériel métallique ou patient corpulent : reformations plus épaisses (${mm[1] + 1} mm).`,
        `Metal or large patient: thicker reformats (${mm[1] + 1} mm).`
      )
    ],
    sources: ['utsw']
  };
}

export const protocols: CtProtocol[] = [
  /* ───────── Head, face and neck ───────── */
  {
    id: 'head',
    region: 'head',
    name: t('Crâne sans injection', 'Head without contrast'),
    aka: ['cerveau', 'encephale', 'cerebral', 'brain', 'TC', 'traumatisme cranien', 'AVC', 'stroke'],
    contrast: 'none',
    indications: [
      t('Traumatisme crânien', 'Head trauma'),
      t('Suspicion d’hémorragie', 'Suspected haemorrhage'),
      t('Déficit neurologique aigu', 'Acute neurological deficit'),
      t('Hydrocéphalie, contrôle de dérivation', 'Hydrocephalus, shunt check'),
      t('Convulsions, troubles de conscience', 'Seizures, altered consciousness')
    ],
    position: supineHead,
    breathing: still,
    phases: [{ name: plain, timing: none, range: t('Base du crâne (C1) → vertex', 'Skull base (C1) → vertex') }],
    recons: [
      t('Parenchyme : axiales 5 mm', 'Brain: axial 5 mm'),
      t('Filtre osseux : axiales 5 mm', 'Bone kernel: axial 5 mm'),
      mpr3,
      thin
    ],
    tips: [
      t(
        'Pour épargner le cristallin, fléchissez le menton ou inclinez le statif : coupes parallèles à la ligne rebord orbitaire supérieur – trou occipital.',
        'To spare the lens, tuck the chin or tilt the gantry: slices parallel to the line from the supraorbital ridge to the foramen magnum.'
      )
    ],
    drl: ['head'],
    sources: ['aapmHead', 'utsw', 'nrd']
  },
  {
    id: 'head-contrast',
    region: 'head',
    name: t('Crâne sans et avec injection', 'Head without and with contrast'),
    aka: ['cerveau', 'encephale', 'cerebral', 'brain', 'tumeur', 'metastase', 'abces', 'IV+'],
    contrast: 'iv',
    indications: [t('Tumeur, métastases', 'Tumour, metastases'), t('Infection, abcès', 'Infection, abscess'), t('Malformation vasculaire', 'Vascular malformation'), t('IRM impossible', 'MRI not possible')],
    position: supineHead,
    breathing: still,
    phases: [
      { name: plain, timing: none, range: t('Base du crâne → vertex', 'Skull base → vertex') },
      {
        name: t('Après injection', 'After contrast'),
        timing: t('60 s (jusqu’à 4 min selon les centres)', '60 s (up to 4 min depending on the centre)'),
        range: t('Base du crâne → vertex', 'Skull base → vertex')
      }
    ],
    injection: {
      rate: t('3 mL/s avec un délai de 60 s, ou 1 mL/s avec un délai de 4 min', '3 mL/s with a 60 s delay, or 1 mL/s with a 4 min delay'),
      volume: t('70 mL (délai 60 s) ou 100 mL à 300 mg/mL (délai 4 min)', '70 mL (60 s delay) or 100 mL at 300 mg/mL (4 min delay)'),
      cannula: g20
    },
    recons: [t('Parenchyme : axiales 5 mm, avant et après injection', 'Brain: axial 5 mm, before and after contrast'), t('Filtre osseux : axiales 5 mm', 'Bone kernel: axial 5 mm'), mpr3, thin],
    timing: ['brain'],
    drl: ['head'],
    sources: ['utsw', 'aapmHead', 'nrd']
  },
  {
    id: 'cta-head-neck',
    region: 'head',
    name: t('Angioscanner cervico-encéphalique (TSA)', 'CT angiography of head and neck'),
    aka: ['troncs supra-aortiques', 'TSA', 'carotide', 'carotid', 'willis', 'anevrisme', 'aneurysm', 'CTA', 'AVC', 'stroke'],
    contrast: 'iv',
    indications: [
      t('AVC ischémique : recherche d’occlusion', 'Ischaemic stroke: looking for an occlusion'),
      t('Anévrisme, hémorragie méningée', 'Aneurysm, subarachnoid haemorrhage'),
      t('Malformation artério-veineuse', 'Arteriovenous malformation')
    ],
    position: supineHead,
    breathing: still,
    phases: [
      {
        name: arterial,
        timing: t('Suivi de bolus : 120 UH dans l’aorte descendante, au sommet de la crosse', 'Bolus tracking: 120 HU in the descending aorta, at the top of the arch'),
        range: t('Bas de la crosse aortique → vertex', 'Bottom of the aortic arch → vertex')
      }
    ],
    injection: {
      rate: t('4 mL/s', '4 mL/s'),
      volume: t('70 mL', '70 mL'),
      cannula: t('20 G ou plus, bras droit si possible', '20 G or larger, right arm if possible'),
      note: t('Puis 40 mL de sérum physiologique.', 'Then 40 mL of saline.')
    },
    recons: [t('Volume en coupes fines', 'Thin-slice volume'), t('Coronales et sagittales 1 mm', 'Coronal and sagittal 1 mm'), t('MIP : axial 24 mm, coronal et sagittal 5 mm', 'MIP: axial 24 mm, coronal and sagittal 5 mm')],
    calc: 'vessel',
    timing: ['neck-arteries'],
    sources: ['utsw', 'cirtaciVasc']
  },
  {
    id: 'stroke',
    region: 'head',
    name: t('AVC aigu avec perfusion', 'Acute stroke with perfusion'),
    aka: ['perfusion', 'ischemie', 'thrombolyse', 'thrombectomie', 'stroke', 'AVC', 'penombre'],
    contrast: 'iv',
    indications: [t('AVC ischémique suspecté', 'Suspected ischaemic stroke'), t('Contrôle après reperfusion', 'Check after reperfusion'), t('Vasospasme après hémorragie méningée', 'Vasospasm after subarachnoid haemorrhage')],
    prep: [t('Urgence : préparez la voie veineuse et l’injecteur avant le premier passage.', 'Emergency: have the IV line and injector ready before the first scan.')],
    position: supineHead,
    breathing: t('Immobilité stricte pendant toute la perfusion.', 'Keep perfectly still for the whole perfusion scan.'),
    phases: [
      { name: plain, timing: none, range: t('Base du crâne → vertex', 'Skull base → vertex') },
      {
        name: t('Angioscanner', 'CT angiography'),
        timing: t('Suivi de bolus : 120 UH dans l’aorte', 'Bolus tracking: 120 HU in the aorta'),
        range: t('Bas de la crosse aortique → vertex', 'Bottom of the aortic arch → vertex')
      },
      {
        name: t('Perfusion', 'Perfusion'),
        timing: t('Démarrage 5 à 7 s après le début de l’injection, pendant 40 à 90 s', 'Start 5 to 7 s after the injection begins, for 40 to 90 s'),
        range: t('Même zone, balayée toutes les 1 à 3 s', 'Same region, scanned every 1 to 3 s'),
        optional: true
      }
    ],
    injection: {
      rate: t('Perfusion : 4 à 6 mL/s', 'Perfusion: 4 to 6 mL/s'),
      volume: t('Perfusion : 35 à 50 mL, en plus de l’angioscanner', 'Perfusion: 35 to 50 mL, on top of the angiography'),
      cannula: t('18 à 20 G, pli du coude droit', '18 to 20 G, right antecubital vein'),
      note: t('Puis 20 à 40 mL de sérum physiologique.', 'Then 20 to 40 mL of saline.')
    },
    recons: [t('Perfusion : coupes de 5 à 10 mm', 'Perfusion: 5 to 10 mm slices'), t('Cartes : volume (CBV), débit (CBF), temps de transit (MTT)', 'Maps: blood volume (CBV), flow (CBF), transit time (MTT)')],
    tips: [
      t(
        'Perfusion : pas de modulation automatique du courant, elle fausse le calcul des cartes.',
        'Perfusion: no tube current modulation, it distorts the map calculations.'
      ),
      t('L’ordre des séries et le choix de la perfusion dépendent du protocole AVC de votre centre.', 'The order of the series and whether perfusion is done depend on your centre’s stroke protocol.')
    ],
    calc: 'vessel',
    timing: ['neck-arteries'],
    drl: ['head'],
    sources: ['aapmPerfusion', 'aapmHead', 'utsw']
  },
  {
    id: 'sinus',
    region: 'head',
    name: t('Sinus de la face', 'Paranasal sinuses'),
    aka: ['sinusite', 'sinusitis', 'polypose', 'blondeau', 'mucocele'],
    contrast: 'none',
    indications: [t('Sinusite', 'Sinusitis'), t('Opacité frontale, mucocèle', 'Frontal opacity, mucocele'), t('Bilan préopératoire', 'Preoperative planning')],
    position: supineHead,
    breathing: still,
    phases: [{ name: plain, timing: none, range: t('Au-dessus des sinus frontaux → dents maxillaires, nez inclus', 'Above the frontal sinuses → upper teeth, nose included') }],
    recons: [t('Filtre osseux : axiales, coronales et sagittales 1 mm', 'Bone kernel: axial, coronal and sagittal 1 mm'), t('Parties molles : axiales, coronales et sagittales 2 mm', 'Soft tissue: axial, coronal and sagittal 2 mm')],
    drl: ['sinus'],
    sources: ['utsw', 'nrd']
  },
  {
    id: 'face',
    region: 'head',
    name: t('Massif facial', 'Facial bones'),
    aka: ['maxillo-facial', 'maxillofacial', 'mandibule', 'mandible', 'fracture', 'os propres', 'zygoma'],
    contrast: 'none',
    indications: [t('Traumatisme facial', 'Facial trauma'), t('Infection, douleur', 'Infection, pain')],
    position: supineHead,
    breathing: still,
    phases: [{ name: plain, timing: none, range: t('Au-dessus des sinus frontaux → mandibule incluse', 'Above the frontal sinuses → whole mandible') }],
    recons: [t('Filtre osseux : axiales, coronales et sagittales 2 mm', 'Bone kernel: axial, coronal and sagittal 2 mm'), t('Parties molles : axiales, coronales et sagittales 2 mm', 'Soft tissue: axial, coronal and sagittal 2 mm')],
    tips: [t('Matériel dentaire visible sur le topogramme : inclinez la tête pour sortir les artefacts de la zone utile.', 'Dental metal on the scout: tilt the head to move the artefacts out of the region of interest.')],
    sources: ['utsw']
  },
  {
    id: 'temporal',
    region: 'head',
    name: t('Rochers', 'Temporal bones'),
    aka: ['oreille', 'ear', 'cholesteatome', 'cholesteatoma', 'surdite', 'implant cochleaire', 'mastoide', 'rocher'],
    contrast: 'none',
    indications: [t('Cholestéatome', 'Cholesteatoma'), t('Surdité', 'Hearing loss'), t('Implant cochléaire', 'Cochlear implant')],
    position: t(
      'Décubitus dorsal, tête bien droite, coupes parallèles au rebord orbitaire supérieur et à la base du crâne.',
      'Supine, head straight, slices parallel to the supraorbital rim and the skull base.'
    ),
    breathing: still,
    phases: [{ name: plain, timing: none, range: t('Mastoïdes et canaux semi-circulaires en entier', 'Whole mastoids and semicircular canals') }],
    recons: [
      t('Filtre osseux : axiales et coronales 0,5 mm, champ de 100 mm, chaque côté séparément', 'Bone kernel: axial and coronal 0.5 mm, 100 mm field, each side separately'),
      t('Parties molles : 2 mm', 'Soft tissue: 2 mm')
    ],
    sources: ['utsw']
  },
  {
    id: 'orbits',
    region: 'head',
    name: t('Orbites avec injection', 'Orbits with contrast'),
    aka: ['oeil', 'eye', 'exophtalmie', 'basedow', 'graves', 'cellulite orbitaire'],
    contrast: 'iv',
    indications: [t('Exophtalmie, maladie de Basedow', 'Proptosis, Graves’ disease'), t('Cellulite orbitaire', 'Orbital cellulitis'), t('Tumeur', 'Tumour'), t('Baisse de vision', 'Vision loss')],
    position: supineHead,
    breathing: t('Immobilité, regard fixe.', 'Keep still, eyes fixed.'),
    phases: [{ name: t('Après injection', 'After contrast'), timing: t('60 s', '60 s'), range: t('Sinus frontaux → sinus maxillaires', 'Frontal sinuses → maxillary sinuses') }],
    injection: { rate: t('3 mL/s', '3 mL/s'), volume: t('70 mL', '70 mL'), cannula: g20 },
    recons: [t('Os et parties molles : axiales, coronales et sagittales 2 mm', 'Bone and soft tissue: axial, coronal and sagittal 2 mm')],
    tips: [t('Basedow : vérifiez la fonction thyroïdienne avec le médecin avant d’injecter (voir Contraste).', 'Graves’ disease: check thyroid function with the doctor before injecting (see Contrast).')],
    sources: ['utsw', 'esur']
  },
  {
    id: 'neck',
    region: 'head',
    name: t('Cou avec injection (ORL)', 'Neck with contrast'),
    aka: ['ORL', 'larynx', 'pharynx', 'parotide', 'thyroide', 'adenopathie', 'abces cervical', 'ENT'],
    contrast: 'iv',
    indications: [t('Tumeur ORL', 'Head and neck tumour'), t('Abcès, infection', 'Abscess, infection'), t('Adénopathies', 'Enlarged lymph nodes'), t('Paralysie d’une corde vocale', 'Vocal cord paralysis')],
    position: t('Décubitus dorsal, bras le long du corps.', 'Supine, arms at the sides.'),
    breathing: neckHold,
    phases: [{ name: t('Double bolus', 'Split bolus'), timing: t('110 s après le début de la première injection', '110 s after the start of the first injection'), range: t('Plancher de la selle turcique → têtes des clavicules', 'Floor of the sella → heads of the clavicles') }],
    injection: {
      rate: t('3 mL/s', '3 mL/s'),
      volume: t('100 mL au total', '100 mL in total'),
      cannula: g20,
      note: t('75 mL, pause de 60 s, puis 25 mL et 25 mL de sérum : muqueuses et vaisseaux rehaussés sur un seul passage.', '75 mL, 60 s pause, then 25 mL and 25 mL of saline: mucosa and vessels enhance in a single scan.')
    },
    recons: [t('Parties molles : axiales, coronales et sagittales 3 mm', 'Soft tissue: axial, coronal and sagittal 3 mm'), t('Filtre osseux', 'Bone kernel')],
    tips: [
      t('Paralysie d’une corde vocale : descendez sous la crosse aortique.', 'Vocal cord paralysis: scan down to below the aortic arch.'),
      t('Matériel dentaire : inclinez la tête ou ajoutez un passage angulé.', 'Dental metal: tilt the head or add an angled scan.'),
      t('Recherche de calcul salivaire : ajoutez un passage fin sans injection.', 'Looking for a salivary stone: add a thin scan without contrast.')
    ],
    timing: ['neck-split'],
    sources: ['utsw', 'dartmouth']
  },

  /* ───────── Chest and heart ───────── */
  {
    id: 'chest',
    region: 'chest',
    name: t('Thorax sans injection', 'Chest without contrast'),
    aka: ['poumon', 'lung', 'nodule', 'pneumopathie', 'pneumonia', 'tuberculose', 'COVID'],
    contrast: 'none',
    indications: [t('Nodule, suivi', 'Nodule, follow-up'), t('Infection, toux', 'Infection, cough'), t('Radiographie anormale', 'Abnormal chest X-ray')],
    position: supineArmsUp,
    breathing: inspiration,
    phases: [{ name: plain, timing: none, range: t('Base du cou → L1', 'Base of the neck → L1') }],
    recons: [t('Parenchyme pulmonaire : axiales 2 mm', 'Lung kernel: axial 2 mm'), t('Médiastin : axiales 2 mm', 'Mediastinum: axial 2 mm'), mpr2, lungMip],
    drl: ['chest'],
    sources: ['utsw', 'aapmChest', 'nrd']
  },
  {
    id: 'chest-contrast',
    region: 'chest',
    name: t('Thorax avec injection', 'Chest with contrast'),
    aka: ['mediastin', 'mediastinum', 'cancer', 'plevre', 'pleura', 'adenopathie', 'empyeme'],
    contrast: 'iv',
    indications: [t('Tumeur, bilan d’extension', 'Tumour, staging'), t('Médiastin, adénopathies', 'Mediastinum, lymph nodes'), t('Pleurésie, abcès', 'Pleural disease, abscess')],
    position: supineArmsUp,
    breathing: inspiration,
    phases: [
      {
        name: t('Temps veineux', 'Venous phase'),
        timing: t('40 s après 80 UH dans l’aorte descendante (niveau du diaphragme)', '40 s after 80 HU in the descending aorta (level of the diaphragm)'),
        range: t('Base du cou → L1 (surrénales incluses)', 'Base of the neck → L1 (adrenals included)')
      }
    ],
    injection: { rate: t('3 à 4 mL/s', '3 to 4 mL/s'), volume: t('75 mL', '75 mL'), cannula: g1820 },
    recons: [t('Médiastin : axiales 2 mm', 'Mediastinum: axial 2 mm'), t('Parenchyme pulmonaire : axiales 2 mm', 'Lung kernel: axial 2 mm'), mpr2, lungMip],
    calc: 'body',
    timing: ['chest-venous'],
    drl: ['chest'],
    sources: ['utsw', 'aapmChest', 'nrd']
  },
  {
    id: 'chest-low-dose',
    region: 'chest',
    name: t('Thorax basse dose (dépistage, suivi de nodule)', 'Low-dose chest (screening, nodule follow-up)'),
    aka: ['depistage', 'screening', 'low dose', 'cancer du poumon', 'lung cancer', 'LDCT'],
    contrast: 'none',
    indications: [t('Dépistage du cancer du poumon', 'Lung cancer screening'), t('Suivi de nodule', 'Nodule follow-up')],
    position: supineArmsUp,
    breathing: inspiration,
    phases: [{ name: plain, timing: none, range: t('Apex → bases pulmonaires', 'Lung apices → lung bases') }],
    recons: [t('Axiales ≤ 2,5 mm, idéalement ≤ 1 mm', 'Axial ≤ 2.5 mm, ideally ≤ 1 mm'), mpr2, lungMip],
    tips: [
      t(
        'Objectif de dose : IDSV ≤ 3 mGy pour un patient de 1,70 m et 70 kg, à adapter à la corpulence.',
        'Dose target: CTDIvol ≤ 3 mGy for a patient of 1.70 m and 70 kg, adjusted to body size.'
      )
    ],
    sources: ['aapmScreening', 'utsw']
  },
  {
    id: 'chest-hr',
    region: 'chest',
    name: t('Thorax haute résolution (pneumopathie interstitielle)', 'High-resolution chest (interstitial lung disease)'),
    aka: ['TDM-HR', 'HRCT', 'fibrose', 'fibrosis', 'PID', 'ILD', 'interstitiel', 'bronchectasie', 'DDB'],
    contrast: 'none',
    indications: [t('Pneumopathie interstitielle, fibrose', 'Interstitial lung disease, fibrosis'), t('Atteinte des petites voies aériennes', 'Small airways disease'), t('Épreuves respiratoires anormales', 'Abnormal lung function tests')],
    position: t('Décubitus dorsal, puis procubitus pour la série complémentaire.', 'Supine, then prone for the additional series.'),
    breathing: t('Répétez l’inspiration et l’expiration profondes avant de lancer.', 'Rehearse deep inspiration and expiration before scanning.'),
    phases: [
      { name: t('Décubitus, inspiration', 'Supine, inspiration'), timing: t('Acquisition volumique', 'Volume scan'), range: t('Base du cou → L1', 'Base of the neck → L1') },
      { name: t('Décubitus, expiration', 'Supine, expiration'), timing: t('Coupes de 1 mm tous les 10 mm', '1 mm slices every 10 mm'), range: t('Poumons', 'Lungs') },
      { name: t('Procubitus, inspiration', 'Prone, inspiration'), timing: t('Coupes de 1 mm tous les 10 mm', '1 mm slices every 10 mm'), range: t('Poumons', 'Lungs') }
    ],
    recons: [t('Parenchyme pulmonaire : axiales 1 mm', 'Lung kernel: axial 1 mm'), t('Médiastin : axiales 3 mm', 'Mediastinum: axial 3 mm'), mpr2, lungMip],
    drl: ['chest'],
    sources: ['utsw', 'nrd']
  },
  {
    id: 'pe',
    region: 'chest',
    name: t('Embolie pulmonaire (angioscanner)', 'Pulmonary embolism (CT angiography)'),
    aka: ['EP', 'PE', 'CTPA', 'arteres pulmonaires', 'pulmonary arteries', 'd-dimeres', 'dyspnee', 'angioscanner thoracique'],
    contrast: 'iv',
    indications: [t('Essoufflement, douleur thoracique', 'Shortness of breath, chest pain'), t('D-dimères élevés', 'Raised D-dimers'), t('Hypoxie', 'Hypoxia')],
    position: supineArmsUp,
    breathing: t('Simple pause respiratoire, sans grande inspiration.', 'Simple breathing pause, no deep breath in.'),
    phases: [
      {
        name: t('Temps artériel pulmonaire', 'Pulmonary arterial phase'),
        timing: t('5 s après 120 UH dans le tronc de l’artère pulmonaire', '5 s after 120 HU in the main pulmonary artery'),
        range: t('Au-dessus des apex → sous le diaphragme', 'Above the apices → below the diaphragm')
      }
    ],
    injection: {
      rate: t('4 à 5 mL/s', '4 to 5 mL/s'),
      volume: t('90 mL (75 mL en double énergie)', '90 mL (75 mL in dual energy)'),
      cannula: t('18 à 20 G, grosse veine au pli du coude', '18 to 20 G, large antecubital vein')
    },
    recons: [t('Axiales 2,5 à 3 mm et fines 1 mm', 'Axial 2.5 to 3 mm, plus thin 1 mm'), t('Parenchyme pulmonaire : 2,5 à 3 mm', 'Lung kernel: 2.5 to 3 mm'), mpr2, t('MIP pour les artères distales', 'MIPs for the distal arteries')],
    calc: 'vessel',
    timing: ['pulmonary'],
    drl: ['chest'],
    sources: ['utsw', 'dartmouth', 'cirtaciVasc', 'nrd']
  },
  {
    id: 'coronary',
    region: 'chest',
    name: t('Coroscanner', 'Coronary CT angiography'),
    aka: ['coronaire', 'coronary', 'coeur', 'heart', 'cardiaque', 'CCTA', 'stenose', 'infarctus'],
    contrast: 'iv',
    indications: [t('Recherche de sténose coronaire', 'Looking for coronary stenosis'), t('Douleur thoracique', 'Chest pain'), t('Anomalie coronaire', 'Coronary anomaly')],
    prep: [
      t('Fréquence cardiaque lente et régulière : prémédication uniquement sur prescription du médecin.', 'Slow, regular heart rate: medication only as prescribed by the doctor.'),
      t('Posez les électrodes ECG et vérifiez le tracé avant d’injecter.', 'Place the ECG leads and check the trace before injecting.')
    ],
    position: supineArmsUp,
    breathing: t('Apnée en inspiration, répétée avec le patient avant l’examen.', 'Breath-hold in inspiration, rehearsed with the patient first.'),
    phases: [
      {
        name: t('Temps artériel, synchronisé à l’ECG', 'Arterial phase, ECG-gated'),
        timing: t('Bolus test de 10 à 20 mL, ou suivi de bolus à 100–150 UH. Jamais de délai fixe.', 'Test bolus of 10 to 20 mL, or bolus tracking at 100–150 HU. Never a fixed delay.'),
        range: t('Carène → sous l’apex du cœur', 'Carina → below the cardiac apex')
      }
    ],
    injection: {
      rate: t('5 mL/s ou plus', '5 mL/s or more'),
      volume: t('50 à 120 mL selon la machine, sur 10 à 12 s au minimum', '50 to 120 mL depending on the scanner, over at least 10 to 12 s'),
      cannula: t('18 G, pli du coude, jamais la main. 20 G possible chez un patient mince.', '18 G, antecubital vein, never the hand. 20 G possible in a slim patient.'),
      note: t('Puis 20 à 30 mL de sérum physiologique.', 'Then 20 to 30 mL of saline.')
    },
    recons: [t('Coupes fines centrées sur le cœur', 'Thin slices targeted to the heart')],
    calc: 'vessel',
    timing: ['coronary'],
    drl: ['heart-pro', 'heart-retro'],
    sources: ['cardiac', 'cirtaciVasc', 'nrd']
  },
  {
    id: 'calcium',
    region: 'chest',
    name: t('Score calcique coronaire', 'Coronary calcium score'),
    aka: ['agatston', 'calcium', 'coeur', 'heart', 'score calcique'],
    contrast: 'none',
    indications: [t('Évaluation du risque cardiovasculaire', 'Cardiovascular risk assessment')],
    prep: [t('Posez les électrodes ECG.', 'Place the ECG leads.')],
    position: supineArmsUp,
    breathing: t('Apnée, répétée avec le patient avant l’examen.', 'Breath-hold, rehearsed with the patient first.'),
    phases: [{ name: t('Sans injection, en diastole', 'Without contrast, in diastole'), timing: t('Synchronisé à l’ECG', 'ECG-gated'), range: t('Carène → apex du cœur', 'Carina → cardiac apex') }],
    recons: [t('Axiales 3 mm et 1 mm, petit champ sur le cœur (25 cm au maximum)', 'Axial 3 mm and 1 mm, small field over the heart (25 cm at most)')],
    sources: ['utsw']
  },

  /* ───────── Abdomen and pelvis ───────── */
  {
    id: 'abdomen-pelvis',
    region: 'abdomen',
    name: t('Abdomen-pelvis, temps portal', 'Abdomen-pelvis, portal venous phase'),
    aka: ['AP', 'appendicite', 'appendicitis', 'diverticulite', 'occlusion', 'obstruction', 'abces', 'pancreatite', 'douleur', 'peritonite'],
    contrast: 'iv',
    indications: [
      t('Douleur abdominale, fièvre', 'Abdominal pain, fever'),
      t('Appendicite, diverticulite, abcès', 'Appendicitis, diverticulitis, abscess'),
      t('Occlusion', 'Bowel obstruction'),
      t('Tumeur, suivi', 'Tumour, follow-up')
    ],
    prep: [t('Produit de contraste oral seulement si le radiologue le demande.', 'Oral contrast only if the radiologist asks for it.')],
    position: supineArmsUp,
    breathing: t('Apnée, toujours la même pour toutes les phases.', 'Breath-hold, always the same one for every phase.'),
    phases: [{ name: portal, timing: t('70 s (60 à 70 s en suivi de bolus)', '70 s (60 to 70 s with bolus tracking)'), range: domeToSymph }],
    injection: { rate: t('3 mL/s', '3 mL/s'), volume: bodyWeight, cannula: g20 },
    recons: [t('Axiales 3 mm, filtre standard', 'Axial 3 mm, standard kernel'), mpr3, thin],
    calc: 'body',
    timing: ['portal'],
    drl: ['abdomen-pelvis'],
    sources: ['dartmouth', 'utsw', 'aapmAbdomen', 'cirtaciOnco', 'nrd']
  },
  {
    id: 'cap',
    region: 'abdomen',
    name: t('Thorax-abdomen-pelvis (TAP)', 'Chest-abdomen-pelvis'),
    aka: ['TAP', 'CAP', 'bilan d extension', 'staging', 'oncologie', 'cancer', 'lymphome', 'metastases'],
    contrast: 'iv',
    indications: [t('Bilan d’extension et suivi de cancer', 'Cancer staging and follow-up'), t('Lymphome', 'Lymphoma'), t('Fièvre inexpliquée', 'Unexplained fever')],
    position: supineArmsUp,
    breathing: t(
      'Apnée. Si le patient ne peut pas la tenir, balayez de haut en bas pour finir le thorax en premier.',
      'Breath-hold. If the patient cannot hold it, scan from top to bottom so that the chest is done first.'
    ),
    phases: [{ name: portal, timing: t('70 s', '70 s'), range: t('Au-dessus des apex → petits trochanters', 'Above the apices → lesser trochanters') }],
    injection: { rate: t('3 mL/s', '3 mL/s'), volume: bodyWeight, cannula: g20 },
    recons: [ax3, t('Parenchyme pulmonaire : axiales 1,25 mm', 'Lung kernel: axial 1.25 mm'), mpr3, lungMip],
    tips: [t('Ne balayez ni le cou ni sous le pubis sans indication.', 'Do not scan the neck or below the pubis without a reason.')],
    calc: 'body',
    timing: ['portal'],
    drl: ['cap'],
    sources: ['dartmouth', 'aapmCap', 'cirtaciOnco', 'nrd']
  },
  {
    id: 'liver',
    region: 'abdomen',
    name: t('Foie multiphasique (CHC, cirrhose)', 'Multiphasic liver (HCC, cirrhosis)'),
    aka: ['CHC', 'HCC', 'cirrhose', 'hepatocarcinome', 'foie', 'lesion hepatique', 'hemangiome', 'LI-RADS', 'triphasique'],
    contrast: 'iv',
    indications: [t('Carcinome hépatocellulaire, cirrhose', 'Hepatocellular carcinoma, cirrhosis'), t('Caractérisation d’une lésion du foie', 'Characterising a liver lesion'), t('Contrôle après traitement', 'Follow-up after treatment')],
    position: supineArmsUp,
    breathing: inspiration,
    phases: [
      { name: plain, timing: none, range: t('Foie', 'Liver'), optional: true },
      { name: lateArt, timing: t('Suivi de bolus de préférence, sinon 40 s', 'Bolus tracking preferred, otherwise 40 s'), range: domeToCrest },
      { name: portal, timing: t('70 s', '70 s'), range: t('Coupoles → crêtes iliaques (pelvis et thorax si bilan d’extension)', 'Diaphragm → iliac crests (pelvis and chest if staging)') },
      { name: t('Temps tardif (indispensable)', 'Delayed phase (required)'), timing: t('4 à 5 min', '4 to 5 min'), range: t('Foie', 'Liver') }
    ],
    injection: {
      rate: t('4 mL/s (3 mL/s au minimum)', '4 mL/s (3 mL/s at least)'),
      volume: t('1,5 à 2 mL/kg d’un produit à 300 mg/mL ou plus', '1.5 to 2 mL/kg of a product at 300 mg/mL or more'),
      cannula: g1820,
      note: t('Puis 30 à 40 mL de sérum physiologique.', 'Then 30 to 40 mL of saline.')
    },
    recons: [t('Axiales 2 à 5 mm', 'Axial 2 to 5 mm'), t('Coronales et sagittales 2 à 3 mm', 'Coronal and sagittal 2 to 3 mm')],
    tips: [t('Passage sans injection utile après un traitement du foie.', 'The scan without contrast is useful after liver treatment.')],
    calc: 'body',
    timing: ['late-arterial', 'portal', 'liver-delayed'],
    drl: ['abdomen-pelvis'],
    sources: ['aapmLiver', 'dartmouth', 'utsw']
  },
  {
    id: 'bile-ducts',
    region: 'abdomen',
    name: t('Voies biliaires (cholangiocarcinome)', 'Bile ducts (cholangiocarcinoma)'),
    aka: ['cholangiocarcinome', 'klatskin', 'ictere', 'jaundice', 'biliaire', 'biliary'],
    contrast: 'iv',
    indications: [t('Cholangiocarcinome', 'Cholangiocarcinoma'), t('Ictère, sténose biliaire', 'Jaundice, bile duct stricture')],
    position: supineArmsUp,
    breathing: t('Apnée, toujours la même pour toutes les phases.', 'Breath-hold, always the same one for every phase.'),
    phases: [
      { name: lateArt, timing: t('40 s', '40 s'), range: domeToCrest },
      { name: portal, timing: t('70 s', '70 s'), range: t('Abdomen, et pelvis si bilan d’extension', 'Abdomen, plus pelvis if staging') },
      { name: t('Temps tardif', 'Delayed phase'), timing: t('10 min', '10 min'), range: domeToCrest }
    ],
    injection: { rate: t('4 mL/s', '4 mL/s'), volume: bodyWeight, cannula: g1820 },
    recons: [ax3, mpr3, thin],
    calc: 'body',
    timing: ['late-arterial', 'portal', 'bile-delayed'],
    drl: ['abdomen-pelvis'],
    sources: ['dartmouth', 'cirtaciOnco']
  },
  {
    id: 'pancreas',
    region: 'abdomen',
    name: t('Pancréas biphasique', 'Dual-phase pancreas'),
    aka: ['adenocarcinome', 'tumeur neuroendocrine', 'kyste', 'resecabilite', 'resectability', 'pancreas'],
    contrast: 'iv',
    indications: [t('Tumeur ou kyste du pancréas', 'Pancreatic tumour or cyst'), t('Bilan de résécabilité', 'Resectability assessment')],
    prep: [t('Eau par voie orale : environ 350 mL 30 min avant, puis 350 mL sur la table.', 'Water by mouth: about 350 mL 30 min before, then 350 mL on the table.')],
    position: supineArmsUp,
    breathing: t('Apnée, toujours la même pour toutes les phases.', 'Breath-hold, always the same one for every phase.'),
    phases: [
      { name: t('Temps pancréatique', 'Pancreatic phase'), timing: t('20 s après 100 UH dans l’aorte cœliaque', '20 s after 100 HU in the aorta above the coeliac trunk'), range: domeToCrest },
      { name: portal, timing: t('25 s après la fin du temps pancréatique', '25 s after the end of the pancreatic phase'), range: t('Abdomen, et pelvis si bilan d’extension', 'Abdomen, plus pelvis if staging') }
    ],
    injection: { rate: t('4 à 5 mL/s', '4 to 5 mL/s'), volume: bodyWeight, cannula: g1820 },
    recons: [t('Axiales, coronales et sagittales 2,5 à 3 mm', 'Axial, coronal and sagittal 2.5 to 3 mm'), thin],
    calc: 'body',
    timing: ['pancreatic', 'portal'],
    drl: ['abdomen-pelvis'],
    sources: ['dartmouth', 'utsw']
  },
  {
    id: 'adrenals',
    region: 'abdomen',
    name: t('Surrénales (wash-out)', 'Adrenals (washout)'),
    aka: ['surrenale', 'adenome', 'adenoma', 'washout', 'incidentalome', 'nodule surrenalien'],
    contrast: 'optional',
    indications: [t('Nodule surrénalien à caractériser', 'Characterising an adrenal nodule')],
    position: supineArmsUp,
    breathing: t('Apnée, toujours la même pour toutes les phases.', 'Breath-hold, always the same one for every phase.'),
    phases: [
      { name: plain, timing: none, range: t('Surrénales', 'Adrenals') },
      { name: portal, timing: t('70 s', '70 s'), range: t('Abdomen, ou surrénales seules', 'Abdomen, or adrenals only'), optional: true },
      { name: t('Temps tardif', 'Delayed phase'), timing: t('15 min', '15 min'), range: t('Surrénales', 'Adrenals'), optional: true }
    ],
    injection: { rate: t('3 à 4 mL/s', '3 to 4 mL/s'), volume: bodyWeight, cannula: g20 },
    recons: [t('Axiales 2,5 à 3 mm, mêmes paramètres pour toutes les phases', 'Axial 2.5 to 3 mm, same settings for every phase'), mpr3],
    tips: [
      t('Montrez le passage sans injection au radiologue : il décide si l’injection est nécessaire.', 'Show the scan without contrast to the radiologist, who decides whether contrast is needed.'),
      t('Toutes les phases sur la même machine, sans double énergie.', 'Every phase on the same scanner, without dual energy.')
    ],
    calc: 'body',
    timing: ['portal', 'adrenal-delayed'],
    sources: ['utsw', 'dartmouth']
  },
  {
    id: 'renal-colic',
    region: 'abdomen',
    name: t('Colique néphrétique (calculs)', 'Renal colic (stones)'),
    aka: ['calcul', 'stone', 'lithiase', 'rein', 'kidney', 'uretere', 'KUB', 'colique nephretique'],
    contrast: 'none',
    indications: [t('Douleur lombaire aiguë', 'Acute flank pain'), t('Recherche et suivi de calculs', 'Finding and following stones')],
    position: supineArmsUp,
    breathing: t('Apnée.', 'Breath-hold.'),
    phases: [{ name: plain, timing: none, range: t('Au-dessus des reins → sous la vessie', 'Above the kidneys → below the bladder') }],
    recons: [ax3, mpr3, thin],
    tips: [t('Contrôle récent (moins de 3 mois) : utilisez le protocole basse dose.', 'Recent scan (under 3 months): use the low-dose protocol.')],
    drl: ['abdomen-pelvis'],
    sources: ['dartmouth', 'utsw', 'nrd']
  },
  {
    id: 'renal-mass',
    region: 'abdomen',
    name: t('Masse rénale', 'Renal mass'),
    aka: ['rein', 'kidney', 'cancer du rein', 'bosniak', 'kyste renal', 'nephrographique'],
    contrast: 'iv',
    indications: [t('Caractérisation d’une masse ou d’un kyste du rein', 'Characterising a kidney mass or cyst'), t('Bilan préopératoire', 'Preoperative planning')],
    position: supineArmsUp,
    breathing: t('Apnée, toujours la même pour toutes les phases.', 'Breath-hold, always the same one for every phase.'),
    phases: [
      { name: plain, timing: none, range: t('Reins', 'Kidneys') },
      { name: t('Temps néphrographique', 'Nephrographic phase'), timing: t('100 s', '100 s'), range: t('Abdomen, et pelvis si demandé', 'Abdomen, plus pelvis if asked') },
      { name: t('Temps tardif', 'Delayed phase'), timing: t('7 min', '7 min'), range: t('Reins', 'Kidneys') }
    ],
    injection: { rate: t('4 mL/s', '4 mL/s'), volume: bodyWeight, cannula: g20 },
    recons: [ax3, mpr3, thin],
    calc: 'body',
    timing: ['nephrographic', 'renal-delayed'],
    drl: ['abdomen-pelvis'],
    sources: ['dartmouth']
  },
  {
    id: 'urography',
    region: 'abdomen',
    name: t('Uroscanner', 'CT urography'),
    aka: ['uro-TDM', 'CTU', 'hematurie', 'hematuria', 'vessie', 'bladder', 'uretere', 'urothelial', 'excretoire'],
    contrast: 'iv',
    indications: [t('Hématurie', 'Haematuria'), t('Tumeur de la voie excrétrice ou de la vessie', 'Tumour of the urinary tract or bladder')],
    prep: [
      t('Eau par voie orale : environ 350 mL 30 min avant, puis 350 mL sur la table.', 'Water by mouth: about 350 mL 30 min before, then 350 mL on the table.'),
      t('Sonde vésicale ou néphrostomie : clampez avant l’examen, déclampez après.', 'Urinary catheter or nephrostomy: clamp before the scan, unclamp afterwards.')
    ],
    position: supineArmsUp,
    breathing: t('Apnée, toujours la même pour toutes les phases.', 'Breath-hold, always the same one for every phase.'),
    phases: [
      { name: t('Sans injection, basse dose', 'Without contrast, low dose'), timing: none, range: t('Reins → vessie', 'Kidneys → bladder') },
      { name: t('Temps néphrographique', 'Nephrographic phase'), timing: t('100 s', '100 s'), range: domeToSymph },
      { name: t('Temps excréteur', 'Excretory phase'), timing: t('10 min', '10 min'), range: t('Reins → sous la vessie', 'Kidneys → below the bladder') }
    ],
    injection: {
      rate: t('4 mL/s', '4 mL/s'),
      volume: t('100 mL, ou selon le poids', '100 mL, or by body weight'),
      cannula: g20,
      note: t('100 mL de sérum physiologique IV avant le contraste.', '100 mL of IV saline before the contrast.')
    },
    recons: [ax3, mpr3, thin],
    tips: [
      t('Faites tourner le patient sur lui-même avant le temps excréteur pour mélanger le contraste dans la vessie.', 'Roll the patient over before the excretory phase to mix the contrast in the bladder.'),
      t('Uretères mal opacifiés : demandez au radiologue avant d’ajouter un passage à 15 min en procubitus.', 'Ureters poorly filled: ask the radiologist before adding a prone scan at 15 min.'),
      t(
        'Variante moins irradiante, le double bolus : moitié de la dose, 6 min d’attente, seconde moitié, puis un seul passage à 100 s.',
        'Lower-dose variant, the split bolus: half the dose, wait 6 min, second half, then a single scan at 100 s.'
      )
    ],
    calc: 'body',
    timing: ['nephrographic', 'excretory'],
    drl: ['abdomen-pelvis'],
    sources: ['dartmouth', 'utsw']
  },
  {
    id: 'enterography',
    region: 'abdomen',
    name: t('Entéroscanner', 'CT enterography'),
    aka: ['crohn', 'grele', 'small bowel', 'MICI', 'IBD', 'enterographie', 'intestin'],
    contrast: 'iv',
    indications: [t('Maladie de Crohn', 'Crohn’s disease'), t('Maladie de l’intestin grêle', 'Small bowel disease')],
    prep: [
      t('Contraste oral neutre : 3 × 450 mL, à 60, 40 et 20 min avant l’examen. L’horaire est essentiel.', 'Neutral oral contrast: 3 × 450 mL, at 60, 40 and 20 min before the scan. Timing is essential.'),
      t('Consignes de jeûne : suivez votre service.', 'Fasting: follow your department’s rule.')
    ],
    position: supineArmsUp,
    breathing: t('Apnée.', 'Breath-hold.'),
    phases: [{ name: t('Temps entérique', 'Enteric phase'), timing: t('45 à 50 s', '45 to 50 s'), range: domeToSymph }],
    injection: { rate: t('4 mL/s', '4 mL/s'), volume: t('100 à 125 mL', '100 to 125 mL'), cannula: g20 },
    recons: [ax3, mpr3, thin],
    calc: 'body',
    timing: ['enteric'],
    drl: ['abdomen-pelvis'],
    sources: ['dartmouth', 'utsw']
  },
  {
    id: 'colonography',
    region: 'abdomen',
    name: t('Coloscanner (coloscopie virtuelle)', 'CT colonography (virtual colonoscopy)'),
    aka: ['colon', 'polype', 'polyp', 'coloscopie virtuelle', 'colorectal'],
    contrast: 'none',
    indications: [t('Dépistage ou suivi colorectal', 'Colorectal screening or follow-up'), t('Coloscopie incomplète ou contre-indiquée', 'Incomplete or contraindicated colonoscopy')],
    prep: [
      t('Préparation colique et marquage oral des selles selon la prescription.', 'Bowel preparation and oral stool tagging as prescribed.'),
      t('Insufflation, puis contrôle de la distension du côlon sur le topogramme avant de lancer.', 'Insufflation, then check colon distension on the scout before scanning.')
    ],
    position: t('Deux positions : décubitus dorsal puis procubitus (ou décubitus latéraux si impossible).', 'Two positions: supine then prone (or both lateral decubitus if not possible).'),
    breathing: t('Apnée en fin d’expiration, 25 s au maximum.', 'Breath-hold at the end of expiration, 25 s at most.'),
    phases: [
      { name: t('Décubitus dorsal', 'Supine'), timing: t('Après insufflation', 'After insufflation'), range: t('Diaphragme → ischions, tout le côlon', 'Diaphragm → ischium, whole colon') },
      { name: t('Procubitus', 'Prone'), timing: t('Après nouveau topogramme', 'After a new scout'), range: t('Diaphragme → ischions, tout le côlon', 'Diaphragm → ischium, whole colon') }
    ],
    recons: [t('Axiales 1 à 1,25 mm, intervalle ≤ 1 mm, pour la lecture 3D', 'Axial 1 to 1.25 mm, interval ≤ 1 mm, for 3D reading'), mpr3],
    sources: ['aapmColon', 'dartmouth']
  },
  {
    id: 'cystography',
    region: 'abdomen',
    name: t('Cystoscanner', 'CT cystography'),
    aka: ['vessie', 'bladder', 'rupture vesicale', 'fistule', 'cystographie'],
    contrast: 'bladder',
    indications: [t('Rupture de vessie', 'Bladder rupture'), t('Fistule', 'Fistula')],
    prep: [
      t('Sonde vésicale en place, posée par l’équipe soignante.', 'Urinary catheter in place, inserted by the care team.'),
      t('Produit dilué : 30 mL de contraste à 350 mg/mL dans 500 mL de sérum physiologique.', 'Diluted contrast: 30 mL at 350 mg/mL in 500 mL of saline.')
    ],
    position: t('Décubitus dorsal.', 'Supine.'),
    breathing: still,
    phases: [
      { name: plain, timing: t('À ne pas faire en cas de traumatisme', 'Skip in trauma'), range: t('Crêtes iliaques → symphyse pubienne', 'Iliac crests → pubic symphysis'), optional: true },
      { name: t('Vessie pleine, sonde clampée', 'Full bladder, catheter clamped'), timing: t('Après remplissage par gravité', 'After filling by gravity'), range: t('Crêtes iliaques → symphyse pubienne', 'Iliac crests → pubic symphysis') },
      { name: t('Après vidange', 'After voiding'), timing: none, range: t('Pelvis', 'Pelvis'), optional: true }
    ],
    injection: {
      volume: t('Dans la vessie : selon la tolérance, 350 mL au maximum (250 mL après chirurgie de la vessie ou de la prostate)', 'Into the bladder: as tolerated, 350 mL at most (250 mL after bladder or prostate surgery)'),
      note: t('Par gravité seulement : ne pressez jamais la poche.', 'By gravity only: never squeeze the bag.')
    },
    recons: [t('Axiales 3 à 5 mm', 'Axial 3 to 5 mm'), t('Coronales et sagittales 3 à 4 mm', 'Coronal and sagittal 3 to 4 mm')],
    sources: ['utsw', 'dartmouth']
  },

  /* ───────── Vessels and trauma ───────── */
  {
    id: 'trauma',
    region: 'vascular',
    name: t('Polytraumatisé (thorax-abdomen-pelvis)', 'Major trauma (chest-abdomen-pelvis)'),
    aka: ['body scan', 'bodyscan', 'polytrauma', 'accident', 'AVP', 'rate', 'spleen'],
    contrast: 'iv',
    indications: [t('Traumatisme grave', 'Major trauma'), t('Suspicion de saignement ou de lésion d’organe', 'Suspected bleeding or organ injury')],
    position: t('Décubitus dorsal, bras relevés si les lésions le permettent.', 'Supine, arms raised if the injuries allow it.'),
    breathing: t('Apnée si le patient coopère.', 'Breath-hold if the patient can cooperate.'),
    phases: [
      { name: t('Thorax, temps artériel', 'Chest, arterial phase'), timing: t('25 s', '25 s'), range: t('Au-dessus des apex → reins inclus', 'Above the apices → through the kidneys') },
      { name: t('Abdomen-pelvis', 'Abdomen-pelvis'), timing: t('30 s après la fin du thorax', '30 s after the chest scan'), range: domeToSymph }
    ],
    injection: { rate: t('3 mL/s', '3 mL/s'), volume: t('100 mL', '100 mL'), cannula: g20 },
    recons: [ax3, t('Parenchyme pulmonaire : 1,25 mm', 'Lung kernel: 1.25 mm'), mpr3, t('Rachis : reformations osseuses 2 mm à partir des mêmes données', 'Spine: 2 mm bone reformats from the same data')],
    tips: [
      t('Ne réirradiez pas le rachis dorso-lombaire : reconstruisez-le à partir du TAP.', 'Do not scan the thoracic and lumbar spine again: reconstruct it from this scan.')
    ],
    timing: ['aorta', 'portal'],
    drl: ['cap'],
    sources: ['dartmouth', 'utsw']
  },
  {
    id: 'aorta-dissection',
    region: 'vascular',
    name: t('Aorte entière (dissection)', 'Whole aorta (dissection)'),
    aka: ['dissection', 'aorte thoracique', 'thoracic aorta', 'hematome', 'angioscanner', 'CTA'],
    contrast: 'iv',
    indications: [t('Dissection aortique', 'Aortic dissection'), t('Hématome de paroi', 'Intramural haematoma'), t('Anévrisme thoracique', 'Thoracic aneurysm')],
    position: supineArmsUp,
    breathing: inspiration,
    phases: [
      { name: plain, timing: none, range: t('Thorax : au-dessus des apex → diaphragme', 'Chest: above the apices → diaphragm') },
      { name: arterial, timing: t('Suivi de bolus dans l’aorte', 'Bolus tracking in the aorta'), range: t('Au-dessus des apex → symphyse pubienne', 'Above the apices → pubic symphysis') },
      { name: t('Temps tardif', 'Delayed phase'), timing: t('Si endoprothèse', 'If a stent graft is present'), range: t('Endoprothèse', 'Stent graft'), optional: true }
    ],
    injection: { rate: t('4 à 5 mL/s', '4 to 5 mL/s'), volume: t('100 mL, ou selon le débit d’iode', '100 mL, or by iodine delivery rate'), cannula: g1820 },
    recons: [t('Artériel : axiales 2 à 2,5 mm et fines 0,6 mm', 'Arterial: axial 2 to 2.5 mm, plus thin 0.6 mm'), mip],
    tips: [t('Aorte ascendante : synchronisation ECG si possible, pour supprimer les battements.', 'Ascending aorta: ECG gating if possible, to remove pulsation artefacts.')],
    calc: 'vessel',
    timing: ['aorta'],
    drl: ['cap'],
    sources: ['dartmouth', 'utsw', 'cirtaciVasc']
  },
  {
    id: 'aorta-abdominal',
    region: 'vascular',
    name: t('Aorte abdominale (anévrisme, endoprothèse)', 'Abdominal aorta (aneurysm, stent graft)'),
    aka: ['AAA', 'anevrisme', 'aneurysm', 'endofuite', 'endoleak', 'EVAR', 'endoprothese', 'angioscanner abdominal'],
    contrast: 'iv',
    indications: [t('Anévrisme de l’aorte abdominale', 'Abdominal aortic aneurysm'), t('Contrôle d’endoprothèse, endofuite', 'Stent graft check, endoleak')],
    position: supineArmsUp,
    breathing: inspiration,
    phases: [
      { name: arterial, timing: t('Suivi de bolus dans l’aorte, au-dessus du tronc cœliaque', 'Bolus tracking in the aorta, above the coeliac trunk'), range: domeToSymph },
      { name: t('Temps tardif', 'Delayed phase'), timing: t('120 s, si endoprothèse', '120 s, if a stent graft is present'), range: t('Endoprothèse', 'Stent graft'), optional: true }
    ],
    injection: { rate: t('4 à 5 mL/s', '4 to 5 mL/s'), volume: t('100 mL, ou selon le débit d’iode', '100 mL, or by iodine delivery rate'), cannula: g1820 },
    recons: [t('Artériel : axiales 2 à 2,5 mm et fines 0,6 mm', 'Arterial: axial 2 to 2.5 mm, plus thin 0.6 mm'), mip],
    calc: 'vessel',
    timing: ['aorta', 'stent-delayed'],
    drl: ['abdomen-pelvis'],
    sources: ['dartmouth', 'utsw', 'cirtaciVasc']
  },
  {
    id: 'gi-bleed',
    region: 'vascular',
    name: t('Hémorragie digestive', 'Gastrointestinal bleeding'),
    aka: ['saignement', 'bleeding', 'rectorragie', 'melena', 'hemorragie digestive'],
    contrast: 'iv',
    indications: [t('Saignement digestif actif', 'Active gastrointestinal bleeding')],
    prep: [t('Pas de contraste oral : il masquerait le saignement.', 'No oral contrast: it would hide the bleeding.')],
    position: supineArmsUp,
    breathing: t('Apnée, toujours la même pour toutes les phases.', 'Breath-hold, always the same one for every phase.'),
    phases: [
      { name: plain, timing: none, range: domeToSymph },
      { name: arterial, timing: t('Suivi de bolus dans l’aorte, au niveau du tronc cœliaque', 'Bolus tracking in the aorta, at the coeliac trunk'), range: domeToSymph },
      { name: portal, timing: t('45 s après le temps artériel', '45 s after the arterial phase'), range: domeToSymph }
    ],
    injection: { rate: t('4 mL/s', '4 mL/s'), volume: t('100 mL', '100 mL'), cannula: g1820 },
    recons: [ax3, mpr3, mip],
    calc: 'vessel',
    timing: ['aorta', 'portal'],
    drl: ['abdomen-pelvis'],
    sources: ['dartmouth']
  },
  {
    id: 'mesenteric',
    region: 'vascular',
    name: t('Ischémie mésentérique', 'Mesenteric ischaemia'),
    aka: ['ischemie', 'ischemia', 'AMS', 'SMA', 'infarctus mesenterique', 'mesenterique'],
    contrast: 'iv',
    indications: [t('Douleur abdominale brutale, suspicion d’ischémie', 'Sudden abdominal pain, suspected ischaemia')],
    position: supineArmsUp,
    breathing: t('Apnée.', 'Breath-hold.'),
    phases: [
      {
        name: t('Double bolus : veines et artères en un passage', 'Split bolus: veins and arteries in one scan'),
        timing: t('2ᵉ injection 25 s après la fin de la 1ʳᵉ, départ à 100 UH dans l’aorte au-dessus du tronc cœliaque', '2nd injection 25 s after the end of the 1st, start at 100 HU in the aorta above the coeliac trunk'),
        range: domeToSymph
      }
    ],
    injection: { rate: t('4 mL/s', '4 mL/s'), volume: t('100 mL puis 50 mL', '100 mL then 50 mL'), cannula: g1820 },
    recons: [thin, mpr3, mip],
    tips: [t('C’est la technique d’un seul hôpital. Demandez au radiologue s’il préfère des temps artériel et portal séparés.', 'This is one hospital’s technique. Ask the radiologist if separate arterial and portal phases are preferred.')],
    calc: 'vessel',
    timing: ['aorta', 'portal'],
    drl: ['abdomen-pelvis'],
    sources: ['dartmouth']
  },
  {
    id: 'runoff',
    region: 'vascular',
    name: t('Membres inférieurs (artères)', 'Lower limb arteries (run-off)'),
    aka: ['AOMI', 'arteriopathie', 'PAD', 'claudication', 'ischemie de jambe', 'runoff', 'membres inferieurs', 'angioscanner'],
    contrast: 'iv',
    indications: [t('Artériopathie, claudication', 'Arterial disease, claudication'), t('Ischémie aiguë', 'Acute ischaemia'), t('Traumatisme vasculaire', 'Vascular injury')],
    position: t('Décubitus dorsal, pieds en premier, pieds maintenus ensemble.', 'Supine, feet first, feet held together.'),
    breathing: t('Apnée pendant l’abdomen.', 'Breath-hold during the abdomen.'),
    phases: [
      { name: arterial, timing: t('8 s après 150 UH dans l’aorte au-dessus des artères rénales', '8 s after 150 HU in the aorta above the renal arteries'), range: t('Diaphragme → orteils', 'Diaphragm → toes') },
      { name: t('Second passage', 'Second scan'), timing: t('Immédiatement après', 'Immediately after'), range: t('Genoux → orteils', 'Knees → toes') }
    ],
    injection: { rate: t('4 à 5 mL/s', '4 to 5 mL/s'), volume: t('100 mL', '100 mL'), cannula: g1820 },
    recons: [thin, mip],
    tips: [t('Le second passage rattrape les artères de jambe si le contraste arrive en retard.', 'The second scan catches the calf arteries when the contrast arrives late.')],
    calc: 'vessel',
    timing: ['aorta'],
    sources: ['utsw', 'dartmouth', 'cirtaciVasc']
  },
  {
    id: 'upper-limb-artery',
    region: 'vascular',
    name: t('Membre supérieur (artères)', 'Upper limb arteries'),
    aka: ['bras', 'arm', 'main', 'fistule', 'subclaviere', 'subclavian', 'angioscanner'],
    contrast: 'iv',
    indications: [t('Ischémie ou traumatisme du membre supérieur', 'Ischaemia or injury of the upper limb')],
    position: t('Bras étudié au-dessus de la tête, paume vers le haut, doigts étendus.', 'Affected arm above the head, palm up, fingers straight.'),
    breathing: still,
    phases: [{ name: arterial, timing: t('Suivi de bolus dans la crosse aortique', 'Bolus tracking in the aortic arch'), range: t('Crosse aortique → bout des doigts', 'Aortic arch → fingertips') }],
    injection: { rate: t('4 à 5 mL/s', '4 to 5 mL/s'), volume: t('100 mL à 350 mg/mL', '100 mL at 350 mg/mL'), cannula: t('18 G, dans le bras sain', '18 G, in the unaffected arm') },
    recons: [thin, mip],
    calc: 'vessel',
    timing: ['aorta'],
    sources: ['dartmouth', 'cirtaciVasc']
  },
  {
    id: 'ctv',
    region: 'vascular',
    name: t('Phléboscanner (veines du pelvis et des jambes)', 'CT venography (pelvis and legs)'),
    aka: ['phlebite', 'TVP', 'DVT', 'thrombose', 'veine cave', 'CTV', 'varices', 'phleboscanner'],
    contrast: 'iv',
    indications: [t('Thrombose veineuse', 'Venous thrombosis'), t('Syndrome post-thrombotique', 'Post-thrombotic syndrome'), t('Compression veineuse', 'Venous compression')],
    position: t('Décubitus dorsal, pieds en premier.', 'Supine, feet first.'),
    breathing: t('Sans consigne pour les jambes, apnée pour l’abdomen.', 'None for the legs, breath-hold for the abdomen.'),
    phases: [{ name: t('Temps veineux', 'Venous phase'), timing: t('120 s', '120 s'), range: t('Diaphragme ou crêtes iliaques → genoux (ou orteils), selon la demande', 'Diaphragm or iliac crests → knees (or toes), as requested') }],
    injection: { rate: t('4 à 5 mL/s', '4 to 5 mL/s'), volume: t('100 mL', '100 mL'), cannula: g1820 },
    recons: [thin, mpr3],
    timing: ['venous'],
    sources: ['dartmouth', 'utsw']
  },

  /* ───────── Spine and bones ───────── */
  {
    id: 'cspine',
    region: 'bone',
    name: t('Rachis cervical', 'Cervical spine'),
    aka: ['cou', 'neck', 'cervicales', 'whiplash', 'odontoide'],
    contrast: 'none',
    indications: [t('Traumatisme', 'Trauma'), t('Névralgie, sténose', 'Nerve pain, stenosis'), t('Contrôle postopératoire', 'Postoperative check')],
    position: t('Décubitus dorsal, épaules abaissées. Traumatisme : gardez l’immobilisation.', 'Supine, shoulders down. Trauma: keep the immobilisation on.'),
    breathing: neckHold,
    phases: [{ name: plain, timing: none, range: t('Occiput → T2', 'Occiput → T2') }],
    recons: [t('Filtre osseux : axiales, coronales et sagittales 2 mm', 'Bone kernel: axial, coronal and sagittal 2 mm'), t('Parties molles : axiales et sagittales 2 mm', 'Soft tissue: axial and sagittal 2 mm')],
    sources: ['utsw']
  },
  {
    id: 'tlspine',
    region: 'bone',
    name: t('Rachis dorso-lombaire (traumatisme)', 'Thoracic and lumbar spine (trauma)'),
    aka: ['dorsal', 'thoracique', 'thoracic', 'fracture vertebrale', 'dos'],
    contrast: 'none',
    indications: [t('Traumatisme du rachis', 'Spinal trauma'), t('Fracture, métastases', 'Fracture, metastases')],
    position: t('Décubitus dorsal, mobilisation en bloc.', 'Supine, log-roll transfer.'),
    breathing: t('Respiration calme.', 'Quiet breathing.'),
    phases: [{ name: plain, timing: none, range: t('C7 → S2', 'C7 → S2') }],
    recons: [t('Filtre osseux : axiales, coronales et sagittales 2 mm', 'Bone kernel: axial, coronal and sagittal 2 mm'), t('Parties molles : axiales et sagittales 2 mm', 'Soft tissue: axial and sagittal 2 mm')],
    tips: [t('Un TAP est fait en même temps ? Reconstruisez le rachis à partir de ses données, sans nouveau passage.', 'Chest-abdomen-pelvis scanned at the same time? Reconstruct the spine from that data, without a new scan.')],
    sources: ['utsw']
  },
  {
    id: 'lspine',
    region: 'bone',
    name: t('Rachis lombaire', 'Lumbar spine'),
    aka: ['lombaires', 'hernie discale', 'disc', 'sciatique', 'sciatica', 'canal lombaire etroit', 'lombalgie'],
    contrast: 'none',
    indications: [t('Hernie discale, sciatique', 'Disc herniation, sciatica'), t('Canal lombaire étroit', 'Spinal stenosis'), t('Fracture', 'Fracture'), t('Contrôle postopératoire', 'Postoperative check')],
    position: t('Décubitus dorsal, bien centré.', 'Supine, well centred.'),
    breathing: t('Respiration calme.', 'Quiet breathing.'),
    phases: [{ name: plain, timing: none, range: t('T12 → S2', 'T12 → S2') }],
    recons: [t('Filtre osseux : axiales, coronales et sagittales 2 mm', 'Bone kernel: axial, coronal and sagittal 2 mm'), t('Parties molles : axiales et sagittales 2 mm', 'Soft tissue: axial and sagittal 2 mm')],
    tips: [t('Infection ou tumeur : le radiologue peut demander une injection (100 mL à 3 mL/s, départ à 60 s).', 'Infection or tumour: the radiologist may ask for contrast (100 mL at 3 mL/s, scan at 60 s).')],
    drl: ['lspine'],
    sources: ['utsw', 'nrd']
  },
  bone('pelvis', t('Bassin osseux', 'Bony pelvis'), ['bassin', 'cotyle', 'acetabulum', 'sacrum', 'fracture'], t('L5 → petits trochanters', 'L5 → lesser trochanters'), t('Décubitus dorsal, bassin bien à plat.', 'Supine, pelvis level.'), [3, 4], [t('Suspicion de fracture', 'Suspected fracture'), t('Bilan avant chirurgie', 'Preoperative planning')]),
  bone('hip', t('Hanche', 'Hip'), ['femur', 'coxarthrose', 'prothese', 'col femoral'], t('Toit du cotyle → petit trochanter', 'Acetabular roof → lesser trochanter'), t('Décubitus dorsal, bassin bien à plat.', 'Supine, pelvis level.'), [3, 4]),
  bone('knee', t('Genou', 'Knee'), ['plateau tibial', 'rotule', 'patella', 'gonarthrose', 'tibial plateau'], t('Métaphyse fémorale distale → métaphyse tibiale proximale', 'Distal femoral metaphysis → proximal tibial metaphysis'), t('Décubitus dorsal, pieds en premier.', 'Supine, feet first.'), [3, 4]),
  bone('ankle-foot', t('Cheville et pied', 'Ankle and foot'), ['talus', 'calcaneus', 'calcaneum', 'lisfranc', 'cheville', 'pied'], t('Tibia distal → orteils', 'Distal tibia → toes'), t('Décubitus dorsal, pieds en premier.', 'Supine, feet first.'), [3, 4], [t('Fracture', 'Fracture'), t('Bilan avant chirurgie', 'Preoperative planning')]),
  bone('shoulder', t('Épaule', 'Shoulder'), ['humerus', 'glene', 'glenoid', 'omoplate', 'scapula', 'clavicule'], t('Au-dessus de l’acromio-claviculaire → pointe de la scapula', 'Above the acromioclavicular joint → tip of the scapula'), t('Décubitus dorsal, bras le long du corps, pouce vers le haut.', 'Supine, arm at the side, thumb up.'), [3, 4]),
  bone('elbow', t('Coude', 'Elbow'), ['tete radiale', 'radial head', 'olecrane'], t('Diaphyse humérale distale → sous la tubérosité radiale', 'Distal humeral shaft → just below the radial tuberosity'), t('Coude hors du tronc si possible, bras au-dessus de la tête.', 'Elbow away from the trunk if possible, arm above the head.'), [3, 4]),
  bone('wrist', t('Poignet', 'Wrist'), ['scaphoide', 'scaphoid', 'radius', 'carpe', 'main'], t('Métacarpiens proximaux → métaphyse radio-ulnaire distale', 'Proximal metacarpals → distal radial and ulnar metaphysis'), t('Procubitus, bras au-dessus de la tête, paume à plat sur la table.', 'Prone, arm above the head, palm flat on the table.'), [2, 3]),

  /* ───────── Children ───────── */
  {
    id: 'child-head',
    region: 'child',
    name: t('Crâne de l’enfant', 'Child’s head'),
    aka: ['pediatrie', 'pediatric', 'bebe', 'nourrisson', 'craniostenose', 'traumatisme cranien', 'cerveau'],
    contrast: 'optional',
    indications: [t('Traumatisme crânien', 'Head trauma'), t('Suspicion d’hémorragie', 'Suspected haemorrhage'), t('Craniosténose', 'Craniosynostosis'), t('IRM impossible ou trop lente', 'MRI not possible or too slow')],
    position: supineHead,
    breathing: t('Immobilité : contention douce, présence d’un parent si possible.', 'Keep still: gentle immobilisation, with a parent present if possible.'),
    phases: [{ name: plain, timing: none, range: t('Trou occipital → vertex', 'Foramen magnum → vertex') }],
    injection: { volume: childContrast },
    recons: [t('Parenchyme et filtre osseux', 'Brain and bone kernels'), t('Reformations selon l’indication, 3D pour les sutures', 'Reformats as needed, 3D for the sutures')],
    tips: [
      t('Coupes parallèles à la ligne orbite – trou occipital pour épargner le cristallin.', 'Slices parallel to the orbit – foramen magnum line to spare the lens.'),
      childAec
    ],
    drl: ['c-head-0', 'c-head-1', 'c-head-2'],
    sources: ['aapmChildHead', 'nrd', 'esur']
  },
  {
    id: 'child-chest',
    region: 'child',
    name: t('Thorax de l’enfant', 'Child’s chest'),
    aka: ['pediatrie', 'pediatric', 'poumon', 'lung', 'malformation', 'infection'],
    contrast: 'optional',
    indications: [t('Infection compliquée', 'Complicated infection'), t('Malformation', 'Congenital anomaly'), t('Tumeur', 'Tumour'), t('Traumatisme', 'Trauma')],
    position: supineArmsUp,
    breathing: childHold,
    phases: [{ name: t('Un seul passage, avec ou sans injection', 'A single scan, with or without contrast'), timing: t('Selon l’indication', 'Depends on the indication'), range: t('Apex → bases, limité à la zone utile', 'Apices → bases, limited to the region of interest') }],
    injection: { volume: childContrast },
    recons: [t('Parenchyme pulmonaire et médiastin', 'Lung and mediastinal kernels'), thin],
    tips: [childAec, childOnce],
    drl: ['c-chest-0', 'c-chest-1', 'c-chest-2'],
    sources: ['aapmChildChest', 'nrd', 'esur']
  },
  {
    id: 'child-abdomen',
    region: 'child',
    name: t('Abdomen-pelvis de l’enfant', 'Child’s abdomen-pelvis'),
    aka: ['pediatrie', 'pediatric', 'appendicite', 'appendicitis', 'nephroblastome', 'traumatisme'],
    contrast: 'optional',
    indications: [t('Appendicite compliquée, abcès', 'Complicated appendicitis, abscess'), t('Traumatisme', 'Trauma'), t('Masse abdominale', 'Abdominal mass'), t('Calculs', 'Stones')],
    position: supineArmsUp,
    breathing: childHold,
    phases: [{ name: t('Un seul passage, avec ou sans injection', 'A single scan, with or without contrast'), timing: t('Selon l’indication, choisi par le radiologue', 'Depends on the indication, chosen by the radiologist'), range: t('Dôme du foie → symphyse pubienne, limité à la zone utile', 'Top of the liver → pubic symphysis, limited to the region of interest') }],
    injection: { volume: childContrast },
    recons: [t('Axiales, coronales et sagittales', 'Axial, coronal and sagittal'), thin],
    tips: [childAec, childOnce],
    drl: ['c-ap-1', 'c-ap-2', 'c-ap-3'],
    sources: ['aapmChildAbdomen', 'nrd', 'esur']
  }
];

export const protocolById = Object.fromEntries(protocols.map((p) => [p.id, p])) as Record<string, CtProtocol>;
