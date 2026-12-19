import type { Incidence } from '../types';
import { t } from '../t';

const pregnancy = t('Vérifier l’absence de grossesse chez la femme en âge de procréer.', 'Check pregnancy status in women of childbearing age.');

/** Bony thorax, apical view and horizontal-beam abdomen. */
export const trunkMore: Incidence[] = [
  {
    id: 'ribs-ap',
    part: 'ribs',
    name: t('Gril costal de face', 'Ribs AP'),
    projection: t('AP / PA', 'AP / PA'),
    aka: ['gril costal', 'côtes', 'ribs', 'fracture de côte', 'traumatisme thoracique', 'grill costal'],
    description: t(
      'Arcs costaux au-dessus ou au-dessous du diaphragme, côté douloureux contre le détecteur. Recherche une fracture de côte et ses complications (pneumothorax, hémothorax).',
      'Ribs above or below the diaphragm, with the painful side against the detector. Looks for rib fractures and their complications (pneumothorax, haemothorax).'
    ),
    positioning: [
      t('Côtes postérieures : AP, dos contre le détecteur. Côtes antérieures : PA, face au détecteur.', 'Posterior ribs: AP, back against the detector. Anterior ribs: PA, facing the detector.'),
      t('Au-dessus du diaphragme : patient debout si possible, épaules en avant pour dégager les omoplates.', 'Above the diaphragm: patient erect if possible, shoulders rolled forward to clear the scapulae.'),
      t('Au-dessous du diaphragme : patient couché, détecteur sous la table.', 'Below the diaphragm: patient supine, detector in the Bucky.')
    ],
    centralRay: [
      t('Perpendiculaire au détecteur.', 'Perpendicular to the detector.'),
      t('Au-dessus du diaphragme : à mi-distance entre la ligne médiane et le bord latéral, 8 à 10 cm sous l’incisure jugulaire (T7). Au-dessous : entre l’appendice xiphoïde et le rebord costal.', 'Above the diaphragm: halfway between the midline and the lateral margin, 8 to 10 cm below the jugular notch (T7). Below: between the xiphoid and the costal margin.')
    ],
    collimation: t('Hémithorax examiné, ligne médiane incluse.', 'Hemithorax examined, midline included.'),
    criteria: [
      t('Côtes 1 à 10 au-dessus du diaphragme (inspiration) ou 8 à 12 au-dessous (expiration).', 'Ribs 1 to 10 above the diaphragm (inspiration) or 8 to 12 below it (expiration).'),
      t('Contraste osseux suffisant pour voir la corticale des arcs.', 'Enough bone contrast to see the rib cortex.')
    ],
    pathologies: [
      t('Fracture de côte, volet costal', 'Rib fracture, flail chest'),
      t('Pneumothorax, hémothorax associés', 'Associated pneumothorax, haemothorax'),
      t('Métastase costale, lésion lytique, cal', 'Rib metastasis, lytic lesion, callus')
    ],
    exposure: {
      kv: [70, 80],
      mas: [8, 20],
      sid: [100, 180],
      grid: true,
      detector: '35 × 43 cm',
      orientation: 'portrait',
      breathing: t('Inspiration bloquée (au-dessus du diaphragme) ; expiration bloquée (au-dessous)', 'Inspiration held (above the diaphragm); expiration held (below)'),
      note: t('kV plus bas que pour un thorax, pour le contraste osseux.', 'Lower kV than a chest film, for bone contrast.')
    },
    tips: [
      t('Toujours associer un thorax de face : la complication (pneumothorax) compte plus que la fracture.', 'Always add a chest PA: the complication (pneumothorax) matters more than the fracture.'),
      t('Placer un repère radio-opaque sur le point douloureux.', 'Place a radio-opaque marker on the point of tenderness.')
    ]
  },
  {
    id: 'ribs-oblique',
    part: 'ribs',
    name: t('Gril costal en oblique', 'Ribs oblique'),
    projection: t('Oblique 45°', 'Oblique 45°'),
    aka: ['côtes oblique', 'gril costal oblique', 'arcs axillaires', 'ribs oblique'],
    description: t('Déroule les arcs axillaires des côtes, raccourcis sur la face. Côté douloureux près du détecteur pour les côtes postérieures.', 'Unfolds the axillary portions of the ribs, foreshortened on the AP. Painful side nearest the detector for posterior ribs.'),
    positioning: [
      t('Patient debout ou couché, rotation de 45° du corps.', 'Patient erect or supine, body rotated 45°.'),
      t('Douleur postérieure ou axillaire : oblique postérieure, côté atteint contre le détecteur.', 'Posterior or axillary pain: posterior oblique, affected side against the detector.'),
      t('Douleur antérieure : oblique antérieure, côté atteint éloigné du détecteur.', 'Anterior pain: anterior oblique, affected side away from the detector.'),
      t('Bras du côté examiné levé au-dessus de la tête.', 'Arm on the side examined raised above the head.')
    ],
    centralRay: [
      t('Perpendiculaire au détecteur.', 'Perpendicular to the detector.'),
      t('Centré à mi-distance entre la ligne médiane et le bord latéral, au niveau de T7 (ou T10 sous le diaphragme).', 'Centred halfway between the midline and the lateral margin, at T7 (or T10 below the diaphragm).')
    ],
    collimation: t('Hémithorax examiné.', 'Hemithorax examined.'),
    criteria: [
      t('Arcs axillaires déroulés, sans superposition.', 'Axillary portions of the ribs unfolded, without overlap.'),
      t('Rachis projeté à distance de la zone examinée.', 'Spine projected away from the area examined.')
    ],
    pathologies: [
      t('Fracture des arcs axillaires', 'Fractures of the axillary ribs'),
      t('Cal costal, lésion osseuse', 'Rib callus, bone lesion')
    ],
    exposure: { kv: [70, 80], mas: [10, 20], sid: [100, 180], grid: true, detector: '35 × 43 cm', orientation: 'portrait', breathing: t('Inspiration bloquée (expiration sous le diaphragme)', 'Inspiration held (expiration below the diaphragm)') },
    tips: [pregnancy]
  },
  {
    id: 'sternum-lat',
    part: 'ribs',
    name: t('Sternum de profil', 'Sternum lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['sternum', 'manubrium', 'sternum profil', 'sternal fracture'],
    description: t('Sternum de profil, du manubrium à l’appendice xiphoïde : fractures après choc frontal (volant, ceinture), luxation manubrio-sternale.', 'Sternum in profile from the manubrium to the xiphoid: fractures after a frontal impact (steering wheel, seat belt), manubriosternal dislocation.'),
    positioning: [
      t('Patient debout de profil contre le détecteur (couché en traumatologie, rayon horizontal).', 'Patient standing in lateral against the detector (supine with a horizontal beam in trauma).'),
      t('Épaules et bras tirés en arrière, mains jointes dans le dos, pour dégager le sternum.', 'Shoulders and arms pulled back, hands clasped behind the back, to clear the sternum.'),
      t('Plan sagittal médian parallèle au détecteur.', 'Midsagittal plane parallel to the detector.')
    ],
    centralRay: [
      t('Horizontal, perpendiculaire au détecteur.', 'Horizontal, perpendicular to the detector.'),
      t('Centré au milieu du sternum (entre l’incisure jugulaire et l’appendice xiphoïde).', 'Centred on the mid-sternum (between the jugular notch and the xiphoid).')
    ],
    collimation: t('Sternum entier, bande de 10 à 12 cm de large.', 'Whole sternum, a band 10 to 12 cm wide.'),
    criteria: [
      t('Sternum de profil strict, non superposé aux parties molles des bras ni aux côtes.', 'Sternum in true profile, clear of the arms and ribs.'),
      t('Manubrium, corps et appendice xiphoïde visibles.', 'Manubrium, body and xiphoid visible.')
    ],
    pathologies: [
      t('Fracture du sternum (choc frontal, ceinture de sécurité)', 'Sternal fracture (frontal impact, seat belt)'),
      t('Luxation manubrio-sternale', 'Manubriosternal dislocation'),
      t('Pectus excavatum (mesures), ostéite post-sternotomie', 'Pectus excavatum (measurements), post-sternotomy osteitis')
    ],
    exposure: { kv: [70, 80], mas: [10, 20], sid: [150, 180], grid: true, detector: '24 × 30 cm', orientation: 'portrait', breathing: t('Inspiration profonde bloquée', 'Deep inspiration, held') },
    tips: [t('La face du sternum se fait en oblique antérieure droite (OAD) de 15 à 20° pour le projeter sur le cœur.', 'The frontal sternum view is a 15–20° right anterior oblique (RAO) that projects it over the heart.')]
  },
  {
    id: 'chest-lordotic',
    part: 'chest',
    name: t('Apicogramme (thorax en lordose)', 'Apical lordotic chest'),
    projection: t('AP lordose', 'AP lordotic'),
    aka: ['apicogramme', 'apex', 'sommets', 'lordotique', 'lordotic', 'Pancoast', 'apical'],
    description: t('Projette les clavicules au-dessus des sommets pulmonaires pour étudier les apex, masqués sur la face par les clavicules et les premières côtes.', 'Projects the clavicles above the lung apices to study the apices, hidden on the PA by the clavicles and first ribs.'),
    positioning: [
      t('Patient debout environ 30 cm devant le détecteur, dos au détecteur.', 'Patient standing about 30 cm in front of the detector, back to the detector.'),
      t('Il se penche en arrière jusqu’à ce que les épaules touchent le détecteur (lordose), mains sur les hanches, épaules en avant.', 'They lean back until the shoulders touch the detector (lordosis), hands on the hips, shoulders rolled forward.')
    ],
    centralRay: [
      t('Horizontal, perpendiculaire au détecteur, centré sur le milieu du sternum.', 'Horizontal, perpendicular to the detector, centred on the mid-sternum.'),
      t('Patient incapable de se cambrer : AP debout avec rayon incliné de 15 à 20° vers le haut.', 'Patient unable to lean back: erect AP with the beam angled 15 to 20° cephalad.')
    ],
    collimation: t('Des sommets au milieu des champs pulmonaires ; bords cutanés.', 'From the apices to the mid lung fields; skin margins.'),
    criteria: [
      t('Clavicules projetées au-dessus des apex, presque horizontales.', 'Clavicles projected above the apices, nearly horizontal.'),
      t('Apex entièrement visibles, sans rotation.', 'Apices fully visible, no rotation.')
    ],
    pathologies: [
      t('Lésion apicale : tuberculose, nodule, tumeur de l’apex (Pancoast-Tobias)', 'Apical lesion: tuberculosis, nodule, superior sulcus (Pancoast) tumour'),
      t('Épanchement scissural (lobe moyen, atélectasie)', 'Interlobar effusion (middle lobe atelectasis)')
    ],
    exposure: { kv: [110, 125], mas: [1.6, 4], sid: 180, grid: true, detector: '35 × 43 cm', orientation: 'landscape', breathing: t('Inspiration profonde bloquée', 'Deep inspiration, held') },
    tips: [t('Rarement demandé aujourd’hui : le scanner thoracique l’a largement remplacé.', 'Rarely requested today: chest CT has largely replaced it.')]
  },
  {
    id: 'abdomen-decubitus',
    part: 'abdomen',
    name: t('ASP en décubitus latéral gauche (rayon horizontal)', 'Abdomen left lateral decubitus'),
    projection: t('Décubitus latéral', 'Lateral decubitus'),
    aka: ['décubitus latéral', 'decubitus', 'rayon horizontal', 'pneumopéritoine', 'niveaux hydro-aériques', 'ASP couché sur le côté'],
    description: t(
      'Abdomen de face en rayon horizontal, patient couché sur le côté gauche : met en évidence un pneumopéritoine sous le flanc droit et des niveaux hydro-aériques quand le patient ne peut pas tenir debout.',
      'Frontal abdomen with a horizontal beam, patient lying on the left side: shows free air under the right flank and air-fluid levels when the patient cannot stand.'
    ),
    positioning: [
      t('Patient couché sur le côté gauche au moins 5 minutes (idéalement 10) avant l’exposition, sur un matelas radiotransparent.', 'Patient lying on the left side for at least 5 minutes (ideally 10) before the exposure, on a radiolucent pad.'),
      t('Bras au-dessus de la tête, genoux légèrement fléchis pour la stabilité.', 'Arms above the head, knees slightly flexed for stability.'),
      t('Détecteur vertical contre le dos (ou l’abdomen), sans rotation du corps.', 'Detector vertical against the back (or abdomen), no body rotation.')
    ],
    centralRay: [
      t('Horizontal, perpendiculaire au détecteur.', 'Horizontal, perpendicular to the detector.'),
      t('Centré 2 à 5 cm au-dessus des crêtes iliaques, sur la ligne médiane ; le flanc droit et la coupole droite doivent être inclus.', 'Centred 2 to 5 cm above the iliac crests on the midline; the right flank and right hemidiaphragm must be included.')
    ],
    collimation: t('Abdomen entier, flanc droit (le plus haut) et coupoles inclus.', 'Whole abdomen, upper (right) flank and diaphragm included.'),
    criteria: [
      t('Flanc droit et coupole diaphragmatique droite visibles (zone où l’air libre s’accumule).', 'Right flank and right hemidiaphragm visible (where free air collects).'),
      t('Pas de rotation : ailes iliaques et côtes symétriques.', 'No rotation: symmetrical iliac wings and ribs.')
    ],
    pathologies: [
      t('Pneumopéritoine (perforation d’organe creux)', 'Pneumoperitoneum (hollow viscus perforation)'),
      t('Occlusion intestinale : niveaux hydro-aériques', 'Bowel obstruction: air-fluid levels'),
      t('Épanchement intra-péritonéal abondant', 'Large peritoneal effusion')
    ],
    exposure: { kv: [75, 85], mas: [20, 40], sid: [100, 115], grid: true, detector: '35 × 43 cm', orientation: 'landscape', breathing: t('Expiration bloquée', 'Expiration, held') },
    tips: [
      t('Le côté gauche en bas évite de confondre l’air libre avec la poche à air gastrique.', 'Left side down avoids confusing free air with the gastric air bubble.'),
      t('Le scanner est l’examen de référence pour l’abdomen aigu ; ce cliché sert quand il n’est pas disponible.', 'CT is the reference for the acute abdomen; this view is used when CT is not available.')
    ]
  }
];
