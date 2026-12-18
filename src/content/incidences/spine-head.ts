import type { Incidence } from '../types';
import { t } from '../t';

export const spine: Incidence[] = [
  {
    id: 'cspine-ap',
    part: 'cspine',
    name: t('Rachis cervical de face', 'Cervical spine AP'),
    projection: t('AP', 'AP'),
    aka: ['cervical face', 'C-spine', 'rachis cervical'],
    description: t(
      'Vertèbres C3 à T2 de face : corps vertébraux, uncus, espaces intervertébraux, épineuses ; colonne d’air trachéale.',
      'Vertebrae C3 to T2 in AP: vertebral bodies, uncinate processes, disc spaces, spinous processes; tracheal air column.'
    ),
    positioning: [
      t('Patient couché ou debout, dos contre le détecteur, plan sagittal médian centré, sans rotation.', 'Patient supine or standing, back against the detector, midsagittal plane centred, no rotation.'),
      t('Menton relevé : la ligne bord inférieur des incisives supérieures – pointe des mastoïdes est perpendiculaire au détecteur (la mandibule masque C1–C2).', 'Chin raised: the line from the lower edge of the upper incisors to the mastoid tips is perpendicular to the detector (the mandible covers C1–C2).'),
      t('Épaules abaissées.', 'Shoulders depressed.')
    ],
    centralRay: [
      t('Incliné de 15 à 20° vers la tête (céphalique).', 'Angled 15 to 20° cephalically.'),
      t('Entrant sur la ligne médiane au niveau de C4 (bord inférieur du cartilage thyroïde).', 'Entering the midline at C4 (lower edge of the thyroid cartilage).')
    ],
    collimation: t('De la base du crâne à T2 ; largeur du cou.', 'From the skull base to T2; width of the neck.'),
    criteria: [
      t('C3 à T2 visibles ; espaces intervertébraux ouverts.', 'C3 to T2 visible; disc spaces open.'),
      t('Pas de rotation : épineuses sur la ligne médiane, pédicules symétriques.', 'No rotation: spinous processes on the midline, symmetrical pedicles.'),
      t('Mandibule superposée à l’occiput et à C1–C2.', 'Mandible superimposed on the occiput and C1–C2.')
    ],
    pathologies: [
      t('Fractures (avec le profil), trouble de l’alignement', 'Fractures (with the lateral), malalignment'),
      t('Uncarthrose, discopathie', 'Uncovertebral osteoarthritis, disc disease'),
      t('Côte cervicale, scoliose', 'Cervical rib, scoliosis'),
      t('Fracture d’épineuse', 'Spinous process fracture')
    ],
    exposure: { kv: [70, 80], mas: [6, 10], sid: [100, 115], grid: true, detector: '18 × 24 cm', orientation: 'portrait', breathing: t('Respiration suspendue', 'Suspended respiration') },
    tips: [t('Traumatisme : ne pas mobiliser le cou ni retirer le collier. Le scanner est l’examen de première intention en cas de traumatisme significatif.', 'Trauma: do not move the neck or remove the collar. CT is first-line in significant trauma.')]
  },
  {
    id: 'cspine-lat',
    part: 'cspine',
    name: t('Rachis cervical de profil', 'Cervical spine lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['cervical profil', 'C-spine lateral', 'C7'],
    description: t(
      'Incidence essentielle du rachis cervical : alignement (lignes vertébrales antérieure, postérieure et spino-lamaire), corps, disques, articulaires, épineuses, parties molles pré-vertébrales. C7–T1 doit être visible.',
      'The key cervical spine view: alignment (anterior, posterior and spinolaminar lines), bodies, discs, facet joints, spinous processes, prevertebral soft tissue. C7–T1 must be visible.'
    ),
    positioning: [
      t('Patient debout ou assis, épaule contre le détecteur, plan sagittal médian parallèle au détecteur.', 'Patient standing or seated, shoulder against the detector, midsagittal plane parallel to the detector.'),
      t('Épaules abaissées au maximum (le patient tient une charge dans chaque main ou tire ses bras vers le bas).', 'Shoulders depressed as far as possible (the patient holds a weight in each hand or pulls the arms down).'),
      t('Menton légèrement relevé pour dégager la mandibule de C1–C2.', 'Chin slightly raised to clear the mandible from C1–C2.')
    ],
    centralRay: [
      t('Horizontal, perpendiculaire au détecteur.', 'Horizontal, perpendicular to the detector.'),
      t('Centré sur C4 (bord supérieur du cartilage thyroïde).', 'Centred on C4 (upper border of the thyroid cartilage).')
    ],
    collimation: t('De la base du crâne à T1 ; du menton à la nuque.', 'From the skull base to T1; from the chin to the back of the neck.'),
    criteria: [
      t('C1 à la jonction C7–T1 visibles (sinon incidence du nageur).', 'C1 to the C7–T1 junction visible (otherwise swimmer’s view).'),
      t('Bords postérieurs des corps vertébraux superposés ; articulaires superposées.', 'Posterior borders of the vertebral bodies superimposed; facet joints superimposed.'),
      t('Mandibule non superposée à C1–C2.', 'Mandible not overlapping C1–C2.')
    ],
    pathologies: [
      t('Fractures, luxations (rupture des lignes d’alignement)', 'Fractures, dislocations (broken alignment lines)'),
      t('Épaississement des parties molles pré-vertébrales', 'Prevertebral soft-tissue swelling'),
      t('Fracture de l’odontoïde', 'Odontoid fracture'),
      t('Cervicarthrose, discopathie, perte de la lordose', 'Cervical spondylosis, disc disease, loss of lordosis')
    ],
    exposure: {
      kv: [70, 80],
      mas: [8, 16],
      sid: [150, 180],
      grid: true,
      detector: '24 × 30 cm',
      orientation: 'portrait',
      breathing: t('Expiration bloquée (abaisse les épaules)', 'Expiration, held (lowers the shoulders)'),
      note: t('Grande distance pour compenser l’éloignement du rachis par rapport au détecteur.', 'Long SID to compensate for the distance between spine and detector.')
    },
    tips: [t('Traumatisme : profil en rayon horizontal, patient couché, collier en place, sans mobiliser la tête.', 'Trauma: cross-table lateral, patient supine, collar on, head not moved.')]
  },
  {
    id: 'cspine-odontoid',
    part: 'cspine',
    name: t('C1–C2 bouche ouverte', 'Open-mouth odontoid (C1–C2)'),
    projection: t('AP', 'AP'),
    aka: ['odontoïde', 'bouche ouverte', 'dens', 'atlas', 'axis', 'C1 C2', 'open mouth'],
    description: t(
      'Odontoïde (dent de l’axis) et masses latérales de l’atlas et de l’axis vues à travers la bouche ouverte.',
      'Dens (odontoid process) and the lateral masses of the atlas and axis seen through the open mouth.'
    ),
    positioning: [
      t('Patient couché ou debout, dos contre le détecteur, plan sagittal médian centré, sans rotation.', 'Patient supine or standing, back against the detector, midsagittal plane centred, no rotation.'),
      t('Bouche ouverte au maximum.', 'Mouth opened as wide as possible.'),
      t('Aligner le bord inférieur des incisives supérieures et la pointe des mastoïdes sur une ligne perpendiculaire au détecteur.', 'Align the lower edge of the upper incisors and the mastoid tips on a line perpendicular to the detector.')
    ],
    centralRay: [
      t('Perpendiculaire au détecteur.', 'Perpendicular to the detector.'),
      t('Centré au milieu de la bouche ouverte.', 'Centred on the middle of the open mouth.')
    ],
    collimation: t('Serrée sur la bouche ouverte (C1–C2).', 'Tight to the open mouth (C1–C2).'),
    criteria: [
      t('Dent de l’axis entière et masses latérales de C1 et C2 visibles.', 'Whole dens and lateral masses of C1 and C2 visible.'),
      t('Incisives supérieures et base du crâne superposées, hors de l’odontoïde.', 'Upper incisors and skull base superimposed, clear of the dens.'),
      t('Pas de rotation : masses latérales à égale distance de la dent.', 'No rotation: lateral masses equidistant from the dens.')
    ],
    pathologies: [
      t('Fractures de l’odontoïde (types I à III)', 'Odontoid fractures (types I to III)'),
      t('Fracture de Jefferson (débord des masses latérales de C1)', 'Jefferson fracture (overhanging C1 lateral masses)'),
      t('Subluxation rotatoire atloïdo-axoïdienne', 'Atlantoaxial rotatory subluxation'),
      t('Érosion de la dent (polyarthrite rhumatoïde)', 'Dens erosion (rheumatoid arthritis)')
    ],
    exposure: { kv: [70, 80], mas: [8, 12], sid: [100, 115], grid: true, detector: '18 × 24 cm' },
    tips: [t('Demander au patient de dire doucement « aaah » pendant l’exposition pour abaisser la langue.', 'Ask the patient to say “aah” softly during exposure to keep the tongue down.')]
  },
  {
    id: 'lspine-ap',
    part: 'lspine',
    name: t('Rachis lombaire de face', 'Lumbar spine AP'),
    projection: t('AP', 'AP'),
    aka: ['lombaire face', 'L-spine', 'rachis lombaire', 'lombalgie'],
    description: t(
      'Vertèbres lombaires de T12 au sacrum : corps, pédicules, apophyses transverses et épineuses, articulations sacro-iliaques, ombres des psoas.',
      'Lumbar vertebrae from T12 to the sacrum: bodies, pedicles, transverse and spinous processes, sacroiliac joints, psoas shadows.'
    ),
    positioning: [
      t('Patient couché sur le dos, plan sagittal médian centré, sans rotation.', 'Patient supine, midsagittal plane centred, no rotation.'),
      t('Hanches et genoux fléchis, pieds à plat sur la table : réduit la lordose et rapproche le rachis du détecteur.', 'Hips and knees flexed, feet flat on the table: reduces the lordosis and brings the spine closer to the detector.'),
      t('Bras sur la poitrine.', 'Arms on the chest.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Détecteur 35 × 43 cm : centré sur la ligne médiane au niveau des crêtes iliaques (L4–L5), sacrum inclus.', '35 × 43 cm detector: centred on the midline at the iliac crests (L4–L5), sacrum included.'),
      t('Détecteur 30 × 40 cm : centré sur L3, environ 4 cm au-dessus des crêtes iliaques.', '30 × 40 cm detector: centred on L3, about 4 cm above the iliac crests.')
    ],
    collimation: t('De T12 au sacrum ; largeur environ 15 cm, articulations sacro-iliaques incluses.', 'From T12 to the sacrum; about 15 cm wide, sacroiliac joints included.'),
    criteria: [
      t('T12 au sacrum visibles.', 'T12 to the sacrum visible.'),
      t('Pas de rotation : épineuses médianes, pédicules et sacro-iliaques symétriques.', 'No rotation: spinous processes midline, symmetrical pedicles and sacroiliac joints.'),
      t('Espaces intervertébraux ouverts ; bords des psoas visibles.', 'Disc spaces open; psoas margins visible.')
    ],
    pathologies: [
      t('Fractures (tassement, apophyses transverses)', 'Fractures (compression, transverse processes)'),
      t('Scoliose', 'Scoliosis'),
      t('Arthrose, discopathie', 'Osteoarthritis, disc disease'),
      t('Métastases (pédicule absent : signe du « borgne »)', 'Metastases (missing pedicle: “winking owl” sign)'),
      t('Sacro-iliite, vertèbre de transition', 'Sacroiliitis, transitional vertebra')
    ],
    exposure: {
      kv: [75, 85],
      mas: [20, 40],
      sid: [100, 115],
      grid: true,
      detector: '35 × 43 cm ou 30 × 40 cm',
      orientation: 'portrait',
      aec: t('Cellule centrale', 'Central chamber'),
      breathing: t('Expiration bloquée', 'Expiration, held')
    },
    tips: [t('Vérifier l’absence de grossesse chez la femme en âge de procréer.', 'Check pregnancy status in women of childbearing age.')]
  },
  {
    id: 'lspine-lat',
    part: 'lspine',
    name: t('Rachis lombaire de profil', 'Lumbar spine lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['lombaire profil', 'spondylolisthésis', 'tassement'],
    description: t(
      'Corps vertébraux lombaires, espaces discaux, trous de conjugaison, épineuses et charnière lombo-sacrée de profil.',
      'Lumbar vertebral bodies, disc spaces, intervertebral foramina, spinous processes and lumbosacral junction in lateral.'
    ),
    positioning: [
      t('Patient couché sur le côté (gauche le plus souvent), hanches et genoux fléchis, coussin sous la tête.', 'Patient lying on the side (usually the left), hips and knees flexed, pillow under the head.'),
      t('Plan frontal médian centré ; épaules et bassin perpendiculaires à la table.', 'Midcoronal plane centred; shoulders and pelvis perpendicular to the table.'),
      t('Cale radiotransparente sous la taille pour que le rachis soit parallèle à la table.', 'Radiolucent pad under the waist so the spine is parallel to the table.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Détecteur 35 × 43 cm : centré sur L4 (crête iliaque) ; 30 × 40 cm : sur L3, environ 4 cm au-dessus de la crête.', '35 × 43 cm detector: centred on L4 (iliac crest); 30 × 40 cm: on L3, about 4 cm above the crest.'),
      t('Si le rachis n’est pas parallèle à la table, incliner de 5 à 8° vers les pieds.', 'If the spine is not parallel to the table, angle 5 to 8° caudally.')
    ],
    collimation: t('De T12 au sacrum, des corps vertébraux aux épineuses.', 'From T12 to the sacrum, from the vertebral bodies to the spinous processes.'),
    criteria: [
      t('T12 au sacrum visibles.', 'T12 to the sacrum visible.'),
      t('Bords postérieurs des corps vertébraux superposés (pas de rotation).', 'Posterior borders of the vertebral bodies superimposed (no rotation).'),
      t('Espaces discaux et trous de conjugaison ouverts.', 'Disc spaces and intervertebral foramina open.')
    ],
    pathologies: [
      t('Tassement vertébral (ostéoporose, traumatisme)', 'Vertebral compression fracture (osteoporosis, trauma)'),
      t('Spondylolisthésis (grade de Meyerding) et lyse isthmique', 'Spondylolisthesis (Meyerding grade) and spondylolysis'),
      t('Discopathie (pincement), ostéophytes', 'Disc disease (narrowing), osteophytes'),
      t('Troubles de la statique', 'Alignment disorders')
    ],
    exposure: {
      kv: [85, 95],
      mas: [40, 80],
      sid: [100, 115],
      grid: true,
      detector: '35 × 43 cm ou 30 × 40 cm',
      orientation: 'portrait',
      aec: t('Cellule centrale', 'Central chamber'),
      breathing: t('Expiration bloquée', 'Expiration, held'),
      note: t('Plaque de plomb sur la table derrière le patient pour limiter le rayonnement diffusé.', 'Lead mat on the table behind the patient to reduce scatter.')
    }
  }
];

export const head: Incidence[] = [
  {
    id: 'skull-pa',
    part: 'skull',
    name: t('Crâne de face (PA)', 'Skull PA'),
    projection: t('PA', 'PA'),
    aka: ['crâne face', 'skull', 'Caldwell', 'face haute', 'fronto-plaque'],
    description: t(
      'Voûte crânienne, os frontal, orbites et sinus frontaux de face. L’inclinaison de 15° (Caldwell) dégage les orbites des rochers.',
      'Cranial vault, frontal bone, orbits and frontal sinuses in PA. The 15° angle (Caldwell) clears the orbits of the petrous ridges.'
    ),
    positioning: [
      t('Patient assis ou debout face au détecteur, front et nez contre le détecteur.', 'Patient seated or standing facing the detector, forehead and nose against it.'),
      t('Ligne orbito-méatale perpendiculaire au détecteur.', 'Orbitomeatal line perpendicular to the detector.'),
      t('Plan sagittal médian perpendiculaire et centré (pas de rotation ni d’inclinaison).', 'Midsagittal plane perpendicular and centred (no rotation or tilt).')
    ],
    centralRay: [
      t('PA 0° : horizontal, perpendiculaire, sortant au nasion.', 'PA 0°: horizontal, perpendicular, exiting at the nasion.'),
      t('Caldwell : incliné de 15° vers les pieds (caudal), sortant au nasion.', 'Caldwell: angled 15° caudally, exiting at the nasion.')
    ],
    collimation: t('Crâne entier.', 'Whole skull.'),
    criteria: [
      t('Crâne entier ; pas de rotation : distance bord externe de l’orbite – bord du crâne égale des deux côtés.', 'Whole skull; no rotation: equal distance from the lateral orbital margin to the skull margin on both sides.'),
      t('PA 0° : rochers remplissant les orbites ; Caldwell 15° : rochers dans le tiers inférieur des orbites.', 'PA 0°: petrous ridges filling the orbits; Caldwell 15°: petrous ridges in the lower third of the orbits.')
    ],
    pathologies: [
      t('Fractures de la voûte', 'Skull vault fractures'),
      t('Sinusite frontale (Caldwell)', 'Frontal sinusitis (Caldwell)'),
      t('Lésions lytiques (myélome, métastases), maladie de Paget', 'Lytic lesions (myeloma, metastases), Paget disease'),
      t('Contrôle post-opératoire, matériel', 'Post-operative control, hardware')
    ],
    exposure: { kv: [70, 80], mas: [15, 25], sid: [100, 115], grid: true, detector: '24 × 30 cm', orientation: 'portrait', aec: t('Cellule centrale', 'Central chamber'), breathing: t('Respiration suspendue', 'Suspended respiration') },
    tips: [t('La radiographie du crâne n’est plus indiquée dans le traumatisme crânien : le scanner est l’examen de référence.', 'Skull radiography is no longer indicated for head injury: CT is the reference examination.')]
  },
  {
    id: 'skull-lat',
    part: 'skull',
    name: t('Crâne de profil', 'Skull lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['crâne profil', 'selle turcique', 'sella'],
    description: t(
      'Voûte crânienne de profil, selle turcique, base du crâne et parties molles de la face.',
      'Cranial vault in lateral, sella turcica, skull base and facial soft tissues.'
    ),
    positioning: [
      t('Patient assis ou en procubitus, tête de profil strict, côté examiné contre le détecteur.', 'Patient seated or semi-prone, head in true lateral, affected side against the detector.'),
      t('Plan sagittal médian parallèle au détecteur ; ligne bipupillaire perpendiculaire.', 'Midsagittal plane parallel to the detector; interpupillary line perpendicular to it.'),
      t('Ligne infra-orbito-méatale parallèle au bord transversal du détecteur.', 'Infraorbitomeatal line parallel to the transverse edge of the detector.')
    ],
    centralRay: [
      t('Horizontal, perpendiculaire au détecteur.', 'Horizontal, perpendicular to the detector.'),
      t('Centré 5 cm au-dessus du conduit auditif externe.', 'Centred 5 cm above the external acoustic meatus.')
    ],
    collimation: t('Crâne entier.', 'Whole skull.'),
    criteria: [
      t('Selle turcique de profil, clinoïdes antérieures superposées.', 'Sella turcica in profile, anterior clinoids superimposed.'),
      t('Toits des orbites, branches montantes de la mandibule et conduits auditifs superposés.', 'Orbital roofs, mandibular rami and acoustic meati superimposed.')
    ],
    pathologies: [
      t('Fractures de la voûte, corps étranger', 'Skull vault fractures, foreign body'),
      t('Élargissement de la selle turcique (adénome hypophysaire)', 'Enlarged sella turcica (pituitary adenoma)'),
      t('Lacunes à l’emporte-pièce (myélome), maladie de Paget', 'Punched-out lesions (myeloma), Paget disease'),
      t('Craniosténose (enfant)', 'Craniosynostosis (child)')
    ],
    exposure: { kv: [70, 75], mas: [10, 20], sid: [100, 115], grid: true, detector: '24 × 30 cm', orientation: 'landscape', aec: t('Cellule centrale', 'Central chamber'), breathing: t('Respiration suspendue', 'Suspended respiration') }
  },
  {
    id: 'sinus-blondeau',
    part: 'skull',
    name: t('Incidence de Blondeau (nez-menton-plaque)', 'Blondeau / Waters (occipitomental)'),
    projection: t('PA', 'PA'),
    aka: ['Blondeau', 'Waters', 'sinus', 'nez-menton-plaque', 'occipitomental', 'massif facial', 'sinus maxillaires'],
    description: t(
      'Projette les sinus maxillaires au-dessus des rochers : sinus maxillaires, orbites, os zygomatiques et os propres du nez. Bilan des sinusites et des traumatismes de la face.',
      'Projects the maxillary sinuses above the petrous ridges: maxillary sinuses, orbits, zygomatic bones and nasal bones. Used for sinusitis and facial trauma.'
    ),
    positioning: [
      t('Patient assis ou debout (jamais couché) face au détecteur.', 'Patient seated or standing (never supine) facing the detector.'),
      t('Blondeau : menton et pointe du nez au contact du détecteur ; la ligne orbito-méatale forme environ 45° avec le détecteur.', 'Blondeau: chin and tip of the nose touching the detector; the orbitomeatal line makes about 45° with the detector.'),
      t('Équivalent anglo-saxon (Waters) : menton sur le détecteur, nez à 1–2 cm, ligne orbito-méatale à 37°, ligne mento-méatale perpendiculaire.', 'English-language equivalent (Waters): chin on the detector, nose 1–2 cm away, orbitomeatal line at 37°, mentomeatal line perpendicular.'),
      t('Plan sagittal médian perpendiculaire et centré. Bouche ouverte possible pour dégager le sinus sphénoïdal.', 'Midsagittal plane perpendicular and centred. Mouth may be opened to show the sphenoid sinus.')
    ],
    centralRay: [
      t('Horizontal, perpendiculaire au détecteur.', 'Horizontal, perpendicular to the detector.'),
      t('Sortant à l’épine nasale antérieure (acanthion).', 'Exiting at the acanthion (anterior nasal spine).')
    ],
    collimation: t('Massif facial, des sinus frontaux au menton.', 'Facial bones, from the frontal sinuses to the chin.'),
    criteria: [
      t('Rochers projetés juste sous le plancher des sinus maxillaires.', 'Petrous ridges projected just below the floor of the maxillary sinuses.'),
      t('Pas de rotation : distance orbite – bord du crâne égale des deux côtés.', 'No rotation: equal orbit-to-skull-margin distance on both sides.'),
      t('Sinus maxillaires entièrement dégagés.', 'Maxillary sinuses completely clear.')
    ],
    pathologies: [
      t('Sinusite maxillaire (épaississement muqueux, niveau hydro-aérique)', 'Maxillary sinusitis (mucosal thickening, air-fluid level)'),
      t('Fracture du plancher de l’orbite (blow-out, signe de la goutte)', 'Orbital floor blow-out fracture (teardrop sign)'),
      t('Fracture du zygoma, de type Le Fort', 'Zygomatic and Le Fort fractures'),
      t('Fracture des os propres du nez', 'Nasal bone fracture'),
      t('Kyste ou tumeur sinusienne', 'Sinus cyst or tumour')
    ],
    exposure: { kv: [75, 85], mas: [15, 25], sid: [100, 115], grid: true, detector: '24 × 30 cm', orientation: 'portrait', breathing: t('Respiration suspendue', 'Suspended respiration') },
    tips: [t('Toujours en position assise ou debout avec rayon horizontal pour voir les niveaux liquides.', 'Always seated or standing with a horizontal beam to show fluid levels.')]
  },
  {
    id: 'skull-hirtz',
    part: 'skull',
    name: t('Incidence de Hirtz (axiale)', 'Submentovertex (Hirtz)'),
    projection: t('Axial', 'Axial'),
    aka: ['Hirtz', 'submentovertex', 'SMV', 'base du crâne', 'arcades zygomatiques', 'axiale'],
    description: t(
      'Vue axiale de la base du crâne : trous de la base, sinus sphénoïdaux et ethmoïdaux, arcades zygomatiques, mandibule.',
      'Axial view of the skull base: foramina, sphenoid and ethmoid sinuses, zygomatic arches, mandible.'
    ),
    positioning: [
      t('Patient assis (ou couché, tête en hyperextension sur un support), dos au détecteur.', 'Patient seated (or supine with the head hyperextended on a support), back to the detector.'),
      t('Tête en hyperextension maximale, vertex contre le détecteur.', 'Head in maximal hyperextension, vertex against the detector.'),
      t('Ligne infra-orbito-méatale parallèle au détecteur ; plan sagittal médian perpendiculaire.', 'Infraorbitomeatal line parallel to the detector; midsagittal plane perpendicular.')
    ],
    centralRay: [
      t('Perpendiculaire à la ligne infra-orbito-méatale.', 'Perpendicular to the infraorbitomeatal line.'),
      t('Centré à mi-distance des angles de la mandibule, environ 4 cm sous la symphyse mentonnière.', 'Centred midway between the mandibular angles, about 4 cm below the mandibular symphysis.')
    ],
    collimation: t('Base du crâne entière.', 'Whole skull base.'),
    criteria: [
      t('Symphyse mandibulaire superposée à l’os frontal.', 'Mandibular symphysis superimposed on the frontal bone.'),
      t('Condyles mandibulaires en avant des rochers ; foramens ovale et épineux visibles.', 'Mandibular condyles anterior to the petrous ridges; foramen ovale and spinosum visible.'),
      t('Pas d’inclinaison : distance mandibule – bord du crâne égale des deux côtés.', 'No tilt: equal mandible-to-skull-margin distance on both sides.')
    ],
    pathologies: [
      t('Fracture de l’arcade zygomatique (avec une exposition plus faible)', 'Zygomatic arch fracture (with a lower exposure)'),
      t('Lésions de la base du crâne', 'Skull base lesions'),
      t('Sinusite sphénoïdale ou ethmoïdale', 'Sphenoid or ethmoid sinusitis')
    ],
    exposure: { kv: [75, 85], mas: [20, 32], sid: [100, 115], grid: true, detector: '24 × 30 cm', orientation: 'portrait', breathing: t('Respiration suspendue', 'Suspended respiration') },
    tips: [t('Contre-indiqué si une lésion du rachis cervical n’a pas été éliminée.', 'Contraindicated until a cervical spine injury has been ruled out.')]
  }
];
