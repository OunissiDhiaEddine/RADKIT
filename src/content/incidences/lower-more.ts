import type { Incidence } from '../types';
import { t } from '../t';

const gonads = t('Protection gonadique si elle ne masque pas la région à étudier.', 'Gonad shielding when it does not hide the area of interest.');

/** Femur, leg, notch, weight-bearing foot, sacroiliac joints and cross-table hip. */
export const lowerMore: Incidence[] = [
  // ───────────── Thigh (femur) ─────────────
  {
    id: 'femur-ap',
    part: 'thigh',
    name: t('Fémur de face', 'Femur AP'),
    projection: t('AP', 'AP'),
    aka: ['fémur', 'femur', 'cuisse', 'thigh', 'diaphyse fémorale'],
    description: t('Diaphyse fémorale avec la hanche ou le genou : fractures, contrôle d’enclouage, lésions osseuses.', 'Femoral shaft with the hip or knee: fractures, nail follow-up, bone lesions.'),
    positioning: [
      t('Patient en décubitus dorsal, membre inférieur en extension.', 'Patient supine, lower limb extended.'),
      t('Rotation interne de 15° du membre (pied en dedans) sauf si une fracture du col est suspectée.', '15° internal rotation of the limb (foot turned in) unless a femoral neck fracture is suspected.'),
      t('Détecteur de 43 cm : inclure le genou, et la hanche sur un second cliché si le fémur dépasse.', '43 cm detector: include the knee, and the hip on a second image if the femur is longer.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré au milieu de la cuisse (ou de la zone à étudier).', 'Centred on the mid-thigh (or the area of interest).')
    ],
    collimation: t('Fémur entier ou au moins l’articulation la plus proche de la lésion ; bords cutanés.', 'Whole femur or at least the joint nearest the lesion; skin margins.'),
    criteria: [
      t('Diaphyse fémorale entière avec au moins une articulation.', 'Whole femoral shaft with at least one joint.'),
      t('Petit trochanter peu visible (bonne rotation interne), condyles symétriques.', 'Lesser trochanter barely visible (good internal rotation), symmetrical condyles.')
    ],
    pathologies: [
      t('Fracture diaphysaire du fémur, fracture sur prothèse', 'Femoral shaft fracture, periprosthetic fracture'),
      t('Fracture atypique (sous-trochantérienne, bisphosphonates)', 'Atypical (subtrochanteric) fracture on bisphosphonates'),
      t('Métastase, tumeur osseuse, ostéomyélite', 'Metastasis, bone tumour, osteomyelitis')
    ],
    exposure: { kv: [70, 80], mas: [10, 20], sid: [100, 115], grid: true, detector: '35 × 43 cm', orientation: 'portrait', aec: t('Cellule centrale', 'Central chamber') },
    tips: [t('Effet talon : cathode (côté le plus épais) vers la hanche.', 'Heel effect: cathode (thicker end) toward the hip.'), gonads]
  },
  {
    id: 'femur-lat',
    part: 'thigh',
    name: t('Fémur de profil', 'Femur lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['fémur profil', 'femur lateral', 'cuisse profil'],
    description: t('Complète la face : angulation et déplacement antéro-postérieur des fractures du fémur.', 'Complements the AP: angulation and antero-posterior displacement of femoral fractures.'),
    positioning: [
      t('Patient couché sur le côté examiné, genou fléchi à 45°.', 'Patient lying on the side examined, knee flexed 45°.'),
      t('Membre opposé passé en arrière, sur un coussin, pour ne pas se superposer.', 'Opposite leg moved behind, on a pad, so that it does not overlap.'),
      t('Traumatisé : ne pas tourner, profil en rayon horizontal, détecteur vertical contre la cuisse.', 'Trauma: do not turn the patient; horizontal-beam lateral, detector vertical against the thigh.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré au milieu de la cuisse.', 'Centred on the mid-thigh.')
    ],
    collimation: t('Fémur avec le genou (ou la hanche) ; bords cutanés.', 'Femur with the knee (or hip); skin margins.'),
    criteria: [
      t('Condyles fémoraux superposés.', 'Femoral condyles superimposed.'),
      t('Fémur opposé hors du champ.', 'Opposite femur out of the field.')
    ],
    pathologies: [
      t('Fracture diaphysaire : angulation, chevauchement', 'Shaft fracture: angulation, overlap'),
      t('Fracture supra-condylienne', 'Supracondylar fracture'),
      t('Contrôle de matériel (clou, plaque)', 'Hardware check (nail, plate)')
    ],
    exposure: { kv: [70, 80], mas: [10, 20], sid: [100, 115], grid: true, detector: '35 × 43 cm', orientation: 'portrait' },
    tips: [gonads]
  },
  // ───────────── Leg (tibia and fibula) ─────────────
  {
    id: 'leg-ap',
    part: 'leg',
    name: t('Jambe de face', 'Tibia and fibula AP'),
    projection: t('AP', 'AP'),
    aka: ['jambe', 'tibia', 'fibula', 'péroné', 'leg', 'tib fib'],
    description: t('Tibia et fibula entiers avec le genou et la cheville : fractures de jambe, fractures de fatigue, lésions osseuses.', 'Whole tibia and fibula with the knee and ankle: leg fractures, stress fractures, bone lesions.'),
    positioning: [
      t('Patient en décubitus dorsal, jambe en extension sur le détecteur.', 'Patient supine, leg extended on the detector.'),
      t('Pied vertical, sans rotation : condyles fémoraux parallèles au détecteur.', 'Foot vertical, no rotation: femoral condyles parallel to the detector.'),
      t('Genou et cheville inclus (détecteur en diagonale si nécessaire).', 'Knee and ankle included (detector placed diagonally if needed).')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré au milieu de la jambe.', 'Centred on the mid-leg.')
    ],
    collimation: t('Du genou à la cheville ; bords cutanés.', 'From the knee to the ankle; skin margins.'),
    criteria: [
      t('Genou et cheville visibles sur le même cliché.', 'Knee and ankle on the same image.'),
      t('Légère superposition tibio-fibulaire aux deux extrémités.', 'Slight tibiofibular overlap at both ends.')
    ],
    pathologies: [
      t('Fracture de jambe (tibia, fibula), fracture spiroïde', 'Tibial and fibular fractures, spiral fracture'),
      t('Fracture de Maisonneuve (fibula proximale avec lésion de cheville)', 'Maisonneuve fracture (proximal fibula with ankle injury)'),
      t('Fracture de fatigue, périostite, ostéomyélite', 'Stress fracture, periostitis, osteomyelitis')
    ],
    exposure: { kv: [60, 70], mas: [4, 8], sid: [100, 115], grid: false, detector: '35 × 43 cm', orientation: 'portrait' },
    tips: [t('Toujours inclure les deux articulations : une fracture spiroïde du tibia s’accompagne souvent d’une fracture haute de la fibula.', 'Always include both joints: a spiral tibial fracture often comes with a high fibular fracture.')]
  },
  {
    id: 'leg-lat',
    part: 'leg',
    name: t('Jambe de profil', 'Tibia and fibula lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['jambe profil', 'tibia profil'],
    description: t('Complète la face : déplacement et angulation antéro-postérieure des fractures de jambe.', 'Complements the AP: antero-posterior displacement and angulation of leg fractures.'),
    positioning: [
      t('Patient couché sur le côté examiné, genou fléchi à 45°.', 'Patient lying on the side examined, knee flexed 45°.'),
      t('Rotule perpendiculaire au détecteur, jambe opposée en arrière.', 'Patella perpendicular to the detector, opposite leg behind.'),
      t('Traumatisé : profil en rayon horizontal sans bouger la jambe.', 'Trauma: horizontal-beam lateral without moving the leg.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré au milieu de la jambe.', 'Centred on the mid-leg.')
    ],
    collimation: t('Du genou à la cheville.', 'From the knee to the ankle.'),
    criteria: [
      t('Condyles fémoraux et tibiaux superposés ; fibula en arrière du tibia.', 'Femoral and tibial condyles superimposed; fibula behind the tibia.'),
      t('Genou et cheville inclus.', 'Knee and ankle included.')
    ],
    pathologies: [
      t('Fracture de jambe : déplacement, angulation', 'Leg fracture: displacement, angulation'),
      t('Fracture de fatigue (cortex antérieur du tibia)', 'Stress fracture (anterior tibial cortex)')
    ],
    exposure: { kv: [60, 70], mas: [4, 8], sid: [100, 115], grid: false, detector: '35 × 43 cm', orientation: 'portrait' }
  },
  {
    id: 'knee-notch',
    part: 'knee',
    name: t('Genou — échancrure intercondylienne (tunnel)', 'Knee — intercondylar notch (tunnel)'),
    projection: t('Tunnel', 'Tunnel'),
    aka: ['échancrure', 'echancrure', 'tunnel', 'notch', 'Béclère', 'Camp-Coventry', 'Holmblad', 'ostéochondrite', 'corps étranger genou'],
    description: t(
      'Dégage l’échancrure intercondylienne, les épines tibiales et la face postérieure des condyles fémoraux.',
      'Shows the intercondylar notch, the tibial spines and the posterior surfaces of the femoral condyles.'
    ),
    positioning: [
      t('Patient en décubitus ventral, genou fléchi de 40 à 50°, pied posé sur un support (Camp-Coventry).', 'Patient prone, knee flexed 40 to 50°, foot resting on a support (Camp-Coventry).'),
      t('Variante en décubitus dorsal (Béclère) : genou fléchi sur un coussin, détecteur sous le genou.', 'Supine variant (Béclère): knee flexed over a pad, detector under the knee.'),
      t('Pas de rotation de la jambe.', 'No rotation of the leg.')
    ],
    centralRay: [
      t('Perpendiculaire à la jambe (incliné de 40 à 50° vers les pieds en décubitus ventral).', 'Perpendicular to the leg (angled 40 to 50° caudally when prone).'),
      t('Centré sur le creux poplité, sur l’interligne du genou.', 'Centred on the popliteal crease, on the knee joint.')
    ],
    collimation: t('Genou, 5 cm de part et d’autre de l’interligne.', 'Knee, 5 cm either side of the joint.'),
    criteria: [
      t('Échancrure intercondylienne ouverte, de profil.', 'Intercondylar notch open, in profile.'),
      t('Épines tibiales et interligne fémoro-tibial visibles, pas de rotation.', 'Tibial spines and femorotibial joint visible, no rotation.')
    ],
    pathologies: [
      t('Ostéochondrite disséquante du condyle fémoral médial', 'Osteochondritis dissecans of the medial femoral condyle'),
      t('Corps étrangers intra-articulaires', 'Intra-articular loose bodies'),
      t('Fracture des épines tibiales (arrachement du LCA)', 'Tibial spine fracture (ACL avulsion)'),
      t('Ostéophytes de l’échancrure, arthrose', 'Notch osteophytes, osteoarthritis')
    ],
    exposure: { kv: [62, 70], mas: [4, 8], sid: [100, 115], grid: false, detector: '24 × 30 cm', orientation: 'portrait' }
  },
  {
    id: 'foot-lat-wb',
    part: 'foot',
    name: t('Pied de profil en charge', 'Foot lateral (weight-bearing)'),
    projection: t('Profil en charge', 'Weight-bearing lateral'),
    aka: ['pied en charge', 'pied profil en charge', 'pied plat', 'pied creux', 'Djian', 'Méary', 'weight bearing foot', 'appui'],
    description: t('Profil du pied debout, en appui : étudie l’arche plantaire et les angles de la statique du pied (pied plat, pied creux).', 'Lateral foot standing, weight-bearing: assesses the longitudinal arch and foot alignment angles (flat foot, cavus foot).'),
    positioning: [
      t('Patient debout sur un podium radiotransparent, poids réparti sur les deux pieds.', 'Patient standing on a radiolucent platform, weight on both feet.'),
      t('Détecteur vertical dans la fente du podium, contre le bord médial du pied examiné.', 'Detector vertical in the platform slot, against the medial side of the foot examined.'),
      t('Pied parallèle au détecteur, pied opposé en arrière ou de l’autre côté de la fente.', 'Foot parallel to the detector, other foot behind or on the other side of the slot.')
    ],
    centralRay: [
      t('Horizontal, latéro-médial, perpendiculaire au détecteur.', 'Horizontal, lateromedial, perpendicular to the detector.'),
      t('Centré sur la base du 5e métatarsien, au niveau de la plante (l’appui doit être visible).', 'Centred on the base of the 5th metatarsal, low enough to show the weight-bearing surface.')
    ],
    collimation: t('Pied entier et cheville, surface d’appui incluse.', 'Whole foot and ankle, standing surface included.'),
    criteria: [
      t('Profil strict : dôme du talus unique, malléoles superposées.', 'True lateral: single talar dome, malleoli superimposed.'),
      t('Plan d’appui visible sous le calcanéum et les têtes métatarsiennes.', 'Weight-bearing surface visible under the calcaneus and metatarsal heads.')
    ],
    pathologies: [
      t('Pied plat (angle de Djian-Annonier ouvert > 130°), pied creux (< 115°)', 'Flat foot (Djian-Annonier angle > 130°), cavus foot (< 115°)'),
      t('Ligne de Méary (talus – 1er métatarsien) rompue', 'Broken Méary line (talus – 1st metatarsal)'),
      t('Arthrose médio-tarsienne, épine calcanéenne', 'Midfoot arthritis, calcaneal spur')
    ],
    exposure: { kv: [58, 65], mas: [4, 6], sid: [100, 115], grid: false, detector: '24 × 30 cm', orientation: 'landscape' },
    tips: [t('Faire les deux pieds pour comparer ; la face dorso-plantaire en charge complète le bilan.', 'Do both feet for comparison; a weight-bearing DP completes the study.')]
  },
  // ───────────── Pelvis ─────────────
  {
    id: 'sacroiliac',
    part: 'hip',
    name: t('Articulations sacro-iliaques', 'Sacroiliac joints'),
    projection: t('AP ascendante', 'AP axial'),
    aka: ['sacro iliaque', 'sacro-iliaques', 'SI joints', 'sacroiliite', 'spondylarthrite', 'Ferguson'],
    description: t('Les deux articulations sacro-iliaques de face avec rayon ascendant, qui déroule le sacrum et ouvre les interlignes.', 'Both sacroiliac joints with a cephalic beam that unfolds the sacrum and opens the joint spaces.'),
    positioning: [
      t('Patient en décubitus dorsal, genoux légèrement fléchis sur un coussin.', 'Patient supine, knees slightly flexed on a pad.'),
      t('Bassin de face, sans rotation (épines iliaques antéro-supérieures à égale distance de la table).', 'Pelvis straight, no rotation (ASIS equidistant from the table).')
    ],
    centralRay: [
      t('Incliné de 25 à 30° vers la tête (jusqu’à 35° chez la femme).', 'Angled 25 to 30° cephalad (up to 35° in women).'),
      t('Centré sur la ligne médiane, environ 5 cm sous la ligne des épines iliaques antéro-supérieures.', 'Centred on the midline about 5 cm below the line joining the ASIS.')
    ],
    collimation: t('Les deux articulations sacro-iliaques et le sacrum.', 'Both sacroiliac joints and the sacrum.'),
    criteria: [
      t('Sacrum déroulé, interlignes sacro-iliaques ouverts et symétriques.', 'Sacrum unfolded, SI joint spaces open and symmetrical.'),
      t('Symphyse et L5 projetées à distance.', 'Symphysis and L5 projected clear.')
    ],
    pathologies: [
      t('Sacro-iliite (spondylarthrite ankylosante) : érosions, condensation, ankylose', 'Sacroiliitis (ankylosing spondylitis): erosions, sclerosis, fusion'),
      t('Sacro-iliite infectieuse', 'Septic sacroiliitis'),
      t('Disjonction sacro-iliaque traumatique, fracture du sacrum', 'Traumatic SI diastasis, sacral fracture')
    ],
    exposure: { kv: [75, 85], mas: [20, 40], sid: [100, 115], grid: true, detector: '24 × 30 cm', orientation: 'landscape', breathing: t('Expiration bloquée', 'Expiration, held') },
    tips: [t('Les obliques sacro-iliaques (25° de chaque côté) ne sont plus guère faites : l’IRM explore mieux la sacro-iliite débutante.', 'SI obliques (25° each side) are rarely done now: MRI is better for early sacroiliitis.'), gonads]
  },
  {
    id: 'hip-crosstable',
    part: 'hip',
    name: t('Hanche — profil chirurgical (rayon horizontal)', 'Hip — cross-table lateral'),
    projection: t('Profil chirurgical', 'Cross-table lateral'),
    aka: ['profil chirurgical', 'cross table', 'Danelius-Miller', 'rayon horizontal hanche', 'col fémoral profil', 'Arcelin'],
    description: t(
      'Profil de la hanche en rayon horizontal sans mobiliser le membre atteint : incidence du traumatisé (fracture du col) et du contrôle post-opératoire.',
      'Horizontal-beam lateral of the hip without moving the injured limb: the trauma view (femoral neck fracture) and post-operative check.'
    ),
    positioning: [
      t('Patient en décubitus dorsal, membre examiné en extension (rotation interne de 15° seulement si pas de fracture suspectée).', 'Patient supine, limb examined extended (15° internal rotation only if no fracture is suspected).'),
      t('Hanche et genou opposés fléchis à 90°, jambe posée sur un support hors du champ.', 'Opposite hip and knee flexed 90°, leg on a support out of the field.'),
      t('Détecteur vertical contre le flanc, au-dessus de la crête iliaque, parallèle au col fémoral (environ 45°).', 'Detector vertical against the flank above the iliac crest, parallel to the femoral neck (about 45°).')
    ],
    centralRay: [
      t('Horizontal, entrant à la face médiale de la cuisse, perpendiculaire au col fémoral et au détecteur.', 'Horizontal, entering the medial thigh, perpendicular to the femoral neck and the detector.'),
      t('Centré sur le col fémoral (pli de l’aine).', 'Centred on the femoral neck (groin crease).')
    ],
    collimation: t('Tête, col et région trochantérienne.', 'Femoral head, neck and trochanteric region.'),
    criteria: [
      t('Col fémoral de profil, tête dans l’acétabulum.', 'Femoral neck in profile, head within the acetabulum.'),
      t('Petit trochanter visible en arrière, pas de superposition de la cuisse opposée.', 'Lesser trochanter seen posteriorly, opposite thigh out of the field.')
    ],
    pathologies: [
      t('Fracture du col fémoral : bascule postérieure (classification de Garden)', 'Femoral neck fracture: posterior tilt (Garden classification)'),
      t('Luxation de hanche, luxation de prothèse', 'Hip dislocation, prosthetic dislocation'),
      t('Épiphysiolyse fémorale supérieure (adolescent)', 'Slipped capital femoral epiphysis (adolescent)'),
      t('Contrôle de prothèse ou d’ostéosynthèse', 'Prosthesis or fixation check')
    ],
    exposure: { kv: [75, 85], mas: [20, 40], sid: [100, 115], grid: true, detector: '24 × 30 cm', breathing: t('Respiration suspendue', 'Suspended respiration'), note: t('Grille orientée verticalement, rayon bien centré (sinon coupure de grille).', 'Grid lines vertical, beam well centred (otherwise grid cut-off).') },
    tips: [t('Ne jamais faire de Lauenstein (abduction) quand une fracture du col est suspectée.', 'Never do a frog-leg lateral when a femoral neck fracture is suspected.')]
  }
];
