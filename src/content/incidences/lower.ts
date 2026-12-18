import type { Incidence } from '../types';
import { t } from '../t';

export const lower: Incidence[] = [
  // ───────────── Foot ─────────────
  {
    id: 'foot-dp',
    part: 'foot',
    name: t('Pied de face (dorso-plantaire)', 'Foot DP (AP)'),
    projection: t('DP', 'DP'),
    aka: ['pied face', 'avant-pied', 'métatarsiens', 'orteils', 'Lisfranc', 'hallux valgus', 'forefoot'],
    description: t(
      'Orteils, métatarsiens, articulations tarso-métatarsiennes (Lisfranc) et tarse antérieur.',
      'Toes, metatarsals, tarsometatarsal (Lisfranc) joints and anterior tarsus.'
    ),
    positioning: [
      t('Patient couché ou assis, genou fléchi, plante du pied à plat sur le détecteur.', 'Patient supine or seated, knee flexed, sole flat on the detector.'),
      t('Grand axe du pied aligné avec le détecteur, jambe dans l’axe sans rotation.', 'Long axis of the foot aligned with the detector, leg straight without rotation.')
    ],
    centralRay: [
      t('Incliné de 10° vers le talon (céphalique), perpendiculaire aux métatarsiens.', 'Angled 10° towards the heel (cephalic), perpendicular to the metatarsals.'),
      t('Centré sur la base du 3e métatarsien.', 'Centred on the base of the 3rd metatarsal.')
    ],
    collimation: t('Des orteils au tarse postérieur ; bords cutanés.', 'From the toes to the posterior tarsus; skin margins.'),
    criteria: [
      t('Interlignes tarso-métatarsiens ouverts.', 'Tarsometatarsal joint spaces open.'),
      t('Pas de rotation : espaces égaux entre les métatarsiens 2 à 5 ; bases des 2e à 5e légèrement superposées.', 'No rotation: equal spaces between metatarsals 2 to 5; bases of the 2nd to 5th slightly overlapping.'),
      t('Des orteils au naviculaire inclus.', 'From the toes to the navicular included.')
    ],
    pathologies: [
      t('Fractures des métatarsiens (base du 5e : arrachement ou fracture de Jones) et des orteils', 'Metatarsal fractures (5th base: avulsion or Jones fracture) and toe fractures'),
      t('Fracture de fatigue (col des 2e et 3e métatarsiens)', 'Stress fracture (2nd and 3rd metatarsal necks)'),
      t('Lésion de Lisfranc (perte d’alignement du bord interne du 2e métatarsien avec le cunéiforme intermédiaire)', 'Lisfranc injury (medial border of the 2nd metatarsal misaligned with the middle cuneiform)'),
      t('Hallux valgus (en charge), goutte (1re MTP), arthrose', 'Hallux valgus (weight-bearing), gout (1st MTP joint), osteoarthritis'),
      t('Maladie de Freiberg, corps étranger', 'Freiberg disease, foreign body')
    ],
    exposure: { kv: [55, 62], mas: [2.5, 4], sid: [100, 115], grid: false, detector: '24 × 30 cm', orientation: 'portrait' },
    tips: [t('Hallux valgus et troubles statiques : cliché en charge (debout).', 'Hallux valgus and alignment disorders: weight-bearing (standing) view.')]
  },
  {
    id: 'foot-oblique',
    part: 'foot',
    name: t('Pied de 3/4 (oblique interne)', 'Foot oblique (medial)'),
    projection: t('3/4', 'Oblique'),
    aka: ['pied oblique', 'pied trois quarts', 'déroulé du pied'],
    description: t(
      'Dégage les 3e à 5e métatarsiens, le cuboïde et la base du 5e métatarsien.',
      'Shows the 3rd to 5th metatarsals, the cuboid and the base of the 5th metatarsal free of overlap.'
    ),
    positioning: [
      t('À partir de la face, rotation interne de la jambe et du pied de 30 à 45° (plante à 30–45° du détecteur).', 'From the DP position, rotate the leg and foot medially 30 to 45° (sole at 30–45° to the detector).'),
      t('Caler le pied sur une cale en mousse.', 'Support the foot on a foam wedge.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré sur la base du 3e métatarsien.', 'Centred on the base of the 3rd metatarsal.')
    ],
    collimation: t('Pied entier, des orteils au calcanéum.', 'Whole foot, from the toes to the calcaneus.'),
    criteria: [
      t('3e, 4e et 5e métatarsiens dégagés.', '3rd, 4th and 5th metatarsals free of overlap.'),
      t('Interlignes autour du cuboïde ouverts ; base du 5e métatarsien de profil.', 'Joint spaces around the cuboid open; base of the 5th metatarsal in profile.')
    ],
    pathologies: [
      t('Fracture de la base du 5e métatarsien', 'Fracture of the base of the 5th metatarsal'),
      t('Fracture du cuboïde', 'Cuboid fracture'),
      t('Lésion de Lisfranc (alignement du 4e métatarsien avec le cuboïde)', 'Lisfranc injury (4th metatarsal alignment with the cuboid)'),
      t('Synostose calcanéo-naviculaire', 'Calcaneonavicular coalition')
    ],
    exposure: { kv: [55, 62], mas: [2.5, 4], sid: [100, 115], grid: false, detector: '24 × 30 cm', orientation: 'portrait' }
  },
  {
    id: 'foot-lat',
    part: 'foot',
    name: t('Pied de profil', 'Foot lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['pied profil', 'arrière-pied', 'Böhler', 'pied plat', 'pied creux'],
    description: t(
      'Pied entier de profil avec la cheville : calcanéum (angle de Böhler), talus, arche plantaire, parties molles (tendon d’Achille).',
      'Whole foot in lateral with the ankle: calcaneus (Böhler angle), talus, longitudinal arch, soft tissues (Achilles tendon).'
    ),
    positioning: [
      t('Patient couché sur le côté examiné, genou fléchi ; bord externe du pied contre le détecteur.', 'Patient lying on the affected side, knee flexed; lateral border of the foot on the detector.'),
      t('Plante du pied perpendiculaire au détecteur ; cheville à 90°.', 'Sole perpendicular to the detector; ankle at 90°.'),
      t('Jambe parallèle au détecteur (caler le genou).', 'Leg parallel to the detector (support the knee).')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré sur le cunéiforme médial (à hauteur de la base du 3e métatarsien).', 'Centred on the medial cuneiform (level of the base of the 3rd metatarsal).')
    ],
    collimation: t('Pied entier et 2 à 3 cm de jambe distale.', 'Whole foot and 2 to 3 cm of the distal leg.'),
    criteria: [
      t('Fibula projetée sur la moitié postérieure du tibia.', 'Fibula projected over the posterior half of the tibia.'),
      t('Métatarsiens presque superposés ; interligne tibio-talien ouvert.', 'Metatarsals nearly superimposed; tibiotalar joint open.')
    ],
    pathologies: [
      t('Fracture du calcanéum (angle de Böhler < 20°)', 'Calcaneal fracture (Böhler angle < 20°)'),
      t('Fracture du talus', 'Talar fracture'),
      t('Pied plat ou pied creux (cliché en charge)', 'Flat foot or cavus foot (weight-bearing view)'),
      t('Épine calcanéenne, enthésopathie achilléenne', 'Calcaneal spur, Achilles enthesopathy'),
      t('Corps étranger, synostose (signe du C)', 'Foreign body, tarsal coalition (C-sign)')
    ],
    exposure: { kv: [55, 62], mas: [3, 4], sid: [100, 115], grid: false, detector: '24 × 30 cm', orientation: 'landscape' }
  },
  {
    id: 'calcaneus-axial',
    part: 'foot',
    name: t('Calcanéum rétro-tibial (axial)', 'Calcaneus axial (plantodorsal)'),
    projection: t('Axial', 'Axial'),
    aka: ['calcanéum', 'calcaneus', 'rétro-tibial', 'Harris', 'talon', 'heel'],
    description: t(
      'Vue axiale du calcanéum, de la tubérosité à l’articulation sous-talienne : largeur, varus ou valgus, sustentaculum tali.',
      'Axial view of the calcaneus from the tuberosity to the subtalar joint: width, varus or valgus, sustentaculum tali.'
    ),
    positioning: [
      t('Patient couché ou assis, jambe tendue, mollet sur le détecteur.', 'Patient supine or seated, leg extended, calf on the detector.'),
      t('Cheville en flexion dorsale maximale (plante aussi perpendiculaire que possible) ; le patient tire sur une bande passée sous l’avant-pied.', 'Ankle in maximal dorsiflexion (sole as perpendicular as possible); the patient pulls on a strap around the forefoot.'),
      t('Jambe sans rotation.', 'Leg without rotation.')
    ],
    centralRay: [
      t('Incliné de 40° vers la tête (céphalique) par rapport au grand axe du pied.', 'Angled 40° cephalically to the long axis of the foot.'),
      t('Entrant par la plante à hauteur de la base du 3e métatarsien, pour sortir juste sous les malléoles.', 'Entering the sole at the level of the base of the 3rd metatarsal, to exit just distal to the malleoli.')
    ],
    collimation: t('Serrée sur le calcanéum.', 'Tight to the calcaneus.'),
    criteria: [
      t('Calcanéum entier, de la tubérosité à l’articulation sous-talienne.', 'Whole calcaneus, from the tuberosity to the subtalar joint.'),
      t('Sustentaculum tali de profil en dedans ; pas de rotation.', 'Sustentaculum tali in profile medially; no rotation.')
    ],
    pathologies: [
      t('Fracture du calcanéum (élargissement, déplacement en varus/valgus)', 'Calcaneal fracture (widening, varus/valgus displacement)'),
      t('Fracture du sustentaculum tali', 'Sustentaculum tali fracture'),
      t('Synostose talo-calcanéenne', 'Talocalcaneal coalition')
    ],
    exposure: { kv: [65, 75], mas: [4, 8], sid: [100, 115], grid: false, detector: '18 × 24 cm' }
  },
  // ───────────── Ankle ─────────────
  {
    id: 'ankle-ap',
    part: 'ankle',
    name: t('Cheville de face (mortaise, RI 15–20°)', 'Ankle AP mortise (15–20° internal rotation)'),
    projection: t('AP', 'AP'),
    aka: ['cheville face', 'mortaise', 'mortise', 'malléoles', 'Weber'],
    description: t(
      'Pince bimalléolaire (mortaise) dégagée : interligne tibio-talien, malléoles et syndesmose tibio-fibulaire.',
      'Open view of the ankle mortise: tibiotalar joint, malleoli and tibiofibular syndesmosis.'
    ),
    positioning: [
      t('Patient couché, jambe tendue, talon sur le détecteur.', 'Patient supine, leg extended, heel on the detector.'),
      t('Cheville à 90° (plante perpendiculaire au détecteur).', 'Ankle at 90° (sole perpendicular to the detector).'),
      t('Rotation interne de toute la jambe de 15 à 20° : la ligne bimalléolaire devient parallèle au détecteur.', 'Rotate the whole leg internally 15 to 20°: the intermalleolar line becomes parallel to the detector.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré à mi-distance entre les deux malléoles.', 'Centred midway between the malleoli.')
    ],
    collimation: t('Tiers distal de la jambe jusqu’au tarse ; bords cutanés.', 'Distal third of the leg down to the tarsus; skin margins.'),
    criteria: [
      t('Interligne de la mortaise ouvert sur tout son pourtour (espaces médial, supérieur et latéral égaux).', 'Mortise joint space open all around (equal medial, superior and lateral clear spaces).'),
      t('Talus sans superposition avec la fibula.', 'Talus not overlapping the fibula.'),
      t('Tiers distal du tibia et de la fibula inclus.', 'Distal third of the tibia and fibula included.')
    ],
    pathologies: [
      t('Fractures malléolaires (classification de Weber A, B, C), bi- et tri-malléolaires', 'Malleolar fractures (Weber A, B, C), bi- and trimalleolar'),
      t('Diastasis tibio-fibulaire (espace clair > 6 mm)', 'Syndesmotic injury (tibiofibular clear space > 6 mm)'),
      t('Lésion ostéochondrale du dôme du talus', 'Osteochondral lesion of the talar dome'),
      t('Bâillement de la mortaise, arthrose', 'Talar tilt, osteoarthritis')
    ],
    exposure: { kv: [58, 66], mas: [3, 5], sid: [100, 115], grid: false, detector: '24 × 30 cm', orientation: 'portrait' },
    tips: [t('Les règles d’Ottawa aident à justifier la radiographie après une entorse.', 'The Ottawa ankle rules help justify radiography after a sprain.')]
  },
  {
    id: 'ankle-lat',
    part: 'ankle',
    name: t('Cheville de profil', 'Ankle lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['cheville profil', 'malléole postérieure'],
    description: t(
      'Tibia distal, malléole postérieure, talus, calcanéum et base du 5e métatarsien de profil.',
      'Distal tibia, posterior malleolus, talus, calcaneus and base of the 5th metatarsal in lateral.'
    ),
    positioning: [
      t('Patient couché sur le côté examiné, genou fléchi, jambe parallèle au détecteur.', 'Patient lying on the affected side, knee flexed, leg parallel to the detector.'),
      t('Malléole latérale contre le détecteur ; cheville à 90°.', 'Lateral malleolus on the detector; ankle at 90°.'),
      t('Plante perpendiculaire au détecteur, malléoles superposées verticalement (la latérale environ 1 cm en arrière).', 'Sole perpendicular to the detector, malleoli vertically superimposed (lateral one about 1 cm posterior).')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré sur la malléole médiale.', 'Centred on the medial malleolus.')
    ],
    collimation: t('8 à 10 cm de jambe distale, talon et base du 5e métatarsien inclus.', '8 to 10 cm of distal leg, heel and base of the 5th metatarsal included.'),
    criteria: [
      t('Fibula projetée sur la moitié postérieure du tibia.', 'Fibula projected over the posterior half of the tibia.'),
      t('Dômes du talus superposés, interligne tibio-talien ouvert.', 'Talar domes superimposed, tibiotalar joint open.'),
      t('Base du 5e métatarsien incluse.', 'Base of the 5th metatarsal included.')
    ],
    pathologies: [
      t('Fracture de la malléole postérieure (tri-malléolaire)', 'Posterior malleolus fracture (trimalleolar)'),
      t('Fracture du talus, du calcanéum', 'Talar or calcaneal fracture'),
      t('Épanchement articulaire antérieur', 'Anterior joint effusion'),
      t('Rupture du tendon d’Achille (effacement de la graisse de Kager)', 'Achilles tendon rupture (loss of Kager fat pad)'),
      t('Fracture de la base du 5e métatarsien', 'Fracture of the base of the 5th metatarsal')
    ],
    exposure: { kv: [58, 66], mas: [3, 5], sid: [100, 115], grid: false, detector: '24 × 30 cm', orientation: 'landscape' }
  },
  // ───────────── Knee ─────────────
  {
    id: 'knee-ap',
    part: 'knee',
    name: t('Genou de face', 'Knee AP'),
    projection: t('AP', 'AP'),
    aka: ['genou face', 'plateau tibial', 'fémoro-tibial'],
    description: t(
      'Interlignes fémoro-tibiaux médial et latéral, condyles fémoraux, plateaux tibiaux, rotule projetée sur le fémur.',
      'Medial and lateral femorotibial joint spaces, femoral condyles, tibial plateaus, patella projected over the femur.'
    ),
    positioning: [
      t('Patient couché, jambe tendue.', 'Patient supine, leg extended.'),
      t('Légère rotation interne de 3 à 5° : ligne des épicondyles parallèle au détecteur, rotule centrée entre les condyles.', 'Slight internal rotation of 3 to 5°: epicondylar line parallel to the detector, patella centred between the condyles.')
    ],
    centralRay: [
      t('Centré 1 à 1,5 cm sous la pointe de la rotule.', 'Centred 1 to 1.5 cm below the apex of the patella.'),
      t('Inclinaison selon la distance épine iliaque antéro-supérieure – table : < 19 cm, 3 à 5° caudal ; 19 à 24 cm, 0° ; > 24 cm, 3 à 5° céphalique.', 'Angle according to the ASIS-to-table distance: < 19 cm, 3 to 5° caudal; 19 to 24 cm, 0°; > 24 cm, 3 to 5° cephalic.')
    ],
    collimation: t('Tiers distal du fémur et tiers proximal du tibia ; bords cutanés.', 'Distal femur and proximal tibia; skin margins.'),
    criteria: [
      t('Interligne fémoro-tibial ouvert.', 'Femorotibial joint space open.'),
      t('Pas de rotation : condyles symétriques, épines tibiales centrées dans l’échancrure.', 'No rotation: symmetrical condyles, tibial spines centred in the intercondylar notch.'),
      t('Tête de la fibula légèrement superposée au tibia.', 'Fibular head slightly superimposed by the tibia.')
    ],
    pathologies: [
      t('Fracture du plateau tibial, de l’extrémité inférieure du fémur', 'Tibial plateau or distal femur fracture'),
      t('Fracture de Segond (arrachement tibial latéral : rupture du ligament croisé antérieur)', 'Segond fracture (lateral tibial avulsion: ACL tear)'),
      t('Arthrose fémoro-tibiale (préférer le cliché en charge)', 'Femorotibial osteoarthritis (prefer weight-bearing views)'),
      t('Chondrocalcinose, ostéochondrite disséquante', 'Chondrocalcinosis, osteochondritis dissecans'),
      t('Tumeur osseuse (métaphyses du genou chez l’adolescent)', 'Bone tumour (knee metaphyses in adolescents)')
    ],
    exposure: {
      kv: [65, 75],
      mas: [4, 8],
      sid: [100, 115],
      grid: true,
      detector: '24 × 30 cm',
      orientation: 'portrait',
      note: t('Sans grille si l’épaisseur du genou est inférieure à 10 cm.', 'No grid if the knee is less than 10 cm thick.')
    },
    tips: [t('Pour l’arthrose : face en charge et/ou incidence en Schuss.', 'For osteoarthritis: weight-bearing AP and/or Schuss view.')]
  },
  {
    id: 'knee-lat',
    part: 'knee',
    name: t('Genou de profil', 'Knee lateral'),
    projection: t('Profil', 'Lateral'),
    aka: ['genou profil', 'rotule profil', 'lipohémarthrose'],
    description: t(
      'Rotule de profil, articulation fémoro-patellaire, condyles fémoraux superposés, cul-de-sac sous-quadricipital (épanchement).',
      'Patella in profile, patellofemoral joint, superimposed femoral condyles, suprapatellar recess (effusion).'
    ),
    positioning: [
      t('Patient couché sur le côté examiné, genou fléchi de 20 à 30° (une flexion plus forte peut déplacer une fracture de rotule).', 'Patient lying on the affected side, knee flexed 20 to 30° (more flexion may displace a patellar fracture).'),
      t('Condyles fémoraux superposés, perpendiculaires au détecteur ; jambe opposée passée en arrière.', 'Femoral condyles superimposed, perpendicular to the detector; opposite leg moved behind.'),
      t('Caler la cheville pour que le tibia soit parallèle au détecteur.', 'Support the ankle so the tibia is parallel to the detector.')
    ],
    centralRay: [
      t('Incliné de 5 à 7° vers la tête (céphalique).', 'Angled 5 to 7° cephalically.'),
      t('Centré 2,5 cm sous l’épicondyle médial.', 'Centred 2.5 cm distal to the medial epicondyle.')
    ],
    collimation: t('Tiers distal du fémur, tiers proximal du tibia, rotule et parties molles antérieures.', 'Distal femur, proximal tibia, patella and anterior soft tissues.'),
    criteria: [
      t('Bords postérieurs des condyles fémoraux superposés.', 'Posterior borders of the femoral condyles superimposed.'),
      t('Rotule de profil, interligne fémoro-patellaire ouvert.', 'Patella in profile, patellofemoral joint open.'),
      t('Tête de la fibula en partie superposée au tibia.', 'Fibular head partly superimposed on the tibia.')
    ],
    pathologies: [
      t('Fracture de la rotule', 'Patellar fracture'),
      t('Lipohémarthrose (niveau graisse-sang en rayon horizontal = fracture intra-articulaire)', 'Lipohaemarthrosis (fat-fluid level on a horizontal beam = intra-articular fracture)'),
      t('Épanchement articulaire', 'Joint effusion'),
      t('Rupture du tendon quadricipital ou rotulien (rotule haute ou basse)', 'Quadriceps or patellar tendon rupture (high or low patella)'),
      t('Maladie d’Osgood-Schlatter, enfoncement du plateau tibial', 'Osgood-Schlatter disease, tibial plateau depression')
    ],
    exposure: { kv: [65, 72], mas: [3, 6], sid: [100, 115], grid: true, detector: '24 × 30 cm', note: t('Sans grille si l’épaisseur du genou est inférieure à 10 cm.', 'No grid if the knee is less than 10 cm thick.') },
    tips: [t('En traumatologie : profil en rayon horizontal, patient sur le dos, sans plier le genou (montre la lipohémarthrose).', 'In trauma: cross-table lateral with a horizontal beam, patient supine, knee not bent (shows lipohaemarthrosis).')]
  },
  {
    id: 'knee-skyline',
    part: 'knee',
    name: t('Défilé fémoro-patellaire (Merchant)', 'Patellofemoral axial (Merchant skyline)'),
    projection: t('Axial', 'Axial'),
    aka: ['DFP', 'défilé', 'skyline', 'Merchant', 'rotule axiale', 'sunrise', 'fémoro-patellaire', 'DFP 30°'],
    description: t(
      'Vue tangentielle des articulations fémoro-patellaires, réalisée des deux côtés pour comparaison : position de la rotule dans la trochlée. Les demandes françaises précisent souvent la flexion (DFP à 30°, 60° ou 90°) : le faisceau doit alors rester tangent à l’interligne fémoro-patellaire pour la flexion demandée. Les faibles flexions (30°) montrent le mieux l’instabilité rotulienne.',
      'Tangential view of both patellofemoral joints for comparison: position of the patella in the trochlea. Requests may specify the knee flexion (30°, 60° or 90°): the beam must then stay tangential to the patellofemoral joint for that flexion. Low flexion (30°) best shows patellar instability.'
    ),
    positioning: [
      t('Patient couché sur le dos, genoux en bout de table fléchis à environ 45°, jambes reposant sur un support, jambes parallèles, pieds joints.', 'Patient supine, knees at the end of the table flexed about 45°, legs resting on a support, parallel, feet together.'),
      t('Rotules au zénith, quadriceps relâchés (une contraction modifie la position des rotules).', 'Patellae facing upwards, quadriceps relaxed (contraction changes patellar position).'),
      t('Détecteur perpendiculaire au faisceau, en aval des genoux côté pieds (environ 30 cm), appuyé sur les jambes ou sur un support.', 'Detector perpendicular to the beam, beyond the knees on the foot side (about 30 cm), resting on the shins or a holder.')
    ],
    centralRay: [
      t('Dirigé vers les pieds, incliné de 30° par rapport à l’horizontale, tangent aux interlignes fémoro-patellaires.', 'Directed towards the feet, angled 30° from the horizontal, tangential to the patellofemoral joints.'),
      t('Centré entre les deux genoux, au niveau des rotules.', 'Centred between the knees, at the level of the patellae.')
    ],
    collimation: t('Les deux rotules et trochlées.', 'Both patellae and trochleae.'),
    criteria: [
      t('Rotules de profil, interlignes fémoro-patellaires ouverts.', 'Patellae in profile, patellofemoral joint spaces open.'),
      t('Les deux berges de la trochlée visibles ; genoux symétriques.', 'Both trochlear facets visible; symmetrical knees.'),
      t('Pas de superposition de la tubérosité tibiale sur l’interligne.', 'No tibial tuberosity overlapping the joint.')
    ],
    pathologies: [
      t('Subluxation et bascule latérale de la rotule (instabilité, après luxation)', 'Lateral patellar subluxation and tilt (instability, after dislocation)'),
      t('Dysplasie de la trochlée (trochlée plate, angle trochléen > 145°)', 'Trochlear dysplasia (shallow trochlea, sulcus angle > 145°)'),
      t('Arthrose fémoro-patellaire (pincement de la facette latérale)', 'Patellofemoral osteoarthritis (lateral facet narrowing)'),
      t('Fracture ostéochondrale après luxation, fracture verticale de la rotule', 'Osteochondral fracture after dislocation, vertical patellar fracture')
    ],
    exposure: { kv: [60, 70], mas: [3, 6], sid: [100, 115], grid: false, detector: '24 × 30 cm', orientation: 'landscape' },
    tips: [
      t('Si une flexion précise est demandée (30°, 60°, 90°), régler le genou à cet angle puis orienter le faisceau tangentiellement à l’interligne : palper les bords de la rotule.', 'If a specific flexion is requested (30°, 60°, 90°), set the knee to that angle, then aim the beam tangentially to the joint: palpate the patellar borders.'),
      t('Ne pas fléchir un genou suspect de fracture de rotule.', 'Do not flex a knee with a suspected patellar fracture.')
    ]
  },
  {
    id: 'knee-schuss',
    part: 'knee',
    name: t('Genoux en Schuss (PA en charge, flexion 30°)', 'Schuss view (PA weight-bearing, 30° flexion)'),
    projection: t('PA', 'PA'),
    aka: ['Schuss', 'Rosenberg', 'genou en charge', 'weight-bearing knee', 'pangonogramme'],
    description: t(
      'Face postéro-antérieure des deux genoux, debout et fléchis à 30° : montre la partie postérieure de l’interligne fémoro-tibial, où l’usure du cartilage commence. Plus sensible que la face en extension pour l’arthrose (pincement).',
      'Postero-anterior view of both knees, standing and flexed at 30°: shows the posterior part of the femorotibial joint where cartilage wear begins. More sensitive than the extended AP for osteoarthritis (joint space narrowing).'
    ),
    positioning: [
      t('Patient debout face au détecteur mural, poids réparti sur les deux jambes.', 'Patient standing facing the wall detector, weight on both legs.'),
      t('Genoux fléchis à 30°, rotules en contact avec le détecteur, pieds parallèles orientés droit devant.', 'Knees flexed at 30°, patellae touching the detector, feet parallel and pointing straight ahead.'),
      t('Le patient peut se tenir au statif.', 'The patient may hold on to the stand.')
    ],
    centralRay: [
      t('Incliné d’environ 10° vers les pieds (caudal) pour être tangent aux plateaux tibiaux.', 'Angled about 10° caudally to be tangential to the tibial plateaus.'),
      t('Centré entre les deux genoux, au niveau des interlignes (pointe des rotules).', 'Centred between the knees, at the level of the joint lines (apex of the patellae).')
    ],
    collimation: t('Les deux genoux, du tiers distal des fémurs au tiers proximal des tibias.', 'Both knees, from the distal femurs to the proximal tibias.'),
    criteria: [
      t('Plateaux tibiaux vus tangentiellement (bords antérieur et postérieur superposés).', 'Tibial plateaus seen tangentially (anterior and posterior rims superimposed).'),
      t('Échancrure intercondylienne visible ; rotules centrées.', 'Intercondylar notch visible; patellae centred.'),
      t('Les deux genoux dans le champ, symétriques.', 'Both knees in the field, symmetrical.')
    ],
    pathologies: [
      t('Arthrose fémoro-tibiale (pincement médial ou latéral)', 'Femorotibial osteoarthritis (medial or lateral narrowing)'),
      t('Bilan pré-opératoire (prothèse, ostéotomie)', 'Pre-operative planning (knee replacement, osteotomy)'),
      t('Chondrocalcinose, ostéochondrite disséquante (échancrure)', 'Chondrocalcinosis, osteochondritis dissecans (notch)')
    ],
    exposure: { kv: [70, 80], mas: [6, 12], sid: [100, 115], grid: true, detector: '35 × 43 cm', orientation: 'landscape' }
  },
  // ───────────── Pelvis & hip ─────────────
  {
    id: 'pelvis-ap',
    part: 'hip',
    name: t('Bassin de face', 'Pelvis AP'),
    projection: t('AP', 'AP'),
    aka: ['bassin face', 'pelvis', 'hanches', 'cotyle', 'sacro-iliaques'],
    description: t(
      'Ceinture pelvienne entière avec les deux hanches : ailes iliaques, sacrum, articulations sacro-iliaques, cotyles, cols fémoraux et extrémités supérieures des fémurs. Permet la comparaison droite/gauche.',
      'Whole pelvic girdle with both hips: iliac wings, sacrum, sacroiliac joints, acetabula, femoral necks and proximal femurs. Allows right/left comparison.'
    ),
    positioning: [
      t('Patient couché sur le dos, plan sagittal médian centré, sans rotation (épines iliaques antéro-supérieures à égale distance de la table).', 'Patient supine, midsagittal plane centred, no rotation (anterior superior iliac spines equidistant from the table).'),
      t('Jambes tendues, pieds en rotation interne de 15 à 20° (gros orteils joints, talons écartés), sauf suspicion de fracture.', 'Legs extended, feet internally rotated 15 to 20° (big toes together, heels apart), unless a fracture is suspected.'),
      t('Bras croisés sur la poitrine.', 'Arms crossed over the chest.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré sur la ligne médiane, à mi-distance entre la ligne des épines iliaques antéro-supérieures et la symphyse pubienne (environ 5 cm sous les épines).', 'Centred on the midline, midway between the level of the anterior superior iliac spines and the pubic symphysis (about 5 cm below the spines).')
    ],
    collimation: t('Des crêtes iliaques aux petits trochanters ; bords cutanés.', 'From the iliac crests to the lesser trochanters; skin margins.'),
    criteria: [
      t('Bassin entier, crêtes iliaques et extrémités supérieures des fémurs incluses.', 'Whole pelvis, iliac crests and proximal femurs included.'),
      t('Pas de rotation : ailes iliaques et trous obturés symétriques, coccyx aligné sur la symphyse.', 'No rotation: symmetrical iliac wings and obturator foramina, coccyx aligned with the symphysis.'),
      t('Grands trochanters de profil, cols fémoraux déroulés (petits trochanters peu visibles).', 'Greater trochanters in profile, femoral necks in full length (lesser trochanters barely visible).')
    ],
    pathologies: [
      t('Fractures du bassin (anneau pelvien, cotyle)', 'Pelvic fractures (pelvic ring, acetabulum)'),
      t('Fracture du col du fémur', 'Femoral neck fracture'),
      t('Coxarthrose (comparaison bilatérale)', 'Hip osteoarthritis (bilateral comparison)'),
      t('Sacro-iliite (spondyloarthrite)', 'Sacroiliitis (spondyloarthritis)'),
      t('Ostéonécrose de la tête fémorale', 'Avascular necrosis of the femoral head'),
      t('Métastases osseuses, maladie de Paget, dysplasie de hanche', 'Bone metastases, Paget disease, hip dysplasia')
    ],
    exposure: {
      kv: [75, 85],
      mas: [15, 30],
      sid: [100, 115],
      grid: true,
      detector: '35 × 43 cm',
      orientation: 'landscape',
      aec: t('Deux cellules latérales ou cellule centrale', 'Two lateral chambers or central chamber'),
      breathing: t('Respiration suspendue', 'Suspended respiration')
    },
    tips: [
      t('Ne jamais tourner un membre suspect de fracture du col (raccourci, en rotation externe).', 'Never rotate a limb with a suspected hip fracture (shortened, externally rotated).'),
      t('Cache gonadique : n’est plus recommandé en routine (il peut masquer l’anatomie et perturber l’exposition automatique) ; suivre le protocole local.', 'Gonad shielding: no longer routinely recommended (it can hide anatomy and disturb automatic exposure); follow local protocol.')
    ]
  },
  {
    id: 'hip-ap',
    part: 'hip',
    name: t('Hanche de face', 'Hip AP'),
    projection: t('AP', 'AP'),
    aka: ['hanche face', 'col fémoral', 'coxo-fémorale'],
    description: t(
      'Articulation coxo-fémorale, tête et col du fémur, grand trochanter et tiers proximal de la diaphyse fémorale.',
      'Hip joint, femoral head and neck, greater trochanter and proximal third of the femoral shaft.'
    ),
    positioning: [
      t('Patient couché sur le dos, bassin sans rotation.', 'Patient supine, pelvis without rotation.'),
      t('Membre inférieur tendu en rotation interne de 15 à 20° (col fémoral parallèle au détecteur), sauf suspicion de fracture.', 'Leg extended and internally rotated 15 to 20° (femoral neck parallel to the detector), unless a fracture is suspected.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré sur le col fémoral : 2,5 à 5 cm sous le milieu de la ligne reliant l’épine iliaque antéro-supérieure à la symphyse pubienne, perpendiculairement à celle-ci.', 'Centred on the femoral neck: 2.5 to 5 cm distal to the midpoint of a line joining the ASIS to the pubic symphysis, perpendicular to that line.')
    ],
    collimation: t('Cotyle, tête et col fémoral, tiers proximal du fémur (et prothèse entière si présente).', 'Acetabulum, femoral head and neck, proximal femur (and the whole prosthesis if present).'),
    criteria: [
      t('Grand trochanter de profil, petit trochanter peu ou pas visible (bonne rotation interne).', 'Greater trochanter in profile, lesser trochanter barely or not visible (correct internal rotation).'),
      t('Col fémoral déroulé, non raccourci.', 'Femoral neck in full length, not foreshortened.'),
      t('Cotyle et tiers proximal du fémur inclus.', 'Acetabulum and proximal femur included.')
    ],
    pathologies: [
      t('Fracture du col du fémur, fracture trochantérienne', 'Femoral neck or trochanteric fracture'),
      t('Coxarthrose (pincement, ostéophytes)', 'Hip osteoarthritis (narrowing, osteophytes)'),
      t('Ostéonécrose de la tête fémorale', 'Avascular necrosis of the femoral head'),
      t('Surveillance de prothèse (descellement, luxation)', 'Prosthesis follow-up (loosening, dislocation)'),
      t('Épiphysiolyse (adolescent, avec le profil), ossifications hétérotopiques', 'Slipped capital femoral epiphysis (adolescent, with the lateral), heterotopic ossification')
    ],
    exposure: { kv: [75, 85], mas: [12, 25], sid: [100, 115], grid: true, detector: '24 × 30 cm', orientation: 'portrait', aec: t('Cellule centrale', 'Central chamber') }
  },
  {
    id: 'hip-lauenstein',
    part: 'hip',
    name: t('Hanche de profil (Lauenstein)', 'Hip frog-leg lateral (Lauenstein)'),
    projection: t('Profil', 'Lateral'),
    aka: ['Lauenstein', 'frog leg', 'grenouille', 'profil hanche', 'épiphysiolyse'],
    description: t(
      'Profil de la hanche en abduction et rotation externe (« grenouille ») : jonction tête-col, col fémoral de profil. À ne pas faire en cas de suspicion de fracture.',
      'Hip lateral in abduction and external rotation (“frog-leg”): head-neck junction, femoral neck in lateral. Not to be done if a fracture is suspected.'
    ),
    positioning: [
      t('Patient couché sur le dos, bassin sans rotation.', 'Patient supine, pelvis without rotation.'),
      t('Hanche et genou fléchis, plante du pied contre la face interne de la jambe opposée.', 'Hip and knee flexed, sole of the foot against the inside of the opposite leg.'),
      t('Cuisse en abduction d’environ 45° par rapport à la verticale.', 'Thigh abducted about 45° from the vertical.')
    ],
    centralRay: [
      t('Vertical, perpendiculaire au détecteur.', 'Vertical, perpendicular to the detector.'),
      t('Centré sur le col fémoral (comme pour la face).', 'Centred on the femoral neck (as for the AP).')
    ],
    collimation: t('Tête, col et tiers proximal du fémur.', 'Femoral head, neck and proximal femur.'),
    criteria: [
      t('Col fémoral de profil, petit trochanter visible en dedans.', 'Femoral neck in lateral, lesser trochanter visible medially.'),
      t('Tête fémorale centrée dans le cotyle.', 'Femoral head centred in the acetabulum.')
    ],
    pathologies: [
      t('Épiphysiolyse fémorale supérieure (glissement débutant mieux vu de profil)', 'Slipped capital femoral epiphysis (early slip better seen in lateral)'),
      t('Ostéochondrite (maladie de Legg-Calvé-Perthes)', 'Legg-Calvé-Perthes disease'),
      t('Ostéonécrose (signe de la coquille d’œuf)', 'Avascular necrosis (crescent sign)'),
      t('Déformation de la jonction tête-col (conflit fémoro-acétabulaire)', 'Head-neck junction deformity (femoroacetabular impingement)')
    ],
    exposure: { kv: [75, 85], mas: [12, 25], sid: [100, 115], grid: true, detector: '24 × 30 cm', aec: t('Cellule centrale', 'Central chamber') },
    tips: [t('Traumatisme : utiliser plutôt le profil chirurgical d’Arcelin (rayon horizontal, membre non mobilisé).', 'Trauma: use the cross-table (Arcelin / Danelius-Miller) lateral instead, without moving the limb.')]
  },
  {
    id: 'hip-lequesne',
    part: 'hip',
    name: t('Faux profil de Lequesne', 'Lequesne false profile'),
    projection: t('Oblique', 'Oblique'),
    aka: ['Lequesne', 'faux profil', 'false profile', 'VCA', 'couverture antérieure', 'dysplasie'],
    description: t(
      'Oblique de hanche en charge montrant la couverture antérieure de la tête fémorale par le cotyle (angle VCA de Lequesne) et les parties antérieure et postérieure de l’interligne.',
      'Weight-bearing oblique view of the hip showing anterior coverage of the femoral head by the acetabulum (Lequesne VCA angle) and the anterior and posterior joint space.'
    ),
    positioning: [
      t('Patient debout, hanche examinée contre le détecteur mural.', 'Patient standing, affected hip against the wall detector.'),
      t('Bassin tourné de 65° par rapport au plan du détecteur (la hanche opposée s’écarte du détecteur).', 'Pelvis rotated 65° relative to the detector plane (the opposite hip moves away from it).'),
      t('Pied du côté examiné parallèle au détecteur ; poids sur ce membre.', 'Foot on the examined side parallel to the detector; weight on that leg.')
    ],
    centralRay: [
      t('Horizontal, perpendiculaire au détecteur.', 'Horizontal, perpendicular to the detector.'),
      t('Centré sur la tête fémorale du côté examiné (côté détecteur).', 'Centred on the femoral head of the examined side (the side against the detector).')
    ],
    collimation: t('Hanche examinée et tête fémorale opposée.', 'Examined hip and the opposite femoral head.'),
    criteria: [
      t('Les deux têtes fémorales sont nettement séparées, sans superposition.', 'The two femoral heads are clearly separated, without overlap.'),
      t('Rebord antérieur du cotyle et interligne postéro-inférieur visibles.', 'Anterior acetabular rim and postero-inferior joint space visible.')
    ],
    pathologies: [
      t('Dysplasie de hanche (défaut de couverture antérieure : VCA < 20°, normal ≥ 25°)', 'Hip dysplasia (anterior undercoverage: VCA < 20°, normal ≥ 25°)'),
      t('Coxarthrose débutante (pincement antérieur ou postéro-inférieur)', 'Early hip osteoarthritis (anterior or postero-inferior narrowing)'),
      t('Conflit fémoro-acétabulaire', 'Femoroacetabular impingement')
    ],
    exposure: { kv: [80, 90], mas: [20, 40], sid: [100, 115], grid: true, detector: '24 × 30 cm', orientation: 'portrait', aec: t('Cellule centrale', 'Central chamber') }
  }
];
