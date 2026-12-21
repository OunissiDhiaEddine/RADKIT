import { t } from '../content/t';
import type { L } from '../content/types';
import type { KidneyBand } from './calc';

/**
 * Safety of iodinated contrast given into a vein, summarised from the ESUR Contrast Media Safety
 * Committee Guidelines 2026 (a new edition comes out each November: check it once a year).
 */

/** Waiting time before a second injection. `min` is the shortest acceptable delay. */
export const waiting: { id: KidneyBand | 'dialysis'; gfr: L; iodine: L; gadolinium: L; blood: L }[] = [
  {
    id: 'normal',
    gfr: t('DFG > 60', 'eGFR > 60'),
    iodine: t('12 h (4 h au minimum)', '12 h (4 h at least)'),
    gadolinium: t('6 h (2 h au minimum)', '6 h (2 h at least)'),
    blood: t('12 h (4 h au minimum)', '12 h (4 h at least)')
  },
  {
    id: 'moderate',
    gfr: t('DFG 30 à 60', 'eGFR 30 to 60'),
    iodine: t('48 h (16 h au minimum)', '48 h (16 h at least)'),
    gadolinium: t('48 h (16 h au minimum)', '48 h (16 h at least)'),
    blood: t('48 h (16 h au minimum)', '48 h (16 h at least)')
  },
  {
    id: 'severe',
    gfr: t('DFG < 30', 'eGFR < 30'),
    iodine: t('7 jours (60 h au minimum)', '7 days (60 h at least)'),
    gadolinium: t('7 jours (60 h au minimum)', '7 days (60 h at least)'),
    blood: t('7 jours (60 h au minimum)', '7 days (60 h at least)')
  }
];

export const kidneyWho: L[] = [
  t('Maladie rénale connue ou DFG < 60, antécédent d’insuffisance rénale aiguë', 'Known kidney disease or eGFR < 60, past acute kidney injury'),
  t('Dialyse, chirurgie ou ablation du rein', 'Dialysis, kidney surgery or ablation'),
  t('Diabète', 'Diabetes'),
  t('Protéinurie', 'Proteinuria')
];

export const kidneyWhen: L[] = [
  t('Patient hospitalisé, maladie aiguë ou aggravation récente : créatinine de moins de 7 jours.', 'Inpatient, acute illness or recent worsening: creatinine less than 7 days old.'),
  t('Tous les autres : moins de 3 mois.', 'Everyone else: less than 3 months old.'),
  t('Urgence sans résultat : considérez le patient comme à risque, autant que la situation le permet.', 'Emergency without a result: treat the patient as at risk, as far as the situation allows.')
];

export const kidneyPrevention: L[] = [
  t('Le radiologue discute un examen sans iode (échographie, IRM, TDM sans injection).', 'The radiologist considers a test without iodine (ultrasound, MRI, CT without contrast).'),
  t('Hydratation IV prescrite par le médecin : bicarbonate 1,4 %, 3 mL/kg/h pendant 1 h avant.', 'IV hydration prescribed by the doctor: 1.4% bicarbonate, 3 mL/kg/h for 1 h before.'),
  t('Ou sérum physiologique 0,9 %, 1 mL/kg/h, 3 à 4 h avant et 4 à 6 h après.', 'Or 0.9% saline, 1 mL/kg/h, 3 to 4 h before and 4 to 6 h after.'),
  t('Insuffisance cardiaque sévère ou DFG < 15 : hydratation adaptée au cas par cas. Boire ne suffit pas.', 'Severe heart failure or eGFR < 15: hydration decided case by case. Drinking water alone is not enough.'),
  t('Dose la plus faible possible, produit de basse osmolalité ou iso-osmolaire.', 'Lowest possible dose, low-osmolar or iso-osmolar product.'),
  t('Contrôle du DFG 48 h après.', 'Check eGFR 48 h later.')
];

export const metformin: Record<'go' | 'stop', L> = {
  go: t('Metformine : on continue normalement.', 'Metformin: carry on as normal.'),
  stop: t(
    'Metformine : arrêt au moment de l’injection, contrôle du DFG dans les 48 h, reprise si la fonction rénale n’a pas changé.',
    'Metformin: stop at the time of the injection, check eGFR within 48 h, restart if kidney function has not changed.'
  )
};

/* ───────── Previous reaction to iodinated contrast ───────── */
export type ReactionId = 'none' | 'mild' | 'moderate' | 'severe' | 'late' | 'late-severe';

export const reactions: { id: ReactionId; name: L; example: L; level: 'ok' | 'warn' | 'stop'; todo: L[] }[] = [
  {
    id: 'none',
    name: t('Aucune réaction à l’iode', 'No reaction to iodine'),
    example: t('Y compris si la réaction concernait seulement le gadolinium.', 'Including when the reaction was to gadolinium only.'),
    level: 'ok',
    todo: [
      t('Pas de prémédication.', 'No premedication.'),
      t('Une première réaction reste possible : chariot d’urgence à portée de main, surveillance pendant l’examen.', 'A first reaction is still possible: emergency kit within reach, watch the patient during the exam.')
    ]
  },
  {
    id: 'mild',
    name: t('Immédiate légère', 'Immediate, mild'),
    example: t('Dans l’heure : quelques plaques, démangeaisons.', 'Within an hour: a few hives, itching.'),
    level: 'warn',
    todo: [
      t('Prévenez le radiologue et retrouvez le nom du produit en cause.', 'Tell the radiologist and find the name of the product involved.'),
      t('Utilisez un autre produit iodé.', 'Use a different iodinated product.'),
      t('Voie veineuse gardée, surveillance de 30 min au moins.', 'Keep the IV line, observe for at least 30 min.')
    ]
  },
  {
    id: 'moderate',
    name: t('Immédiate modérée', 'Immediate, moderate'),
    example: t('Dans l’heure : urticaire étendue, gonflement du visage, gêne respiratoire.', 'Within an hour: widespread hives, facial swelling, breathing discomfort.'),
    level: 'stop',
    todo: [
      t('Examen programmé : reportez-le jusqu’à l’avis de l’allergologue.', 'Planned scan: postpone it until the allergist’s opinion.'),
      t('Urgence : décision du radiologue, autre produit, médecin présent pendant l’injection.', 'Emergency: radiologist’s decision, different product, a doctor present during the injection.')
    ]
  },
  {
    id: 'severe',
    name: t('Immédiate sévère', 'Immediate, severe'),
    example: t('Dans l’heure : choc, œdème laryngé, arrêt cardiaque.', 'Within an hour: shock, laryngeal oedema, cardiac arrest.'),
    level: 'stop',
    todo: [
      t('Examen programmé : reportez-le jusqu’à l’avis de l’allergologue, puis équipe de réanimation à proximité.', 'Planned scan: postpone it until the allergist’s opinion, then have a resuscitation team nearby.'),
      t('Urgence : décision du médecin, autre produit, équipe d’urgence présente. Une prémédication peut être prescrite, 30 min avant au moins.', 'Emergency: doctor’s decision, different product, emergency team present. Premedication may be prescribed, at least 30 min before.')
    ]
  },
  {
    id: 'late',
    name: t('Retardée, légère ou modérée', 'Late, mild or moderate'),
    example: t('De 1 h à 1 semaine après : éruption cutanée.', 'From 1 h to 1 week later: skin rash.'),
    level: 'warn',
    todo: [
      t('Prévenez le radiologue et utilisez un autre produit iodé.', 'Tell the radiologist and use a different iodinated product.'),
      t('Remettez au patient des consignes écrites en cas de nouvelle éruption.', 'Give the patient written instructions in case the rash comes back.')
    ]
  },
  {
    id: 'late-severe',
    name: t('Retardée, sévère', 'Late, severe'),
    example: t('Cloques, atteinte de la bouche ou des yeux, fièvre.', 'Blisters, mouth or eye involvement, fever.'),
    level: 'stop',
    todo: [
      t('Aucun produit de contraste iodé.', 'No iodinated contrast at all.'),
      t('Le radiologue choisit un autre examen, et le patient voit un allergologue.', 'The radiologist chooses another test, and the patient sees an allergist.')
    ]
  }
];

/* ───────── Reaction happening now (adult) ───────── */
export const acuteFirst: L[] = [
  t('Arrêtez l’injection et gardez la voie veineuse.', 'Stop the injection and keep the IV line.'),
  t('Appelez le médecin et l’équipe d’urgence.', 'Call the doctor and the emergency team.'),
  t('Contrôlez conscience, respiration, pouls, tension et peau.', 'Check consciousness, breathing, pulse, blood pressure and skin.')
];

export const acuteThen: { sign: L; act: L }[] = [
  {
    sign: t('Choc, gonflement de la gorge, sifflement', 'Shock, throat swelling, stridor'),
    act: t(
      'Oxygène 10 à 15 L/min au masque haute concentration. Adrénaline 0,5 mg en intramusculaire, face externe de la cuisse, à répéter si besoin. Remplissage de 500 mL en 10 min.',
      'Oxygen 10 to 15 L/min by non-rebreather mask. Adrenaline 0.5 mg into the muscle, outer thigh, repeated if needed. 500 mL of fluid over 10 min.'
    )
  },
  { sign: t('Tension basse', 'Low blood pressure'), act: t('Allongez le patient, jambes surélevées.', 'Lay the patient flat with the legs raised.') },
  { sign: t('Gêne respiratoire', 'Breathing difficulty'), act: t('Position assise, oxygène. Salbutamol inhalé selon prescription.', 'Sit the patient up, give oxygen. Inhaled salbutamol as prescribed.') },
  { sign: t('Tension basse et pouls lent', 'Low blood pressure and slow pulse'), act: t('Malaise vagal probable : jambes surélevées, atropine selon prescription.', 'Probably a vasovagal reaction: legs raised, atropine as prescribed.') },
  { sign: t('Quelques plaques, démangeaisons', 'A few hives, itching'), act: t('Surveillance de 30 min au moins. Antihistaminique selon prescription : ne pas conduire ensuite.', 'Observe for at least 30 min. Antihistamine as prescribed: no driving afterwards.') }
];

export const acuteAfter: L[] = [
  t('Réaction modérée : surveillance de 4 à 6 h. Réaction grave : hospitalisation.', 'Moderate reaction: observe for 4 to 6 h. Life-threatening reaction: admission.'),
  t('Prélèvement de tryptase dans les 4 h, à la demande du médecin.', 'Tryptase blood sample within 4 h, if the doctor asks for it.'),
  t('Notez dans le dossier le nom du produit, la dose et les signes.', 'Record the product name, the dose and the signs in the file.')
];

/* ───────── Extravasation ───────── */
export const extravasation: { title: L; items: L[] }[] = [
  {
    title: t('Éviter', 'Prevent'),
    items: [
      t('Bonne veine, cathéter adapté au débit, test au sérum avant l’injection.', 'Good vein, cannula suited to the flow rate, saline test before the injection.'),
      t('Surveillez le point de ponction pendant l’injection.', 'Watch the puncture site during the injection.')
    ]
  },
  {
    title: t('Agir', 'Act'),
    items: [
      t('Arrêtez l’injection et l’examen, prévenez le médecin, délimitez la zone au feutre.', 'Stop the injection and the scan, tell the doctor, mark the area with a pen.'),
      t('Surélevez le bras, posez du froid et contrôlez toutes les 2 à 4 h.', 'Raise the arm, apply ice packs and check every 2 to 4 h.'),
      t('Notez le volume, remettez une fiche d’information au patient.', 'Record the volume, give the patient an information leaflet.')
    ]
  },
  {
    title: t('Chirurgien en urgence', 'Surgeon urgently'),
    items: [
      t('Plus de 150 mL sous la peau.', 'More than 150 mL under the skin.'),
      t('Main froide, perte de sensibilité, nécrose, douleur croissante avec tension du bras.', 'Cold hand, loss of feeling, necrosis, increasing pain with a tense arm.')
    ]
  }
];

/* ───────── Other situations ───────── */
export const situations: { name: L; text: L }[] = [
  { name: t('Jeûne', 'Fasting'), text: t('Non recommandé avant une injection d’iode.', 'Not recommended before iodinated contrast.') },
  { name: t('Dialyse', 'Dialysis'), text: t('Pas besoin de caler l’injection sur la séance, ni d’ajouter une séance. Évitez la surcharge en liquide.', 'No need to match the injection to the session or to add one. Avoid fluid overload.') },
  { name: t('Grossesse', 'Pregnancy'), text: t('Injection possible si l’examen est justifié : décision du radiologue.', 'Contrast can be given if the scan is justified: the radiologist decides.') },
  { name: t('Allaitement', 'Breastfeeding'), text: t('Continue normalement.', 'Continues as normal.') },
  {
    name: t('Thyroïde', 'Thyroid'),
    text: t('Pas d’iode en cas d’hyperthyroïdie déclarée. Basedow non traité ou goitre nodulaire : avis médical avant.', 'No iodine in overt hyperthyroidism. Untreated Graves’ disease or nodular goitre: ask the doctor first.')
  },
  { name: t('Myasthénie', 'Myasthenia'), text: t('Aggravation possible dans les 24 h (moins de 5 % des cas) : prévenez le radiologue.', 'May worsen within 24 h (under 5% of cases): tell the radiologist.') },
  { name: t('Phéochromocytome', 'Phaeochromocytoma'), text: t('Pas de préparation particulière pour une injection veineuse.', 'No special preparation for an injection into a vein.') },
  { name: t('Enfant', 'Children'), text: t('Dose selon l’âge et le poids, prescrite par le radiologue. Le calculateur ci-dessus est réservé à l’adulte.', 'Dose by age and weight, prescribed by the radiologist. The calculator above is for adults only.') },
  { name: t('Température', 'Temperature'), text: t('Réchauffer le produit le rend plus fluide et plus facile à injecter.', 'Warming the product makes it thinner and easier to inject.') }
];
