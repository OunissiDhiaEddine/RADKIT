import type { Incidence } from '../types';
import { t } from '../t';

const seatedArm = t(
  'Patient assis en bout de table, épaule abaissée à hauteur de la table pour que bras et avant-bras reposent dans le même plan horizontal.',
  'Patient seated at the end of the table, shoulder lowered to table height so that the arm and forearm rest in the same horizontal plane.'
);
const shield = t('Protection gonadique / tablier plombé sur les cuisses du patient assis.', 'Lead apron over the lap of the seated patient.');

/** Hand, thumb, wrist and elbow complements, humerus, shoulder girdle. */
export const upperMore: Incidence[] = [
  {
    id: 'hand-lat',
    part: 'hand',
    name: t('Main de profil', 'Hand lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['main profil', 'profil main', 'doigts en éventail', 'fan lateral', 'corps étranger main'],
    description: t(
      'Profil strict de la main : montre le déplacement antéro-postérieur des fractures des métacarpiens et la localisation en profondeur d’un corps étranger. Variante « en éventail » pour dégager les phalanges.',
      'True lateral of the hand: shows antero-posterior displacement of metacarpal fractures and the depth of a foreign body. A “fan” variant separates the phalanges.'
    ),
    positioning: [
      t('Patient assis en bout de table, coude fléchi à 90°, avant-bras posé sur la table.', 'Patient seated at the end of the table, elbow flexed at 90°, forearm resting on the table.'),
      t('Main de profil strict : bord ulnaire (5e doigt) contre le détecteur, pouce en haut, en avant des autres doigts.', 'Hand in true lateral: ulnar side (little finger) on the detector, thumb uppermost and in front of the other fingers.'),
      t('Doigts tendus et superposés ; pour les phalanges, les écarter en éventail sur une cale.', 'Fingers extended and superimposed; for the phalanges, spread them in a fan on a step wedge.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré sur la tête du 2e métacarpien (articulation métacarpo-phalangienne de l’index).', 'Centred on the head of the 2nd metacarpal (index MCP joint).')
    ],
    collimation: t('Du bout des doigts au radius distal ; bords cutanés.', 'From the fingertips to the distal radius; skin margins.'),
    criteria: [
      t('Métacarpiens superposés, extrémités distales du radius et de l’ulna superposées.', 'Metacarpals superimposed, distal radius and ulna superimposed.'),
      t('Pouce libre, sans superposition, en légère oblique.', 'Thumb free of superimposition, slightly oblique.')
    ],
    pathologies: [
      t('Déplacement et bascule des fractures des métacarpiens (col du 5e)', 'Displacement and angulation of metacarpal fractures (5th neck)'),
      t('Luxations carpo-métacarpiennes et inter-phalangiennes', 'Carpometacarpal and interphalangeal dislocations'),
      t('Localisation en profondeur d’un corps étranger', 'Depth of a foreign body')
    ],
    exposure: { kv: [55, 62], mas: [2.5, 4], sid: [100, 115], grid: false, detector: '24 × 30 cm', orientation: 'portrait' },
    tips: [shield]
  },
  {
    id: 'thumb-ap',
    part: 'hand',
    name: t('Pouce de face', 'Thumb AP'),
    projection: t('Face (AP)', 'AP'),
    aka: ['pouce face', 'pouce', 'thumb', 'Robert', 'rhizarthrose', 'trapézo-métacarpienne', 'Bennett', 'Rolando'],
    description: t(
      'Phalanges et 1er métacarpien du pouce de face, articulation trapézo-métacarpienne. Variante de Robert (rayon incliné vers le poignet) pour la base du 1er métacarpien.',
      'Thumb phalanges and 1st metacarpal in AP, trapeziometacarpal joint. Robert’s variant (beam angled toward the wrist) for the base of the 1st metacarpal.'
    ),
    positioning: [
      seatedArm,
      t('Rotation interne maximale de la main (hyperpronation) jusqu’à ce que la face postérieure du pouce (ongle) repose à plat sur le détecteur.', 'Maximal internal rotation of the hand (hyperpronation) until the posterior surface of the thumb (nail) lies flat on the detector.'),
      t('Les autres doigts sont tendus et maintenus à l’écart par l’autre main du patient.', 'The other fingers are extended and held out of the way by the patient’s other hand.')
    ],
    centralRay: [
      t('Vertical, centré sur l’articulation métacarpo-phalangienne du pouce.', 'Vertical, centred on the thumb MCP joint.'),
      t('Incidence de Robert : rayon incliné de 15° vers le poignet, centré sur la trapézo-métacarpienne.', 'Robert’s view: beam angled 15° toward the wrist, centred on the trapeziometacarpal joint.')
    ],
    collimation: t('Du bout du pouce au trapèze ; 2 cm autour du pouce.', 'From the thumb tip to the trapezium; 2 cm around the thumb.'),
    criteria: [
      t('Pouce entier de face, de la phalange distale au trapèze, sans superposition des autres doigts.', 'Whole thumb in AP, from the distal phalanx to the trapezium, free of the other fingers.'),
      t('Interlignes métacarpo-phalangien et inter-phalangien ouverts ; concavités symétriques.', 'MCP and IP joint spaces open; symmetrical shaft concavities.')
    ],
    pathologies: [
      t('Fracture de Bennett (articulaire, base du 1er métacarpien) et de Rolando (comminutive)', 'Bennett (intra-articular, base of 1st metacarpal) and Rolando (comminuted) fractures'),
      t('Entorse du ligament collatéral ulnaire (« pouce du skieur »), arrachement osseux', 'Ulnar collateral ligament injury (“skier’s thumb”), avulsion fragment'),
      t('Rhizarthrose (arthrose trapézo-métacarpienne)', 'Base-of-thumb (trapeziometacarpal) osteoarthritis'),
      t('Fractures des phalanges, luxations', 'Phalangeal fractures, dislocations')
    ],
    exposure: { kv: [50, 58], mas: [1.6, 3], sid: [100, 115], grid: false, detector: '18 × 24 cm', orientation: 'portrait' },
    tips: [t('Éviter la face PA (pouce décollé du détecteur, agrandi et flou).', 'Avoid the PA (thumb lifted off the detector, magnified and blurred).')]
  },
  {
    id: 'thumb-lat',
    part: 'hand',
    name: t('Pouce de profil', 'Thumb lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['pouce profil', 'thumb lateral'],
    description: t('Complète la face du pouce : déplacement antéro-postérieur des fractures, subluxation trapézo-métacarpienne.', 'Complements the thumb AP: antero-posterior displacement of fractures, trapeziometacarpal subluxation.'),
    positioning: [
      t('Patient assis, main en pronation à plat sur le détecteur.', 'Patient seated, hand pronated flat on the detector.'),
      t('Arrondir légèrement la main et les doigts (main « en dôme ») jusqu’à ce que le pouce soit de profil strict.', 'Slightly arch the hand and fingers (“dome”) until the thumb is in true lateral.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré sur l’articulation métacarpo-phalangienne du pouce.', 'Centred on the thumb MCP joint.')
    ],
    collimation: t('Du bout du pouce au trapèze.', 'From the thumb tip to the trapezium.'),
    criteria: [
      t('Pouce de profil strict, ongle de profil.', 'Thumb in true lateral, nail in profile.'),
      t('Trapèze et base du 1er métacarpien visibles.', 'Trapezium and base of the 1st metacarpal visible.')
    ],
    pathologies: [
      t('Déplacement des fractures de la base du 1er métacarpien (Bennett)', 'Displacement of 1st metacarpal base fractures (Bennett)'),
      t('Subluxation trapézo-métacarpienne, rhizarthrose', 'Trapeziometacarpal subluxation, base-of-thumb arthritis'),
      t('Luxation métacarpo-phalangienne', 'MCP dislocation')
    ],
    exposure: { kv: [50, 58], mas: [1.6, 3], sid: [100, 115], grid: false, detector: '18 × 24 cm', orientation: 'portrait' }
  },
  {
    id: 'wrist-tunnel',
    part: 'wrist',
    name: t('Défilé du canal carpien', 'Carpal tunnel (tangential)'),
    projection: t('Axiale', 'Axial'),
    aka: ['canal carpien', 'carpal tunnel', 'Gaynor-Hart', 'hamulus', 'crochet de l’hamatum', 'pisiforme'],
    description: t(
      'Vue axiale du canal carpien : crochet de l’hamatum, pisiforme, tubercule du trapèze et face palmaire du carpe.',
      'Axial view of the carpal tunnel: hook of hamate, pisiform, trapezium ridge and the palmar surface of the carpus.'
    ),
    positioning: [
      seatedArm,
      t('Avant-bras en pronation sur le détecteur, poignet en hyperextension maximale (dorsiflexion).', 'Forearm pronated on the detector, wrist in maximal hyperextension (dorsiflexion).'),
      t('Le patient tire ses doigts vers lui avec l’autre main ou une bande ; main légèrement tournée vers le radial pour dégager l’hamatum.', 'The patient pulls the fingers back with the other hand or a strap; hand rotated slightly radially to clear the hamate.')
    ],
    centralRay: [
      t('Incliné de 25 à 30° par rapport au grand axe de la main, dirigé vers la paume.', 'Angled 25 to 30° to the long axis of the hand, directed at the palm.'),
      t('Centré 2 à 3 cm en aval de la base du 3e métacarpien (centre de la paume).', 'Centred 2 to 3 cm distal to the base of the 3rd metacarpal (centre of the palm).')
    ],
    collimation: t('Serrée sur le carpe, environ 8 × 8 cm.', 'Tight on the carpus, about 8 × 8 cm.'),
    criteria: [
      t('Canal carpien ouvert en arc, crochet de l’hamatum de profil.', 'Carpal tunnel open as an arch, hook of hamate in profile.'),
      t('Pisiforme dégagé, sans superposition des métacarpiens.', 'Pisiform clear, metacarpals not overlapping.')
    ],
    pathologies: [
      t('Fracture du crochet de l’hamatum (golf, tennis, batte)', 'Hook of hamate fracture (golf, tennis, baseball)'),
      t('Fracture du pisiforme et du tubercule du trapèze', 'Pisiform and trapezium ridge fractures'),
      t('Calcifications, ostéophytes rétrécissant le canal carpien', 'Calcifications, osteophytes narrowing the carpal tunnel')
    ],
    exposure: { kv: [58, 65], mas: [3, 5], sid: [100, 115], grid: false, detector: '18 × 24 cm' },
    tips: [t('Le scanner est plus sensible pour les fractures de l’hamatum quand le cliché est normal mais la douleur persiste.', 'CT is more sensitive for hamate fractures when the film is normal but pain persists.')]
  },
  {
    id: 'elbow-radial-head',
    part: 'elbow',
    name: t('Coude — tête radiale (Greenspan)', 'Elbow — radial head (Coyle / Greenspan)'),
    projection: t('Profil 45°', 'Axial lateral 45°'),
    aka: ['tête radiale', 'radial head', 'Greenspan', 'Coyle', 'capitulum', 'coronoïde'],
    description: t(
      'Profil du coude avec rayon incliné : dégage la tête radiale et le capitulum de la superposition avec l’ulna et la coronoïde.',
      'Lateral elbow with an angled beam: projects the radial head and capitulum free of the ulna and coronoid process.'
    ),
    positioning: [
      seatedArm,
      t('Coude fléchi à 90°, profil strict (épicondyles superposés), main en pronation neutre, pouce en haut.', 'Elbow flexed at 90°, true lateral (epicondyles superimposed), hand in neutral, thumb up.')
    ],
    centralRay: [
      t('Incliné de 45° vers l’épaule (le long de l’humérus).', 'Angled 45° toward the shoulder (along the humerus).'),
      t('Centré sur la tête radiale (environ 2 cm en dessous de l’épicondyle latéral).', 'Centred on the radial head (about 2 cm distal to the lateral epicondyle).')
    ],
    collimation: t('Coude, 3 cm de part et d’autre de l’interligne.', 'Elbow, 3 cm either side of the joint.'),
    criteria: [
      t('Tête et col radiaux projetés en avant, sans superposition avec la coronoïde.', 'Radial head and neck projected anteriorly, free of the coronoid.'),
      t('Interligne huméro-radial ouvert.', 'Radiocapitellar joint space open.')
    ],
    pathologies: [
      t('Fracture de la tête ou du col du radius (signe du coussinet graisseux sur le profil standard)', 'Radial head or neck fracture (fat-pad sign on the standard lateral)'),
      t('Fracture du capitulum', 'Capitellar fracture'),
      t('Fracture de la coronoïde (variante avec rayon incliné vers la main, Coyle)', 'Coronoid fracture (variant with the beam toward the hand, Coyle)')
    ],
    exposure: { kv: [60, 68], mas: [3, 5], sid: [100, 115], grid: false, detector: '18 × 24 cm' },
    tips: [t('Utile quand le profil montre un épanchement (coussinet graisseux postérieur) sans fracture visible.', 'Useful when the lateral shows an effusion (posterior fat pad) without a visible fracture.')]
  },
  // ───────────── Arm (humerus) ─────────────
  {
    id: 'humerus-ap',
    part: 'arm',
    name: t('Humérus de face', 'Humerus AP'),
    projection: t('AP', 'AP'),
    aka: ['bras face', 'humérus', 'humerus', 'diaphyse humérale', 'arm'],
    description: t('Humérus en entier avec l’épaule et le coude. Fractures diaphysaires et du col chirurgical, lésions osseuses.', 'Whole humerus with the shoulder and elbow joints. Shaft and surgical-neck fractures, bone lesions.'),
    positioning: [
      t('Patient debout ou assis dos au détecteur (ou couché), légèrement tourné vers le côté examiné.', 'Patient standing or seated with the back to the detector (or supine), turned slightly toward the side examined.'),
      t('Bras en légère abduction, coude en extension, main en supination (paume en avant) : épicondyles parallèles au détecteur.', 'Arm slightly abducted, elbow extended, hand supinated (palm forward): epicondyles parallel to the detector.'),
      t('Le détecteur inclut l’épaule et le coude ; sinon, deux clichés.', 'The detector covers both shoulder and elbow; otherwise take two images.')
    ],
    centralRay: [
      t('Horizontal, perpendiculaire au détecteur.', 'Horizontal, perpendicular to the detector.'),
      t('Centré au milieu de la diaphyse humérale.', 'Centred on the mid-shaft of the humerus.')
    ],
    collimation: t('De l’acromion au-delà du coude ; bords cutanés du bras.', 'From the acromion to beyond the elbow; skin margins of the arm.'),
    criteria: [
      t('Humérus en entier, articulations scapulo-humérale et du coude visibles.', 'Whole humerus with the shoulder and elbow joints visible.'),
      t('Tubercule majeur de profil latéral, épicondyles de face.', 'Greater tubercle in profile laterally, epicondyles seen face-on.')
    ],
    pathologies: [
      t('Fracture de la diaphyse humérale (attention au nerf radial)', 'Humeral shaft fracture (watch the radial nerve)'),
      t('Fracture du col chirurgical, extension d’une fracture de l’épaule', 'Surgical-neck fracture, extension of a shoulder fracture'),
      t('Lésion lytique ou condensante, métastase, fracture pathologique', 'Lytic or sclerotic lesion, metastasis, pathological fracture')
    ],
    exposure: { kv: [65, 75], mas: [5, 10], sid: [100, 115], grid: true, detector: '35 × 43 cm', orientation: 'portrait', breathing: t('Respiration suspendue', 'Suspended respiration'), note: t('Sans grille si le bras mesure moins de 10 cm d’épaisseur.', 'No grid if the arm is less than 10 cm thick.') },
    tips: [t('Fracture suspectée : ne pas tourner le bras, faire une face et un profil transthoracique ou en rayon horizontal.', 'Suspected fracture: do not rotate the arm; do an AP and a transthoracic or horizontal-beam lateral.')]
  },
  {
    id: 'humerus-lat',
    part: 'arm',
    name: t('Humérus de profil', 'Humerus lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['bras profil', 'humérus profil'],
    description: t('Complète la face : angulation et déplacement antéro-postérieur des fractures de la diaphyse.', 'Complements the AP: angulation and antero-posterior displacement of shaft fractures.'),
    positioning: [
      t('Patient debout ou assis dos au détecteur, légèrement tourné vers le côté examiné.', 'Patient standing or seated with the back to the detector, turned slightly toward the side examined.'),
      t('Coude fléchi à 90°, bras en rotation interne, dos de la main posé sur la hanche ou l’abdomen.', 'Elbow flexed at 90°, arm internally rotated, back of the hand on the hip or abdomen.'),
      t('Épicondyles perpendiculaires au détecteur.', 'Epicondyles perpendicular to the detector.')
    ],
    centralRay: [
      t('Horizontal, perpendiculaire au détecteur.', 'Horizontal, perpendicular to the detector.'),
      t('Centré au milieu de la diaphyse humérale.', 'Centred on the mid-shaft of the humerus.')
    ],
    collimation: t('De l’épaule au coude ; bords cutanés.', 'From the shoulder to the elbow; skin margins.'),
    criteria: [
      t('Épicondyles superposés, tubercule mineur de profil médial.', 'Epicondyles superimposed, lesser tubercle in profile medially.'),
      t('Épaule et coude inclus.', 'Shoulder and elbow included.')
    ],
    pathologies: [
      t('Fracture diaphysaire : angulation, déplacement, chevauchement', 'Shaft fracture: angulation, displacement, overlap'),
      t('Fracture supra-condylienne (enfant)', 'Supracondylar fracture (child)'),
      t('Lésions osseuses tumorales', 'Bone tumours')
    ],
    exposure: { kv: [65, 75], mas: [5, 10], sid: [100, 115], grid: true, detector: '35 × 43 cm', orientation: 'portrait', breathing: t('Respiration suspendue', 'Suspended respiration') },
    tips: [t('Traumatisé : profil transthoracique (bras sain levé au-dessus de la tête, rayon horizontal à travers le thorax) sans bouger le bras.', 'Trauma: transthoracic lateral (opposite arm raised above the head, horizontal beam through the chest) without moving the injured arm.')]
  },
  // ───────────── Shoulder girdle ─────────────
  {
    id: 'shoulder-axillary',
    part: 'shoulder',
    name: t('Épaule — profil axillaire', 'Shoulder — axillary view'),
    projection: t('Axillaire', 'Axial'),
    aka: ['profil axillaire', 'axillary', 'axial épaule', 'luxation épaule', 'Hill-Sachs', 'glène'],
    description: t(
      'Rapports entre la tête humérale et la glène dans le plan horizontal : affirme le sens d’une luxation (antérieure ou postérieure), montre l’acromion, la coracoïde et le bord antérieur de la glène.',
      'Humeral head – glenoid relationship in the axial plane: confirms the direction of a dislocation (anterior or posterior), shows the acromion, coracoid and the anterior glenoid rim.'
    ),
    positioning: [
      t('Patient en décubitus dorsal, épaule examinée surélevée de 5 cm sur un coussin.', 'Patient supine, shoulder examined raised 5 cm on a pad.'),
      t('Bras en abduction de 90° (ou autant que toléré), en rotation externe, paume vers le haut.', 'Arm abducted 90° (or as far as tolerated), externally rotated, palm up.'),
      t('Détecteur vertical au-dessus de l’épaule, appuyé contre le cou.', 'Detector vertical above the shoulder, pressed against the neck.')
    ],
    centralRay: [
      t('Horizontal, entrant dans le creux axillaire, incliné de 15 à 30° vers la ligne médiane.', 'Horizontal, entering the axilla, angled 15 to 30° medially.'),
      t('Perpendiculaire au détecteur, centré sur la tête humérale.', 'Perpendicular to the detector, centred on the humeral head.')
    ],
    collimation: t('Tête humérale, glène, acromion et coracoïde.', 'Humeral head, glenoid, acromion and coracoid.'),
    criteria: [
      t('Tête humérale centrée sur la glène (épaule normale), acromion et coracoïde visibles.', 'Humeral head centred on the glenoid (normal), acromion and coracoid visible.'),
      t('Petit tubercule de profil en avant.', 'Lesser tubercle in profile anteriorly.')
    ],
    pathologies: [
      t('Luxation antérieure ou postérieure (la postérieure est souvent manquée sur la face)', 'Anterior or posterior dislocation (posterior is often missed on the AP)'),
      t('Encoche de Hill-Sachs, fracture du rebord glénoïdien (Bankart osseux)', 'Hill-Sachs defect, glenoid rim fracture (bony Bankart)'),
      t('Fracture de l’acromion, de la coracoïde, du col huméral', 'Fractures of the acromion, coracoid, humeral neck')
    ],
    exposure: { kv: [70, 78], mas: [6, 10], sid: [100, 115], grid: false, detector: '24 × 30 cm', breathing: t('Respiration suspendue', 'Suspended respiration') },
    tips: [t('Si l’abduction est impossible : profil de Lamy (omoplate en Y) ou incidence de Velpeau avec l’écharpe en place.', 'If abduction is impossible: scapular Y view or Velpeau axial with the sling on.')]
  },
  {
    id: 'ac-joints',
    part: 'shoulder',
    name: t('Articulations acromio-claviculaires (face comparative)', 'Acromioclavicular joints (bilateral AP)'),
    projection: t('AP bilatérale', 'Bilateral AP'),
    aka: ['acromio claviculaire', 'AC', 'acromio-claviculaire', 'disjonction', 'Rockwood', 'Zanca'],
    description: t(
      'Les deux articulations acromio-claviculaires sur un même cliché, avec et sans charge : compare la hauteur des clavicules et la distance coraco-claviculaire.',
      'Both acromioclavicular joints on one image, with and without weights: compares clavicle height and the coracoclavicular distance.'
    ),
    positioning: [
      t('Patient debout dos au détecteur, bras pendants, poids réparti sur les deux pieds, sans rotation.', 'Patient standing with the back to the detector, arms hanging, weight on both feet, no rotation.'),
      t('Premier cliché sans charge, second avec 3 à 5 kg attachés à chaque poignet (pas tenus en main).', 'First image without weights, second with 3 to 5 kg attached to each wrist (not held in the hands).')
    ],
    centralRay: [
      t('Horizontal, ou incliné de 10 à 15° vers le haut (variante de Zanca : 10–15° céphalique sur une seule articulation).', 'Horizontal, or angled 10 to 15° cephalad (Zanca view: 10–15° cephalad on one joint).'),
      t('Centré sur la ligne médiane, 2 à 3 cm au-dessus de l’incisure jugulaire.', 'Centred on the midline, 2 to 3 cm above the jugular notch.')
    ],
    collimation: t('Les deux épaules, bande horizontale de 10 à 12 cm de hauteur.', 'Both shoulders, a horizontal band 10 to 12 cm high.'),
    criteria: [
      t('Les deux articulations acromio-claviculaires sur le même cliché, symétriques.', 'Both AC joints on the same image, symmetrical.'),
      t('Interlignes acromio-claviculaires visibles, non superposés à l’épine de l’omoplate.', 'AC joint spaces visible, clear of the scapular spine.')
    ],
    pathologies: [
      t('Disjonction acromio-claviculaire (stades de Rockwood) : clavicule surélevée', 'Acromioclavicular separation (Rockwood grades): elevated clavicle'),
      t('Fracture de l’extrémité latérale de la clavicule', 'Lateral (distal) clavicle fracture'),
      t('Arthrose acromio-claviculaire, ostéolyse de la clavicule distale', 'AC osteoarthritis, distal clavicle osteolysis')
    ],
    exposure: { kv: [65, 75], mas: [5, 10], sid: [150, 180], grid: true, detector: '35 × 43 cm', orientation: 'landscape', breathing: t('Respiration suspendue', 'Suspended respiration'), note: t('Grande distance pour limiter l’agrandissement différentiel des deux côtés.', 'Long SID to limit differential magnification of the two sides.') }
  },
  {
    id: 'clavicle-axial',
    part: 'shoulder',
    name: t('Clavicule — incidence ascendante', 'Clavicle — AP axial'),
    projection: t('Ascendante', 'AP axial'),
    aka: ['clavicule ascendante', 'clavicle axial', 'clavicule tangentielle'],
    description: t('Complète la face : le rayon ascendant projette la clavicule au-dessus des côtes et de l’omoplate, et montre le déplacement vertical des fractures.', 'Complements the AP: the cephalic beam projects the clavicle above the ribs and scapula and shows vertical displacement of fractures.'),
    positioning: [
      t('Patient debout ou couché, dos contre le détecteur, bras le long du corps.', 'Patient standing or supine, back against the detector, arms by the sides.'),
      t('Tête tournée du côté opposé, épaule examinée contre le détecteur.', 'Head turned away, the shoulder examined against the detector.')
    ],
    centralRay: [
      t('Incliné de 15 à 30° vers le haut (moins chez les sujets forts, plus chez les minces).', 'Angled 15 to 30° cephalad (less for broad patients, more for thin ones).'),
      t('Centré au milieu de la clavicule.', 'Centred on the mid-clavicle.')
    ],
    collimation: t('Clavicule entière, de l’articulation sterno-claviculaire à l’acromion.', 'Whole clavicle, from the sternoclavicular joint to the acromion.'),
    criteria: [
      t('Clavicule projetée au-dessus des côtes, seule l’extrémité médiale se superpose.', 'Clavicle projected above the ribs; only the medial end overlaps.'),
      t('Articulations sterno-claviculaire et acromio-claviculaire incluses.', 'Sternoclavicular and acromioclavicular joints included.')
    ],
    pathologies: [
      t('Fracture de la clavicule (tiers moyen surtout) et son déplacement vertical', 'Clavicle fracture (mostly middle third) and its vertical displacement'),
      t('Pseudarthrose, cal vicieux', 'Non-union, malunion')
    ],
    exposure: { kv: [65, 75], mas: [5, 8], sid: [100, 115], grid: true, detector: '24 × 30 cm', orientation: 'landscape', breathing: t('Respiration suspendue', 'Suspended respiration') }
  }
];
