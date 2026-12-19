import type { Incidence } from '../types';
import { t } from '../t';

const pregnancy = t('Vérifier l’absence de grossesse chez la femme en âge de procréer.', 'Check pregnancy status in women of childbearing age.');
const traumaNeck = t('Jamais en traumatologie aiguë sans avis médical : éliminer d’abord une fracture sur le profil standard (ou le scanner).', 'Never in acute trauma without a doctor’s decision: exclude a fracture first on the standard lateral (or CT).');

export const spineMore: Incidence[] = [
  // ───────────── Cervical ─────────────
  {
    id: 'cspine-oblique',
    part: 'cspine',
    name: t('Rachis cervical de 3/4', 'Cervical spine oblique'),
    projection: t('3/4', 'Oblique'),
    aka: ['cervical 3/4', 'cervical oblique', 'trous de conjugaison', 'foramens', 'uncarthrose', 'NCB', 'névralgie cervico-brachiale'],
    description: t('Dégage les trous de conjugaison (foramens intervertébraux) et les pédicules cervicaux d’un côté.', 'Shows the intervertebral foramina and pedicles of one side of the cervical spine.'),
    positioning: [
      t('Patient debout ou assis, dos au détecteur, corps entier tourné de 45°.', 'Patient standing or seated, back to the detector, whole body rotated 45°.'),
      t('Menton légèrement relevé, regard droit devant (tête dans l’axe du corps).', 'Chin slightly raised, looking straight ahead (head in line with the body).'),
      t('Faire les deux côtés pour comparer.', 'Do both sides for comparison.')
    ],
    centralRay: [
      t('Oblique postérieure (dos au détecteur) : incliné de 15° vers le haut ; montre les foramens du côté éloigné du détecteur.', 'Posterior oblique (back to the detector): angled 15° cephalad; shows the foramina on the side away from the detector.'),
      t('Centré sur C4 (bord supérieur du cartilage thyroïde).', 'Centred on C4 (upper border of the thyroid cartilage).')
    ],
    collimation: t('De la base du crâne à T1 ; bande de 10 cm de large.', 'From the skull base to T1; a band 10 cm wide.'),
    criteria: [
      t('Trous de conjugaison ouverts et ovales de C2 à C7.', 'Intervertebral foramina open and oval from C2 to C7.'),
      t('Mandibule et occiput non superposés à C1–C2.', 'Mandible and occiput clear of C1–C2.')
    ],
    pathologies: [
      t('Rétrécissement foraminal (uncarthrose, arthrose articulaire postérieure)', 'Foraminal narrowing (uncovertebral and facet osteoarthritis)'),
      t('Névralgie cervico-brachiale', 'Cervical radiculopathy'),
      t('Luxation articulaire unilatérale', 'Unilateral facet dislocation')
    ],
    exposure: { kv: [70, 80], mas: [8, 12], sid: [150, 180], grid: true, detector: '24 × 30 cm', orientation: 'portrait', breathing: t('Respiration suspendue', 'Suspended respiration') }
  },
  {
    id: 'cspine-dynamic',
    part: 'cspine',
    name: t('Rachis cervical — profils dynamiques', 'Cervical spine — flexion and extension'),
    projection: t('Profils flexion / extension', 'Flexion / extension laterals'),
    aka: ['dynamique', 'flexion extension', 'clichés dynamiques', 'instabilité', 'entorse grave', 'flexion-extension'],
    description: t('Deux profils, en flexion puis en extension active : recherche une instabilité ligamentaire (entorse grave, polyarthrite).', 'Two laterals, in active flexion then extension: looks for ligamentous instability (severe sprain, rheumatoid arthritis).'),
    positioning: [
      t('Patient debout ou assis de profil, comme pour un profil standard, épaules abaissées.', 'Patient standing or seated in lateral as for a standard lateral, shoulders depressed.'),
      t('Flexion : le patient baisse le menton vers le thorax autant que possible, sans douleur.', 'Flexion: the patient lowers the chin toward the chest as far as possible without pain.'),
      t('Extension : il lève la tête en arrière autant que possible. Mouvements actifs, jamais forcés.', 'Extension: they tilt the head back as far as possible. Active movements, never forced.')
    ],
    centralRay: [
      t('Horizontal, perpendiculaire au détecteur.', 'Horizontal, perpendicular to the detector.'),
      t('Centré sur C4.', 'Centred on C4.')
    ],
    collimation: t('De la selle turcique à T1, parties molles antérieures incluses.', 'From the sella turcica to T1, anterior soft tissue included.'),
    criteria: [
      t('Profil strict de C1 à C7 sur les deux clichés, sans rotation.', 'True lateral from C1 to C7 on both images, no rotation.'),
      t('Amplitude de mouvement suffisante et comparable à la demande.', 'Range of motion sufficient for the request.')
    ],
    pathologies: [
      t('Instabilité : glissement vertébral, bâillement inter-épineux, cyphose segmentaire', 'Instability: vertebral slip, interspinous widening, segmental kyphosis'),
      t('Entorse grave du rachis cervical', 'Severe cervical sprain'),
      t('Instabilité C1–C2 (polyarthrite rhumatoïde, trisomie 21) : distance atlas–dent > 3 mm', 'C1–C2 instability (rheumatoid arthritis, Down syndrome): atlantodental interval > 3 mm')
    ],
    exposure: { kv: [70, 80], mas: [8, 16], sid: [150, 180], grid: true, detector: '24 × 30 cm', orientation: 'portrait', breathing: t('Expiration bloquée', 'Expiration, held') },
    tips: [traumaNeck]
  },
  {
    id: 'cspine-swimmer',
    part: 'cspine',
    name: t('Charnière cervico-thoracique (profil du nageur)', 'Cervicothoracic swimmer’s lateral'),
    projection: t('Profil du nageur', 'Swimmer’s lateral'),
    aka: ['nageur', 'swimmer', 'Twining', 'C7 T1', 'charnière cervico-dorsale', 'cervico thoracique'],
    description: t('Profil qui dégage C7–T1 et les premières vertèbres thoraciques quand les épaules les masquent sur le profil standard.', 'Lateral that shows C7–T1 and the upper thoracic vertebrae when the shoulders hide them on the standard lateral.'),
    positioning: [
      t('Patient debout (ou couché en traumatologie) de profil contre le détecteur.', 'Patient standing (or supine in trauma) in lateral against the detector.'),
      t('Bras côté détecteur levé au-dessus de la tête, avant-bras sur la tête.', 'Arm nearest the detector raised above the head, forearm resting on the head.'),
      t('Épaule opposée abaissée et poussée en arrière (le patient tire le bras vers le bas).', 'Opposite shoulder depressed and pushed back (the patient pulls the arm down).')
    ],
    centralRay: [
      t('Horizontal (ou 3 à 5° vers les pieds si l’épaule ne peut être abaissée).', 'Horizontal (or 3 to 5° caudal if the shoulder cannot be depressed).'),
      t('Centré sur C7–T1, environ 2 cm au-dessus de l’incisure jugulaire.', 'Centred on C7–T1, about 2 cm above the jugular notch.')
    ],
    collimation: t('De C5 à T3 ; bande de 15 cm.', 'From C5 to T3; a 15 cm band.'),
    criteria: [
      t('C7 et T1 visibles entre les têtes humérales, corps et interlignes lisibles.', 'C7 and T1 visible between the humeral heads, bodies and disc spaces readable.'),
      t('Têtes humérales décalées en hauteur.', 'Humeral heads at different heights.')
    ],
    pathologies: [
      t('Fracture ou luxation de la charnière cervico-thoracique', 'Fracture or dislocation of the cervicothoracic junction'),
      t('Alignement C7–T1 non vu sur le profil standard', 'C7–T1 alignment not seen on the standard lateral')
    ],
    exposure: { kv: [75, 90], mas: [20, 40], sid: [150, 180], grid: true, detector: '24 × 30 cm', orientation: 'portrait', breathing: t('Respiration suspendue', 'Suspended respiration') },
    tips: [t('En traumatologie sévère, le scanner a remplacé cette incidence.', 'In severe trauma, CT has replaced this view.')]
  },
  // ───────────── Thoracic ─────────────
  {
    id: 'tspine-ap',
    part: 'tspine',
    name: t('Rachis dorsal de face', 'Thoracic spine AP'),
    projection: t('AP', 'AP'),
    aka: ['rachis dorsal', 'dorsal face', 'thoracic spine', 'T-spine', 'rachis thoracique', 'dorsalgie'],
    description: t('Vertèbres thoraciques de T1 à T12 : corps, pédicules, articulations costo-vertébrales, alignement frontal (scoliose).', 'Thoracic vertebrae T1 to T12: bodies, pedicles, costovertebral joints, frontal alignment (scoliosis).'),
    positioning: [
      t('Patient en décubitus dorsal, genoux fléchis pour plaquer le dos contre la table.', 'Patient supine, knees flexed to flatten the back against the table.'),
      t('Plan sagittal médian sur l’axe de la table, sans rotation, bras le long du corps.', 'Midsagittal plane on the table axis, no rotation, arms by the sides.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré sur T7, 8 à 10 cm sous l’incisure jugulaire.', 'Centred on T7, 8 to 10 cm below the jugular notch.')
    ],
    collimation: t('De C7 à L1 ; bande de 12 à 15 cm de large.', 'From C7 to L1; a band 12 to 15 cm wide.'),
    criteria: [
      t('T1 à T12 visibles, épineuses au milieu des corps (pas de rotation).', 'T1 to T12 visible, spinous processes centred on the bodies (no rotation).'),
      t('Densité homogène du haut et du bas du rachis.', 'Even density from the upper to the lower thoracic spine.')
    ],
    pathologies: [
      t('Tassement vertébral (ostéoporose, traumatisme, métastase)', 'Vertebral compression fracture (osteoporosis, trauma, metastasis)'),
      t('Scoliose, cyphose', 'Scoliosis, kyphosis'),
      t('Lyse d’un pédicule (signe du « borgne » : métastase)', 'Pedicle destruction (“winking owl” sign: metastasis)'),
      t('Spondylodiscite, spondylarthrite', 'Spondylodiscitis, spondyloarthritis')
    ],
    exposure: { kv: [75, 85], mas: [10, 20], sid: [100, 115], grid: true, detector: '35 × 43 cm', orientation: 'portrait', aec: t('Cellule centrale', 'Central chamber'), breathing: t('Expiration bloquée (densité plus homogène)', 'Expiration, held (more even density)') },
    tips: [t('Effet talon : cathode vers les pieds (rachis thoracique bas plus épais).', 'Heel effect: cathode toward the feet (lower thoracic spine is thicker).'), pregnancy]
  },
  {
    id: 'tspine-lat',
    part: 'tspine',
    name: t('Rachis dorsal de profil', 'Thoracic spine lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['dorsal profil', 'thoracic lateral', 'rachis thoracique profil'],
    description: t('Profil du rachis thoracique : hauteur des corps vertébraux, disques, cyphose, trous de conjugaison.', 'Lateral thoracic spine: vertebral body height, discs, kyphosis, intervertebral foramina.'),
    positioning: [
      t('Patient couché sur le côté gauche, bras en avant à 90°, genoux fléchis.', 'Patient lying on the left side, arms forward at 90°, knees flexed.'),
      t('Rachis parallèle à la table (cale sous la taille si besoin).', 'Spine parallel to the table (pad under the waist if needed).')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur (ou 10 à 15° vers la tête si le rachis n’est pas parallèle).', 'Vertical, perpendicular to the detector (or 10 to 15° cephalad if the spine is not parallel).'),
      t('Centré sur T7, au bord postérieur du thorax environ 8 cm en avant des épineuses.', 'Centred on T7, about 8 cm anterior to the spinous processes.')
    ],
    collimation: t('De C7 à L1 ; bande de 15 cm.', 'From C7 to L1; a 15 cm band.'),
    criteria: [
      t('T4 à T12 bien visibles, côtes postérieures superposées.', 'T4 to T12 well seen, posterior ribs superimposed.'),
      t('Disques ouverts, trous de conjugaison visibles.', 'Disc spaces open, foramina visible.')
    ],
    pathologies: [
      t('Tassement vertébral (cunéiforme), fracture', 'Vertebral wedge compression, fracture'),
      t('Cyphose (Scheuermann), spondylodiscite', 'Kyphosis (Scheuermann), spondylodiscitis')
    ],
    exposure: { kv: [80, 90], mas: [30, 60], sid: [100, 115], grid: true, detector: '35 × 43 cm', orientation: 'portrait', breathing: t('Respiration douce pendant une pose longue (floute les côtes et les poumons)', 'Gentle breathing during a long exposure (blurs ribs and lungs)') },
    tips: [t('C7–T3 sont masquées par les épaules : compléter par un profil du nageur si besoin.', 'C7–T3 are hidden by the shoulders: add a swimmer’s lateral if needed.')]
  },
  // ───────────── Lumbar and sacrum ─────────────
  {
    id: 'lspine-oblique',
    part: 'lspine',
    name: t('Rachis lombaire de 3/4', 'Lumbar spine oblique'),
    projection: t('3/4', 'Oblique'),
    aka: ['lombaire 3/4', 'petit chien', 'Scottie dog', 'lyse isthmique', 'spondylolyse', 'isthme'],
    description: t('Déroule les articulaires postérieures et les isthmes lombaires : l’image du « petit chien de La Chapelle ».', 'Unfolds the lumbar facet joints and pars interarticularis: the “Scottie dog” image.'),
    positioning: [
      t('Patient en décubitus dorsal, puis rotation du corps de 45° (oblique postérieure), côté examiné contre la table.', 'Patient supine, then body rotated 45° (posterior oblique), side examined against the table.'),
      t('Genou et bras côté surélevé fléchis en appui, cale sous le dos.', 'Knee and arm on the raised side flexed for support, wedge under the back.'),
      t('Faire les deux côtés.', 'Do both sides.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré sur L3 (3 cm au-dessus de la crête iliaque), 5 cm en dedans de l’épine iliaque antéro-supérieure surélevée.', 'Centred on L3 (3 cm above the iliac crest), 5 cm medial to the raised ASIS.')
    ],
    collimation: t('De T12 au sacrum ; bande de 15 cm.', 'From T12 to the sacrum; a 15 cm band.'),
    criteria: [
      t('Articulaires postérieures ouvertes du côté de la table, « petits chiens » bien dessinés.', 'Facet joints open on the table side, well-drawn “Scottie dogs”.'),
      t('Pédicule (œil du chien) au milieu du corps vertébral.', 'Pedicle (the dog’s eye) in the middle of the vertebral body.')
    ],
    pathologies: [
      t('Lyse isthmique (« collier du petit chien »)', 'Spondylolysis (“collar on the Scottie dog”)'),
      t('Arthrose articulaire postérieure', 'Facet joint osteoarthritis')
    ],
    exposure: { kv: [80, 90], mas: [25, 45], sid: [100, 115], grid: true, detector: '30 × 40 cm', orientation: 'portrait', breathing: t('Expiration bloquée', 'Expiration, held') },
    tips: [pregnancy]
  },
  {
    id: 'l5s1-lat',
    part: 'lspine',
    name: t('Charnière lombo-sacrée de profil (L5–S1)', 'Lumbosacral junction lateral (L5–S1)'),
    projection: t('Profil localisé', 'Coned lateral'),
    aka: ['L5 S1', 'charnière lombo-sacrée', 'lombo sacré', 'spondylolisthésis', 'listhésis', 'L5-S1'],
    description: t('Profil collimaté sur L5–S1, souvent mal exposé sur le profil lombaire global (bassin épais).', 'Lateral coned to L5–S1, often under-exposed on the full lumbar lateral (thick pelvis).'),
    positioning: [
      t('Patient couché sur le côté gauche, genoux fléchis, rachis parallèle à la table.', 'Patient lying on the left side, knees flexed, spine parallel to the table.'),
      t('Bras en avant, cale sous la taille si besoin.', 'Arms forward, pad under the waist if needed.')
    ],
    centralRay: [
      t('Vertical (ou 5 à 8° vers les pieds si le rachis n’est pas horizontal).', 'Vertical (or 5 to 8° caudal if the spine is not horizontal).'),
      t('Centré 4 cm sous la crête iliaque et 5 cm en arrière de l’épine iliaque antéro-supérieure.', 'Centred 4 cm below the iliac crest and 5 cm posterior to the ASIS.')
    ],
    collimation: t('Serrée, environ 12 × 12 cm sur L5–S1.', 'Tight, about 12 × 12 cm on L5–S1.'),
    criteria: [
      t('Disque L5–S1 ouvert au centre de l’image.', 'L5–S1 disc space open at the centre of the image.'),
      t('Plateaux vertébraux nets (un seul contour).', 'Sharp end plates (single outline).')
    ],
    pathologies: [
      t('Spondylolisthésis L5–S1 (grade de Meyerding)', 'L5–S1 spondylolisthesis (Meyerding grade)'),
      t('Pincement discal L5–S1, discopathie', 'L5–S1 disc narrowing, degenerative disc disease'),
      t('Anomalie transitionnelle (sacralisation, lombalisation)', 'Transitional vertebra (sacralisation, lumbarisation)')
    ],
    exposure: { kv: [90, 100], mas: [50, 100], sid: [100, 115], grid: true, detector: '24 × 30 cm', breathing: t('Expiration bloquée', 'Expiration, held') },
    tips: [t('Collimation serrée et tablier plombé sur les parties molles en arrière : beaucoup de rayonnement diffusé.', 'Tight collimation and a lead sheet behind the patient: lots of scatter.')]
  },
  {
    id: 'sacrum-lat',
    part: 'lspine',
    name: t('Sacrum et coccyx de profil', 'Sacrum and coccyx lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['sacrum', 'coccyx', 'coccygodynie', 'sacrum profil', 'coccyx profil'],
    description: t('Profil du sacrum et du coccyx : fractures après chute sur les fesses, luxation du coccyx, coccygodynie.', 'Lateral sacrum and coccyx: fractures after a fall on the buttocks, coccygeal dislocation, coccydynia.'),
    positioning: [
      t('Patient couché sur le côté gauche, hanches et genoux fléchis.', 'Patient lying on the left side, hips and knees flexed.'),
      t('Plan sagittal médian parallèle à la table.', 'Midsagittal plane parallel to the table.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Sacrum : 8 à 10 cm en arrière de l’épine iliaque antéro-supérieure. Coccyx : 8 cm en arrière et 5 cm sous l’EIAS.', 'Sacrum: 8 to 10 cm posterior to the ASIS. Coccyx: 8 cm posterior and 5 cm below the ASIS.')
    ],
    collimation: t('Sacrum et coccyx ; bande de 12 cm.', 'Sacrum and coccyx; a 12 cm band.'),
    criteria: [
      t('Sacrum et coccyx de profil strict, échancrures sciatiques superposées.', 'Sacrum and coccyx in true lateral, sciatic notches superimposed.'),
      t('Coccyx visible malgré la faible densité (pas surexposé).', 'Coccyx visible despite its low density (not over-exposed).')
    ],
    pathologies: [
      t('Fracture du sacrum (transversale)', 'Sacral (transverse) fracture'),
      t('Fracture ou luxation du coccyx', 'Coccygeal fracture or dislocation'),
      t('Coccygodynie (profils dynamiques assis / debout sur demande)', 'Coccydynia (sitting / standing dynamic laterals on request)')
    ],
    exposure: { kv: [80, 90], mas: [30, 60], sid: [100, 115], grid: true, detector: '24 × 30 cm', orientation: 'portrait', breathing: t('Expiration bloquée', 'Expiration, held') },
    tips: [t('Vider la vessie et le rectum avant si possible.', 'Empty the bladder (and rectum) beforehand if possible.'), pregnancy]
  }
];

export const headMore: Incidence[] = [
  {
    id: 'skull-towne',
    part: 'skull',
    name: t('Crâne — incidence de Worms (Towne)', 'Skull — Towne view (AP axial)'),
    projection: t('AP 30°', 'AP axial 30°'),
    aka: ['Worms', 'Towne', 'fronto-occipitale', 'occipital', 'trou occipital', 'foramen magnum', 'Worms-Bretton'],
    description: t('Face postérieure du crâne avec rayon descendant : occipital, foramen magnum, rochers et dorsum sellae.', 'Back of the skull with a caudal beam: occipital bone, foramen magnum, petrous ridges and dorsum sellae.'),
    positioning: [
      t('Patient couché ou debout, dos au détecteur.', 'Patient supine or erect, back to the detector.'),
      t('Menton baissé : ligne orbito-méatale perpendiculaire au détecteur.', 'Chin tucked: orbitomeatal line perpendicular to the detector.'),
      t('Plan sagittal médian perpendiculaire au détecteur, sans rotation.', 'Midsagittal plane perpendicular to the detector, no rotation.')
    ],
    centralRay: [
      t('Incliné de 30° vers les pieds par rapport à la ligne orbito-méatale (37° par rapport à l’infra-orbito-méatale).', 'Angled 30° caudal to the orbitomeatal line (37° to the infraorbitomeatal line).'),
      t('Entre environ 6 cm au-dessus de la glabelle et sort au niveau du foramen magnum.', 'Enters about 6 cm above the glabella and exits through the foramen magnum.')
    ],
    collimation: t('Crâne entier, du vertex à l’occiput.', 'Whole skull, from the vertex to the occiput.'),
    criteria: [
      t('Dorsum sellae projeté dans le foramen magnum.', 'Dorsum sellae projected within the foramen magnum.'),
      t('Rochers symétriques, pas de rotation.', 'Symmetrical petrous ridges, no rotation.')
    ],
    pathologies: [
      t('Fracture de l’occipital', 'Occipital fracture'),
      t('Fracture du rocher', 'Petrous fracture'),
      t('Déplacement du dorsum sellae, lésion du foramen magnum', 'Dorsum sellae displacement, foramen magnum lesion')
    ],
    exposure: { kv: [75, 85], mas: [15, 25], sid: [100, 115], grid: true, detector: '24 × 30 cm', orientation: 'portrait', breathing: t('Respiration suspendue', 'Suspended respiration') },
    tips: [t('En traumatologie crânienne, le scanner est l’examen de référence.', 'In head trauma, CT is the reference examination.')]
  },
  {
    id: 'nasal-lat',
    part: 'skull',
    name: t('Os propres du nez de profil', 'Nasal bones lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['os propres du nez', 'OPN', 'nez', 'nasal bones', 'fracture du nez', 'nose'],
    description: t('Profil localisé sur les os propres du nez et l’épine nasale antérieure : fracture après un coup direct.', 'Lateral coned to the nasal bones and anterior nasal spine: fracture after a direct blow.'),
    positioning: [
      t('Patient debout ou assis, profil strict, côté examiné contre le détecteur.', 'Patient standing or seated in true lateral, side of interest against the detector.'),
      t('Plan sagittal médian parallèle au détecteur, ligne interpupillaire perpendiculaire.', 'Midsagittal plane parallel to the detector, interpupillary line perpendicular.')
    ],
    centralRay: [
      t('Horizontal, perpendiculaire au détecteur.', 'Horizontal, perpendicular to the detector.'),
      t('Centré 1 à 2 cm sous le nasion.', 'Centred 1 to 2 cm below the nasion.')
    ],
    collimation: t('Serrée, environ 6 × 6 cm (nez, de la glabelle à l’épine nasale).', 'Tight, about 6 × 6 cm (nose, from the glabella to the nasal spine).'),
    criteria: [
      t('Os propres du nez de profil, parties molles du nez visibles.', 'Nasal bones in profile, soft tissue of the nose visible.'),
      t('Suture fronto-nasale et épine nasale antérieure incluses.', 'Frontonasal suture and anterior nasal spine included.')
    ],
    pathologies: [
      t('Fracture des os propres du nez (enfoncement, déplacement)', 'Nasal bone fracture (depression, displacement)'),
      t('Corps étranger', 'Foreign body')
    ],
    exposure: { kv: [50, 60], mas: [4, 8], sid: [100, 115], grid: false, detector: '18 × 24 cm', breathing: t('Respiration suspendue', 'Suspended respiration'), note: t('Faible kV, sans grille, pour voir les parties molles.', 'Low kV, no grid, to show the soft tissue.') },
    tips: [t('Le diagnostic reste clinique ; la radio sert surtout pour le dossier (constat médico-légal).', 'The diagnosis is mainly clinical; the film is mostly for the record (medico-legal).')]
  },
  {
    id: 'mandible-pa',
    part: 'skull',
    name: t('Mandibule de face (PA)', 'Mandible PA'),
    projection: t('PA', 'PA'),
    aka: ['mandibule', 'maxillaire inférieur', 'mâchoire', 'mandible', 'jaw', 'branche montante'],
    description: t('Branches et corps de la mandibule de face : fractures (souvent doubles), luxation. Complétée par des obliques ou un panoramique dentaire.', 'Mandibular rami and body in PA: fractures (often double), dislocation. Complemented by obliques or a panoramic radiograph.'),
    positioning: [
      t('Patient debout ou assis face au détecteur, front et nez contre le détecteur.', 'Patient standing or seated facing the detector, forehead and nose against it.'),
      t('Ligne orbito-méatale perpendiculaire au détecteur, sans rotation.', 'Orbitomeatal line perpendicular to the detector, no rotation.')
    ],
    centralRay: [
      t('Horizontal, perpendiculaire au détecteur.', 'Horizontal, perpendicular to the detector.'),
      t('Sort à la jonction des lèvres.', 'Exits at the junction of the lips.')
    ],
    collimation: t('Mandibule entière, des condyles au menton.', 'Whole mandible, from the condyles to the chin.'),
    criteria: [
      t('Branches montantes symétriques, corps de la mandibule visible.', 'Symmetrical rami, mandibular body visible.'),
      t('Pas de rotation : distance égale entre les branches et le rachis.', 'No rotation: equal distance between the rami and the spine.')
    ],
    pathologies: [
      t('Fracture de la mandibule (angle, branche, corps, souvent bifocale)', 'Mandibular fracture (angle, ramus, body, often at two sites)'),
      t('Fracture du col du condyle', 'Condylar neck fracture'),
      t('Luxation temporo-mandibulaire', 'Temporomandibular dislocation')
    ],
    exposure: { kv: [70, 80], mas: [10, 16], sid: [100, 115], grid: true, detector: '24 × 30 cm', orientation: 'landscape', breathing: t('Respiration suspendue', 'Suspended respiration') },
    tips: [t('Rechercher systématiquement une seconde fracture : la mandibule est un anneau.', 'Always look for a second fracture: the mandible is a ring.')]
  }
];
