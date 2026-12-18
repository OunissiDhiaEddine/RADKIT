import { t } from '../content/t';

/** Texts of the request reader (FR/EN). */
export const H = {
  title: t('Lecture d’ordonnance', 'Request reader'),
  intro: t(
    'Photographiez la demande manuscrite du médecin : RADKIT lit l’écriture et retrouve les incidences demandées.',
    'Photograph the doctor’s handwritten request: RADKIT reads it and finds the projections asked for.'
  ),
  privacy: t(
    'La lecture se fait sur votre appareil. La photo n’est ni envoyée ni enregistrée.',
    'Reading happens on your device. The photo is neither uploaded nor stored.'
  ),
  betaWarn: t(
    'Outil en bêta : l’écriture des médecins est difficile à lire, même pour une IA. Comparez toujours avec la demande originale et, au moindre doute, demandez au prescripteur.',
    'Beta tool: doctors’ handwriting is hard to read, even for AI. Always compare with the original request and ask the prescriber if in any doubt.'
  ),
  stepPhoto: t('1. Photo de la demande', '1. Photo of the request'),
  takePhoto: t('Prendre une photo', 'Take a photo'),
  pickImage: t('Choisir une image', 'Choose an image'),
  photoTips: t(
    'Cadrez la demande à plat, bien éclairée, sans reflet. Recadrez ensuite sur les lignes manuscrites pour une meilleure lecture.',
    'Frame the request flat, well lit, without glare. Then crop to the handwritten lines for a better reading.'
  ),
  cropHint: t('Glissez sur la photo pour encadrer la demande.', 'Drag on the photo to box the request.'),
  rotate: t('Pivoter', 'Rotate'),
  wholeImage: t('Image entière', 'Whole image'),
  read: t('Lire la demande', 'Read the request'),
  readAgain: t('Relire la sélection', 'Read the selection'),
  remove: t('Retirer la photo', 'Remove photo'),
  loadingEngine: t('Préparation du moteur de lecture…', 'Preparing the reading engine…'),
  firstTime: t(
    'Environ 70 Mo la première fois (modèle de lecture de l’écriture manuscrite), ensuite disponible hors connexion.',
    'About 70 MB the first time (handwriting model), then available offline.'
  ),
  reading: t('Lecture de l’écriture…', 'Reading the handwriting…'),
  ocrFailed: t(
    'La lecture a échoué. Vérifiez la connexion pour le premier chargement, ou tapez la demande ci-dessous.',
    'Reading failed. Check the connection for the first download, or type the request below.'
  ),
  imageFailed: t('Impossible d’ouvrir cette image.', 'This image could not be opened.'),
  stepText: t('2. Texte lu', '2. Text read'),
  textHelp: t(
    'Corrigez le texte si besoin, ou tapez directement la demande. Les résultats se mettent à jour.',
    'Correct the text if needed, or type the request directly. Results update as you type.'
  ),
  placeholder: t('Ex. : Rx genou D F+P, Blondeau, épaule G face + Lamy…', 'E.g. Right knee AP + lateral, Waters, shoulder AP + Y view…'),
  lowConfidence: t(
    'Lecture peu sûre : relisez le texte et corrigez-le avant de vous fier aux résultats.',
    'Low-confidence reading: check and correct the text before relying on the results.'
  ),
  examples: t('Exemples', 'Examples'),
  clear: t('Effacer', 'Clear'),
  stepResult: t('3. Incidences demandées', '3. Projections requested'),
  nothing: t(
    'Aucune incidence reconnue pour l’instant. Corrigez le texte ou recadrez la photo sur la demande.',
    'No projection recognised yet. Correct the text or crop the photo to the request.'
  ),
  sure: t('Lu clairement', 'Read clearly'),
  check: t('À vérifier', 'Check'),
  usual: t('Série habituelle, non précisée', 'Usual series, not specified'),
  usualHelp: t(
    'Le médecin a nommé la région sans préciser les incidences : RADKIT propose la série habituelle. Suivez le protocole de votre service.',
    'The doctor named the region without the views: RADKIT proposes the usual series. Follow your department’s protocol.'
  ),
  readFrom: t('Lu dans :', 'Read from:'),
  right: t('Droit', 'Right'),
  left: t('Gauche', 'Left'),
  both: t('Bilatéral', 'Bilateral'),
  notCovered: t('Pas encore dans RADKIT', 'Not in RADKIT yet'),
  notCoveredText: t(
    'La demande mentionne une région qui n’a pas encore de fiche :',
    'The request mentions a region that has no sheet yet:'
  ),
  otherModality: t('Autre modalité', 'Other modality'),
  otherModalityText: t(
    'Une partie de la demande semble concerner un autre examen que la radiographie standard :',
    'Part of the request seems to be for another exam than plain radiography:'
  )
};

export const EXAMPLES = ['Rx genou D F+P', 'Thorax face + profil', 'Incidence de Blondeau', 'Épaule G face + Lamy', 'Poignet G F+P + scaphoïde', 'ASP debout'];
