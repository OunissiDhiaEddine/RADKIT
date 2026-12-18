import type { Incidence } from '../types';
import { t } from '../t';

const seatedArm = t(
  'Patient assis en bout de table, épaule abaissée à hauteur de la table pour que bras et avant-bras reposent dans le même plan horizontal.',
  'Patient seated at the end of the table, shoulder lowered to table height so that the arm and forearm rest in the same horizontal plane.'
);

export const upper: Incidence[] = [
  // ───────────── Hand ─────────────
  {
    id: 'hand-pa',
    part: 'hand',
    name: t('Main de face', 'Hand PA'),
    projection: t('PA', 'PA'),
    aka: ['main face', 'doigts', 'métacarpes', 'phalanges', 'fingers', 'âge osseux', 'bone age'],
    description: t(
      'Phalanges, métacarpes, carpe et extrémité distale des deux os de l’avant-bras en incidence postéro-antérieure. Premier cliché devant tout traumatisme de la main ou bilan rhumatologique.',
      'Phalanges, metacarpals, carpus and distal radius and ulna in the postero-anterior projection. First view for any hand injury or rheumatology work-up.'
    ),
    positioning: [
      t('Patient assis en bout de table, coude fléchi à 90°, avant-bras posé sur la table.', 'Patient seated at the end of the table, elbow flexed at 90°, forearm resting on the table.'),
      t('Main en pronation, paume à plat sur le détecteur, doigts tendus et légèrement écartés.', 'Hand pronated, palm flat on the detector, fingers extended and slightly spread.'),
      t('Grand axe de la main et de l’avant-bras aligné avec le grand axe du détecteur.', 'Long axis of the hand and forearm aligned with the long axis of the detector.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré sur la tête du 3e métacarpien (articulation métacarpo-phalangienne du majeur).', 'Centred on the head of the 3rd metacarpal (3rd metacarpophalangeal joint).')
    ],
    collimation: t('Du bout des doigts à 2–3 cm au-dessus de la styloïde radiale ; bords cutanés latéraux.', 'From the fingertips to 2–3 cm proximal to the radial styloid; lateral skin margins.'),
    criteria: [
      t('Pas de rotation : concavités symétriques des diaphyses des métacarpiens et phalanges 2 à 5, parties molles d’épaisseur égale de chaque côté des doigts.', 'No rotation: symmetrical concavity of the shafts of metacarpals and phalanges 2 to 5, equal soft tissue on each side of the fingers.'),
      t('Interlignes métacarpo-phalangiens et inter-phalangiens ouverts.', 'Metacarpophalangeal and interphalangeal joint spaces open.'),
      t('Le pouce apparaît en oblique (normal sur cette incidence).', 'The thumb appears oblique (normal on this view).')
    ],
    pathologies: [
      t('Fractures des métacarpiens (col du 5e : « fracture du boxeur ») et des phalanges', 'Metacarpal fractures (5th neck: “boxer’s fracture”) and phalangeal fractures'),
      t('Fracture de Bennett (base du 1er métacarpien)', 'Bennett fracture (base of the 1st metacarpal)'),
      t('Luxations', 'Dislocations'),
      t('Corps étranger radio-opaque', 'Radio-opaque foreign body'),
      t('Polyarthrite rhumatoïde (déminéralisation, érosions des MCP et de la styloïde ulnaire)', 'Rheumatoid arthritis (periarticular osteopenia, erosions of MCP joints and ulnar styloid)'),
      t('Arthrose (IPD, IPP, rhizarthrose), goutte', 'Osteoarthritis (DIP, PIP, base of thumb), gout'),
      t('Âge osseux (main gauche chez l’enfant), enchondrome', 'Bone age (left hand in children), enchondroma')
    ],
    exposure: {
      kv: [50, 60],
      mas: [1.6, 3],
      sid: [100, 115],
      grid: false,
      detector: '24 × 30 cm',
      orientation: 'portrait'
    },
    tips: [t('Faire systématiquement une seconde incidence (3/4 ou profil) : une fracture peut n’être visible que sur une seule.', 'Always add a second view (oblique or lateral): a fracture may be visible on one view only.')]
  },
  {
    id: 'hand-oblique',
    part: 'hand',
    name: t('Main de 3/4', 'Hand oblique (PA oblique)'),
    projection: t('3/4', 'Oblique'),
    aka: ['main oblique', 'trois quarts', '3/4 main'],
    description: t(
      'Dégage les métacarpiens et les phalanges qui se superposent de profil ; complète la face pour juger le déplacement des fractures.',
      'Shows the metacarpals and phalanges that overlap on the lateral; complements the PA to assess fracture displacement.'
    ),
    positioning: [
      t('Comme pour la face, puis rotation externe de la main de 45° (appui sur le bord ulnaire).', 'As for the PA, then rotate the hand laterally (externally) 45° so that it rests on its ulnar side.'),
      t('Doigts tendus, légèrement écartés et parallèles au détecteur, sur une cale en mousse à 45°.', 'Fingers extended, slightly spread and parallel to the detector, supported on a 45° foam wedge.'),
      t('Pointe du pouce et de l’index en appui léger sur la cale.', 'Tips of the thumb and index finger resting lightly on the wedge.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré sur la tête du 3e métacarpien.', 'Centred on the head of the 3rd metacarpal.')
    ],
    collimation: t('Comme pour la face.', 'As for the PA.'),
    criteria: [
      t('Diaphyses des 2e et 3e métacarpiens dégagées ; légère superposition des têtes des 3e à 5e.', 'Shafts of the 2nd and 3rd metacarpals separated; slight overlap of the 3rd to 5th metacarpal heads.'),
      t('Interlignes métacarpo-phalangiens et inter-phalangiens ouverts (doigts bien parallèles au détecteur).', 'MCP and IP joint spaces open (fingers parallel to the detector).')
    ],
    pathologies: [
      t('Fractures des métacarpiens et des phalanges, déplacement et angulation', 'Metacarpal and phalangeal fractures, displacement and angulation'),
      t('Luxations carpo-métacarpiennes', 'Carpometacarpal dislocations'),
      t('Localisation d’un corps étranger', 'Foreign body localisation'),
      t('Érosions articulaires (rhumatismes)', 'Joint erosions (inflammatory arthritis)')
    ],
    exposure: { kv: [50, 60], mas: [2, 3.2], sid: [100, 115], grid: false, detector: '24 × 30 cm', orientation: 'portrait' }
  },
  // ───────────── Wrist ─────────────
  {
    id: 'wrist-pa',
    part: 'wrist',
    name: t('Poignet de face', 'Wrist PA'),
    projection: t('PA', 'PA'),
    aka: ['poignet face', 'carpe', 'carpus', 'Pouteau-Colles', 'Colles'],
    description: t(
      'Extrémité distale du radius et de l’ulna, os du carpe et bases des métacarpiens. Indispensable après chute sur la main.',
      'Distal radius and ulna, carpal bones and bases of the metacarpals. Essential after a fall on the outstretched hand.'
    ),
    positioning: [
      seatedArm,
      t('Coude fléchi à 90°, main en pronation, doigts légèrement fléchis pour plaquer le carpe contre le détecteur.', 'Elbow flexed at 90°, hand pronated, fingers loosely flexed to bring the carpus into contact with the detector.'),
      t('Poignet en rectitude, sans inclinaison radiale ni ulnaire.', 'Wrist straight, without radial or ulnar deviation.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré sur le milieu du carpe, à mi-distance des styloïdes radiale et ulnaire.', 'Centred on the mid-carpus, midway between the radial and ulnar styloids.')
    ],
    collimation: t('Du tiers distal de l’avant-bras au milieu des métacarpiens ; bords cutanés latéraux.', 'From the distal forearm to the mid-metacarpals; lateral skin margins.'),
    criteria: [
      t('Radius, ulna distaux, carpe et bases des métacarpiens inclus.', 'Distal radius and ulna, carpus and metacarpal bases included.'),
      t('Pas de rotation : articulation radio-ulnaire distale dégagée, styloïde ulnaire de profil au bord interne.', 'No rotation: distal radioulnar joint open, ulnar styloid in profile at the medial edge.'),
      t('Interlignes du carpe visibles.', 'Intercarpal joint spaces visible.')
    ],
    pathologies: [
      t('Fracture de l’extrémité distale du radius (Pouteau-Colles, Goyrand-Smith)', 'Distal radius fracture (Colles, Smith)'),
      t('Fracture du scaphoïde', 'Scaphoid fracture'),
      t('Fracture de la styloïde ulnaire', 'Ulnar styloid fracture'),
      t('Luxation du carpe (péri-lunaire), diastasis scapho-lunaire', 'Carpal dislocation (perilunate), scapholunate dissociation'),
      t('Maladie de Kienböck (ostéonécrose du lunatum)', 'Kienböck disease (lunate osteonecrosis)'),
      t('Chondrocalcinose (ligament triangulaire), arthrose, polyarthrite', 'Chondrocalcinosis (TFCC), osteoarthritis, rheumatoid arthritis')
    ],
    exposure: { kv: [55, 62], mas: [2, 3.2], sid: [100, 115], grid: false, detector: '18 × 24 cm', orientation: 'portrait' }
  },
  {
    id: 'wrist-lat',
    part: 'wrist',
    name: t('Poignet de profil', 'Wrist lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['poignet profil', 'carpe profil'],
    description: t(
      'Montre le déplacement et la bascule (dorsale ou palmaire) des fractures du radius distal, et l’alignement radius – lunatum – capitatum.',
      'Shows displacement and tilt (dorsal or palmar) of distal radius fractures, and the radius – lunate – capitate alignment.'
    ),
    positioning: [
      seatedArm,
      t('Coude fléchi à 90°, main et poignet de profil strict : bord ulnaire contre le détecteur, pouce en haut.', 'Elbow flexed at 90°, hand and wrist in true lateral: ulnar side on the detector, thumb up.'),
      t('Doigts joints, poignet en position neutre (ni flexion ni extension).', 'Fingers together, wrist in neutral (no flexion or extension).')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré sur le carpe, au niveau de la styloïde radiale.', 'Centred on the carpus, at the level of the radial styloid.')
    ],
    collimation: t('Du tiers distal de l’avant-bras au milieu des métacarpiens.', 'From the distal forearm to the mid-metacarpals.'),
    criteria: [
      t('Radius et ulna distaux superposés.', 'Distal radius and ulna superimposed.'),
      t('Métacarpiens 2 à 5 superposés.', 'Metacarpals 2 to 5 superimposed.'),
      t('Axes du radius, du lunatum et du capitatum alignés (poignet neutre).', 'Radius, lunate and capitate aligned (neutral wrist).')
    ],
    pathologies: [
      t('Bascule dorsale (Pouteau-Colles) ou palmaire (Goyrand-Smith) du radius distal', 'Dorsal (Colles) or palmar (Smith) tilt of the distal radius'),
      t('Luxation du lunatum ou péri-lunaire du carpe', 'Lunate or perilunate dislocation'),
      t('Instabilité du carpe (DISI, VISI)', 'Carpal instability (DISI, VISI)'),
      t('Arrachement dorsal du triquetrum', 'Dorsal triquetral avulsion'),
      t('Corps étranger', 'Foreign body')
    ],
    exposure: { kv: [58, 65], mas: [2.5, 4], sid: [100, 115], grid: false, detector: '18 × 24 cm', orientation: 'portrait' }
  },
  {
    id: 'wrist-scaphoid',
    part: 'wrist',
    name: t('Scaphoïde (face en inclinaison ulnaire)', 'Scaphoid (PA ulnar deviation)'),
    projection: t('PA axiale', 'PA axial'),
    aka: ['scaphoïde', 'scaphoid', 'Stecher', 'Schneck', 'tabatière', 'snuffbox', 'série scaphoïde'],
    description: t(
      'Allonge le scaphoïde, raccourci sur la face standard, et ouvre ses interlignes. Demandé devant une douleur de la tabatière anatomique après une chute.',
      'Elongates the scaphoid, which is foreshortened on the standard PA, and opens its joint spaces. Requested for anatomical snuffbox tenderness after a fall.'
    ),
    positioning: [
      seatedArm,
      t('Main en pronation, à plat sur le détecteur.', 'Hand pronated, flat on the detector.'),
      t('Sans bouger l’avant-bras, inclinaison ulnaire maximale (mais confortable) de la main.', 'Without moving the forearm, deviate the hand to the ulnar side as far as comfortable.')
    ],
    centralRay: [
      t('Incliné de 10 à 15° vers le coude (céphalique, dans l’axe de l’avant-bras).', 'Angled 10 to 15° towards the elbow (proximally, along the forearm axis).'),
      t('Centré sur le scaphoïde (tabatière anatomique).', 'Centred on the scaphoid (anatomical snuffbox).')
    ],
    collimation: t('Serrée sur le carpe, du radius distal aux bases des métacarpiens.', 'Tight to the carpus, from the distal radius to the metacarpal bases.'),
    criteria: [
      t('Scaphoïde déroulé sur toute sa longueur, sans raccourcissement.', 'Scaphoid shown in full length, without foreshortening.'),
      t('Interlignes autour du scaphoïde ouverts, taille (col) bien visible.', 'Joint spaces around the scaphoid open, waist clearly visible.')
    ],
    pathologies: [
      t('Fracture du scaphoïde (taille surtout ; risque de pseudarthrose et de nécrose du pôle proximal)', 'Scaphoid fracture (mostly the waist; risk of non-union and proximal pole necrosis)'),
      t('Diastasis scapho-lunaire (espace > 3 mm)', 'Scapholunate dissociation (gap > 3 mm)'),
      t('Pseudarthrose, ostéonécrose', 'Non-union, avascular necrosis')
    ],
    exposure: { kv: [55, 62], mas: [2, 3.2], sid: [100, 115], grid: false, detector: '18 × 24 cm' },
    tips: [
      t('Une radiographie initiale normale n’élimine pas une fracture : si la suspicion persiste, immobiliser et contrôler à 10–14 jours, ou IRM / scanner selon le protocole.', 'A normal initial radiograph does not rule out a fracture: if suspicion persists, immobilise and repeat at 10–14 days, or MRI / CT according to protocol.'),
      t('Pas d’inclinaison ulnaire forcée si une fracture du radius est suspectée.', 'Do not force ulnar deviation if a radius fracture is suspected.')
    ]
  },
  // ───────────── Forearm ─────────────
  {
    id: 'forearm-ap',
    part: 'forearm',
    name: t('Avant-bras de face', 'Forearm AP'),
    projection: t('AP', 'AP'),
    aka: ['avant-bras face', 'radius', 'ulna', 'cubitus', 'Monteggia', 'Galeazzi'],
    description: t(
      'Radius et ulna sur toute leur longueur avec les articulations du poignet et du coude. Les deux articulations doivent toujours être incluses.',
      'Whole radius and ulna with the wrist and elbow joints. Both joints must always be included.'
    ),
    positioning: [
      seatedArm,
      t('Coude en extension complète, main en supination (paume vers le haut).', 'Elbow fully extended, hand supinated (palm up).'),
      t('Épicondyles parallèles au détecteur ; le patient se penche latéralement si besoin.', 'Humeral epicondyles parallel to the detector; the patient leans sideways if needed.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré au milieu de l’avant-bras.', 'Centred on the mid-forearm.')
    ],
    collimation: t('Du coude au poignet inclus (articulations comprises), bords cutanés latéraux.', 'From the elbow to the wrist, both joints included, lateral skin margins.'),
    criteria: [
      t('Coude et poignet inclus.', 'Elbow and wrist included.'),
      t('Radius et ulna séparés, sauf légère superposition de la tête et du col radial avec l’ulna.', 'Radius and ulna separate, except slight overlap of the radial head and neck with the ulna.'),
      t('Épicondyles de profil (pas de rotation).', 'Epicondyles in profile (no rotation).')
    ],
    pathologies: [
      t('Fractures diaphysaires des deux os ou d’un seul os', 'Shaft fractures of one or both bones'),
      t('Fracture de Monteggia (ulna + luxation de la tête radiale)', 'Monteggia fracture (ulna + radial head dislocation)'),
      t('Fracture de Galeazzi (radius + luxation radio-ulnaire distale)', 'Galeazzi fracture (radius + distal radioulnar dislocation)'),
      t('Corps étranger, tumeur osseuse', 'Foreign body, bone tumour')
    ],
    exposure: { kv: [58, 65], mas: [2.5, 4], sid: [100, 115], grid: false, detector: '30 × 40 cm', orientation: 'portrait' },
    tips: [t('Ne pas mettre en supination un avant-bras fracturé : réaliser l’incidence dans la position trouvée.', 'Do not supinate a fractured forearm: image it in the position found.')]
  },
  {
    id: 'forearm-lat',
    part: 'forearm',
    name: t('Avant-bras de profil', 'Forearm lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['avant-bras profil'],
    description: t(
      'Complète la face : déplacement antéro-postérieur des fractures et congruence radio-capitellaire au coude.',
      'Complements the AP: antero-posterior displacement of fractures and radiocapitellar alignment at the elbow.'
    ),
    positioning: [
      seatedArm,
      t('Coude fléchi à 90°, bord ulnaire contre le détecteur, pouce en haut.', 'Elbow flexed at 90°, ulnar side on the detector, thumb up.'),
      t('Épicondyles superposés, perpendiculaires au détecteur ; main de profil.', 'Epicondyles superimposed, perpendicular to the detector; hand in lateral.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré au milieu de l’avant-bras.', 'Centred on the mid-forearm.')
    ],
    collimation: t('Du coude au poignet inclus.', 'From the elbow to the wrist, both included.'),
    criteria: [
      t('Coude et poignet inclus.', 'Elbow and wrist included.'),
      t('Épicondyles superposés ; tête radiale superposée à l’apophyse coronoïde.', 'Epicondyles superimposed; radial head superimposed on the coronoid process.'),
      t('Radius et ulna distaux superposés.', 'Distal radius and ulna superimposed.')
    ],
    pathologies: [
      t('Déplacement des fractures diaphysaires', 'Displacement of shaft fractures'),
      t('Luxation de la tête radiale (ligne radio-capitellaire rompue) : Monteggia', 'Radial head dislocation (radiocapitellar line broken): Monteggia'),
      t('Galeazzi, corps étranger', 'Galeazzi, foreign body')
    ],
    exposure: { kv: [58, 65], mas: [2.5, 4], sid: [100, 115], grid: false, detector: '30 × 40 cm', orientation: 'portrait' }
  },
  // ───────────── Elbow ─────────────
  {
    id: 'elbow-ap',
    part: 'elbow',
    name: t('Coude de face', 'Elbow AP'),
    projection: t('AP', 'AP'),
    aka: ['coude face', 'palette humérale', 'supracondylienne'],
    description: t(
      'Palette humérale, épicondyles, interligne huméro-radial et huméro-ulnaire, tête et col du radius.',
      'Distal humerus, epicondyles, radiocapitellar and ulnotrochlear joints, radial head and neck.'
    ),
    positioning: [
      seatedArm,
      t('Coude en extension complète, main en supination.', 'Elbow fully extended, hand supinated.'),
      t('Épicondyles parallèles au détecteur ; le patient se penche latéralement si nécessaire.', 'Epicondyles parallel to the detector; the patient leans sideways if needed.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré sur l’interligne du coude, environ 2 cm sous le milieu de la ligne bi-épicondylienne.', 'Centred on the elbow joint, about 2 cm distal to the midpoint between the epicondyles.')
    ],
    collimation: t('Environ 8 cm au-dessus et au-dessous du coude ; bords cutanés.', 'About 8 cm above and below the elbow; skin margins.'),
    criteria: [
      t('Épicondyles de profil, interligne articulaire ouvert.', 'Epicondyles in profile, joint space open.'),
      t('Tête et col radial légèrement superposés à l’ulna.', 'Radial head and neck slightly superimposed on the ulna.'),
      t('Olécrâne logé dans la fossette olécrânienne.', 'Olecranon seated in the olecranon fossa.')
    ],
    pathologies: [
      t('Fracture supracondylienne (enfant)', 'Supracondylar fracture (child)'),
      t('Fracture du condyle latéral, arrachement de l’épicondyle médial', 'Lateral condyle fracture, medial epicondyle avulsion'),
      t('Fracture de la tête radiale (adulte)', 'Radial head fracture (adult)'),
      t('Fracture de l’olécrâne, luxation du coude', 'Olecranon fracture, elbow dislocation'),
      t('Arthrose, corps étrangers intra-articulaires', 'Osteoarthritis, loose bodies')
    ],
    exposure: { kv: [60, 66], mas: [2.5, 4], sid: [100, 115], grid: false, detector: '18 × 24 cm' },
    tips: [t('Coude non extensible : deux faces, l’une humérus à plat, l’autre avant-bras à plat.', 'Elbow that cannot be extended: two APs, one with the humerus flat and one with the forearm flat.')]
  },
  {
    id: 'elbow-lat',
    part: 'elbow',
    name: t('Coude de profil', 'Elbow lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['coude profil', 'liserés graisseux', 'fat pad'],
    description: t(
      'Coude fléchi à 90° : olécrâne, apophyse coronoïde, tête radiale et liserés graisseux. Le signe du liseré graisseux postérieur révèle un épanchement et une fracture occulte.',
      'Elbow flexed at 90°: olecranon, coronoid process, radial head and fat pads. A visible posterior fat pad indicates an effusion and an occult fracture.'
    ),
    positioning: [
      seatedArm,
      t('Coude fléchi à 90°, bord ulnaire de l’avant-bras contre le détecteur.', 'Elbow flexed at 90°, ulnar side of the forearm on the detector.'),
      t('Main de profil, pouce en haut ; épicondyles superposés et perpendiculaires au détecteur.', 'Hand in lateral, thumb up; epicondyles superimposed and perpendicular to the detector.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré sur l’interligne du coude (épicondyle latéral).', 'Centred on the elbow joint (lateral epicondyle).')
    ],
    collimation: t('Tiers distal du bras et tiers proximal de l’avant-bras.', 'Distal third of the arm and proximal third of the forearm.'),
    criteria: [
      t('Flexion à 90°.', 'Elbow flexed at 90°.'),
      t('Trois arcs concentriques (sillon trochléen, condyle, incisure trochléaire de l’ulna).', 'Three concentric arcs (trochlear sulcus, capitulum, trochlear notch of the ulna).'),
      t('Tête radiale superposée en partie à la coronoïde ; olécrâne de profil.', 'Radial head partly superimposed on the coronoid; olecranon in profile.'),
      t('Liserés graisseux visibles (exposition adaptée aux parties molles).', 'Fat pads visible (exposure suitable for soft tissue).')
    ],
    pathologies: [
      t('Épanchement articulaire (liseré graisseux postérieur visible = fracture occulte)', 'Joint effusion (visible posterior fat pad = occult fracture)'),
      t('Fracture supracondylienne (ligne humérale antérieure)', 'Supracondylar fracture (anterior humeral line)'),
      t('Luxation de la tête radiale (ligne radio-capitellaire)', 'Radial head dislocation (radiocapitellar line)'),
      t('Fracture de l’olécrâne, de la coronoïde', 'Olecranon or coronoid fracture'),
      t('Luxation du coude', 'Elbow dislocation')
    ],
    exposure: { kv: [60, 66], mas: [2.5, 4], sid: [100, 115], grid: false, detector: '18 × 24 cm' }
  },
  // ───────────── Shoulder ─────────────
  {
    id: 'shoulder-ap',
    part: 'shoulder',
    name: t('Épaule de face (rotation neutre)', 'Shoulder AP (neutral rotation)'),
    projection: t('AP', 'AP'),
    aka: ['épaule face', 'rotation interne', 'rotation externe', 'RI', 'RE', 'Grashey', 'gléno-humérale'],
    description: t(
      'Articulation gléno-humérale, extrémité supérieure de l’humérus, acromion, articulation acromio-claviculaire et tiers externe de la clavicule. Hors traumatisme, complétée par des faces en rotation interne et externe.',
      'Glenohumeral joint, proximal humerus, acromion, acromioclavicular joint and lateral clavicle. In non-trauma cases, complemented by APs in internal and external rotation.'
    ),
    positioning: [
      t('Patient debout ou assis (ou couché), dos contre le détecteur, épaule examinée centrée.', 'Patient standing or seated (or supine), back against the detector, affected shoulder centred.'),
      t('Bras le long du corps, paume tournée vers la cuisse (rotation neutre).', 'Arm along the body, palm facing the thigh (neutral rotation).'),
      t('Pour dégager l’interligne gléno-huméral (incidence de Grashey) : tourner le patient de 35 à 45° vers le côté examiné.', 'To open the glenohumeral joint space (Grashey view): rotate the patient 35 to 45° towards the affected side.'),
      t('Variantes hors traumatisme : rotation externe (paume en avant, trochiter de profil) et rotation interne (dos de la main sur la fesse ou main sur le ventre, trochin de profil).', 'Non-trauma variants: external rotation (palm forward, greater tuberosity in profile) and internal rotation (back of hand on the buttock or hand on the abdomen, lesser tuberosity in profile).')
    ],
    centralRay: [
      t('Horizontal (debout), perpendiculaire au détecteur.', 'Horizontal (erect), perpendicular to the detector.'),
      t('Centré environ 2 cm sous l’apophyse coracoïde, sur l’interligne gléno-huméral.', 'Centred about 2 cm below the coracoid process, on the glenohumeral joint.')
    ],
    collimation: t('Épaule entière : acromion, clavicule externe, tiers proximal de l’humérus et omoplate supérieure.', 'Whole shoulder: acromion, lateral clavicle, proximal third of the humerus and upper scapula.'),
    criteria: [
      t('Extrémité supérieure de l’humérus, clavicule externe et acromion inclus.', 'Proximal humerus, lateral clavicle and acromion included.'),
      t('Rotation conforme à la demande (trochiter de profil en RE, tête « en ampoule » en RI).', 'Rotation as requested (greater tuberosity in profile in ER, “light-bulb” head in IR).'),
      t('Contraste suffisant pour voir les calcifications des parties molles.', 'Enough contrast to show soft-tissue calcifications.')
    ],
    pathologies: [
      t('Fracture de l’extrémité supérieure de l’humérus (col chirurgical, trochiter)', 'Proximal humerus fracture (surgical neck, greater tuberosity)'),
      t('Luxation antérieure (tête sous la coracoïde) ; luxation postérieure (tête « en ampoule », facile à manquer)', 'Anterior dislocation (head below the coracoid); posterior dislocation (“light-bulb” head, easy to miss)'),
      t('Encoche de Hill-Sachs (mieux vue en rotation interne)', 'Hill-Sachs lesion (best seen in internal rotation)'),
      t('Tendinopathie calcifiante de la coiffe des rotateurs', 'Calcific tendinitis of the rotator cuff'),
      t('Arthrose gléno-humérale, omarthrose excentrée (espace sous-acromial < 7 mm)', 'Glenohumeral osteoarthritis, cuff arthropathy (acromiohumeral distance < 7 mm)'),
      t('Disjonction acromio-claviculaire', 'Acromioclavicular separation')
    ],
    exposure: {
      kv: [70, 80],
      mas: [8, 16],
      sid: [100, 115],
      grid: true,
      detector: '24 × 30 cm',
      aec: t('Cellule centrale', 'Central chamber'),
      breathing: t('Respiration suspendue', 'Suspended respiration')
    },
    tips: [t('En traumatologie : ne pas mobiliser le bras ; face dans la position trouvée + profil de Lamy.', 'In trauma: do not move the arm; AP as found + scapular Y view.')]
  },
  {
    id: 'shoulder-y',
    part: 'shoulder',
    name: t('Profil de Lamy (profil d’omoplate)', 'Scapular Y view (Lamy lateral)'),
    projection: t('Profil', 'Lateral'),
    aka: ['Lamy', 'scapular Y', 'Y view', 'profil omoplate', 'Neer', 'profil de coiffe', 'outlet'],
    description: t(
      'Vrai profil de l’omoplate, qui dessine un « Y » (acromion, coracoïde, corps de l’omoplate). La tête humérale doit être centrée sur l’intersection du Y (glène). Incidence clé pour diagnostiquer une luxation.',
      'True lateral of the scapula, which forms a “Y” (acromion, coracoid, scapular body). The humeral head should be centred on the intersection of the Y (glenoid). Key view to diagnose a dislocation.'
    ),
    positioning: [
      t('Patient debout ou assis, face au détecteur, épaule examinée contre le détecteur.', 'Patient standing or seated, facing the detector, affected shoulder against it.'),
      t('Rotation du corps de 45 à 60° : l’épaule opposée s’écarte du détecteur jusqu’à ce que l’omoplate soit perpendiculaire au détecteur (palper le bord interne de l’omoplate).', 'Rotate the body 45 to 60°, the opposite shoulder moving away from the detector, until the scapula is perpendicular to it (palpate the medial border of the scapula).'),
      t('Bras le long du corps, sans le mobiliser en traumatologie.', 'Arm hanging along the body, not moved in trauma.')
    ],
    centralRay: [
      t('Horizontal, perpendiculaire au détecteur.', 'Horizontal, perpendicular to the detector.'),
      t('Centré sur l’articulation gléno-humérale, environ 5 cm sous le sommet de l’épaule.', 'Centred on the glenohumeral joint, about 5 cm below the top of the shoulder.'),
      t('Variante de Neer (défilé sous-acromial) : rayon incliné de 10 à 15° vers les pieds.', 'Neer outlet variant: beam angled 10 to 15° caudally.')
    ],
    collimation: t('Omoplate entière et tiers proximal de l’humérus.', 'Whole scapula and proximal third of the humerus.'),
    criteria: [
      t('Corps de l’omoplate de profil (fin, sans superposition costale si possible).', 'Scapular body in profile (thin, ideally free of the ribs).'),
      t('Branches du Y (acromion et coracoïde) symétriques.', 'Arms of the Y (acromion and coracoid) symmetrical.'),
      t('En l’absence de luxation, tête humérale centrée sur l’intersection du Y.', 'Without dislocation, humeral head centred on the intersection of the Y.')
    ],
    pathologies: [
      t('Luxation antérieure (tête en avant, sous la coracoïde)', 'Anterior dislocation (head anterior, below the coracoid)'),
      t('Luxation postérieure (tête en arrière, sous l’acromion)', 'Posterior dislocation (head posterior, below the acromion)'),
      t('Fractures de l’omoplate, de l’acromion, de la coracoïde', 'Fractures of the scapula, acromion, coracoid'),
      t('Déplacement d’une fracture de l’humérus proximal', 'Displacement of a proximal humerus fracture'),
      t('Forme de l’acromion, conflit sous-acromial (variante de Neer)', 'Acromion shape, subacromial impingement (Neer variant)')
    ],
    exposure: {
      kv: [75, 85],
      mas: [12, 20],
      sid: [100, 115],
      grid: true,
      detector: '24 × 30 cm',
      orientation: 'portrait',
      aec: t('Cellule centrale', 'Central chamber'),
      breathing: t('Respiration suspendue', 'Suspended respiration')
    }
  },
  {
    id: 'clavicle-ap',
    part: 'shoulder',
    name: t('Clavicule de face', 'Clavicle AP'),
    projection: t('AP', 'AP'),
    aka: ['clavicule', 'clavicle', 'face ascendante'],
    description: t(
      'Clavicule entière avec les articulations sterno-claviculaire et acromio-claviculaire. Souvent complétée par une incidence ascendante (rayon céphalique) qui projette la clavicule au-dessus des côtes.',
      'Whole clavicle with the sternoclavicular and acromioclavicular joints. Often complemented by an axial view (cephalic beam) projecting the clavicle above the ribs.'
    ),
    positioning: [
      t('Patient debout ou couché, dos contre le détecteur, bras le long du corps.', 'Patient standing or supine, back against the detector, arms along the body.'),
      t('Clavicule centrée sur le détecteur, tête tournée vers le côté opposé.', 'Clavicle centred on the detector, head turned to the opposite side.')
    ],
    centralRay: [
      t('Perpendiculaire au détecteur, centré au milieu de la clavicule.', 'Perpendicular to the detector, centred on the mid-clavicle.'),
      t('Incidence ascendante : rayon incliné de 15 à 30° vers la tête (plus d’inclinaison chez le patient mince).', 'Axial view: beam angled 15 to 30° cephalically (more angle in thin patients).')
    ],
    collimation: t('Clavicule entière, de l’acromion au sternum.', 'Whole clavicle, from the acromion to the sternum.'),
    criteria: [
      t('Clavicule entière avec ses deux articulations.', 'Whole clavicle with both joints.'),
      t('Incidence ascendante : clavicule projetée au-dessus de l’omoplate et des côtes, seule l’extrémité interne se superpose aux côtes.', 'Axial view: clavicle projected above the scapula and ribs, only the medial end overlapping the ribs.')
    ],
    pathologies: [
      t('Fracture de la clavicule (tiers moyen dans environ 80 % des cas)', 'Clavicle fracture (middle third in about 80% of cases)'),
      t('Disjonction acromio-claviculaire', 'Acromioclavicular separation'),
      t('Luxation sterno-claviculaire', 'Sternoclavicular dislocation'),
      t('Suivi de consolidation (cal osseux)', 'Healing follow-up (callus)')
    ],
    exposure: {
      kv: [70, 80],
      mas: [6, 12],
      sid: [100, 115],
      grid: true,
      detector: '24 × 30 cm',
      orientation: 'landscape',
      breathing: t('Inspiration bloquée', 'Inspiration, held')
    }
  }
];
