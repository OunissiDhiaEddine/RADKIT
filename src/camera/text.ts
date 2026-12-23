import type { L } from '../content/types';

const t = (fr: string, en: string): L => ({ fr, en });

/** Strings for the diagnosis camera (beta). */
export const C = {
  title: t('Caméra diagnostic', 'Diagnosis camera'),
  lead: t(
    'Photographiez ou importez un cliché, corrigez-le avec les conseils de qualité, puis lancez l’analyse IA. Tout se fait sur votre appareil : aucune image n’est envoyée.',
    'Photograph or import a film, fix it with the quality guidance, then run the AI analysis. Everything runs on your device: no image is uploaded.'
  ),
  warnTitle: t('Outil expérimental, pas un diagnostic médical', 'Experimental tool, not a medical diagnosis'),
  warnText: t(
    'Les résultats sont des probabilités produites par un modèle de recherche. Ils peuvent être faux, surtout sur une photo d’écran. Ils ne remplacent jamais l’interprétation d’un radiologue et ne doivent pas guider une décision clinique.',
    'Results are probabilities from a research model. They can be wrong, especially on a photo of a screen. They never replace a radiologist’s reading and must not guide a clinical decision.'
  ),
  understand: t('J’ai compris', 'I understand'),
  takePhoto: t('Prendre une photo', 'Take a photo'),
  importImage: t('Importer une image', 'Import an image'),
  tipsTitle: t('Pour une bonne photo', 'For a good photo'),
  tips: [
    t('Cliché entier dans le cadre, appareil bien parallèle à l’écran ou au négatoscope.', 'Whole film in the frame, phone parallel to the screen or light box.'),
    t('Éteignez la lumière au-dessus de vous pour éviter les reflets.', 'Switch off the light above you to avoid reflections.'),
    t('Plein écran sur la console, sans zoom ni annotations si possible.', 'Full screen on the console, no zoom or annotations if possible.'),
    t('Tenez l’appareil immobile et touchez l’image pour faire la mise au point.', 'Hold still and tap the image to focus.')
  ],
  modelTitle: t('Modèle IA', 'AI model'),
  modelText: t(
    'TorchXRayVision DenseNet-121 « all » (Apache-2.0), entraîné sur environ 8 bases publiques de radiographies thoraciques. 18 signes recherchés sur un thorax de face. Téléchargé une seule fois (14,5 Mo), puis utilisable hors connexion.',
    'TorchXRayVision DenseNet-121 “all” (Apache-2.0), trained on about 8 public chest X-ray datasets. Looks for 18 findings on a frontal chest film. Downloaded once (14.5 MB), then works offline.'
  ),
  // capture
  cameraStarting: t('Ouverture de la caméra…', 'Opening the camera…'),
  cameraDenied: t(
    'Accès à la caméra impossible. Autorisez la caméra dans le navigateur, ou importez une image.',
    'Cannot open the camera. Allow camera access in the browser, or import an image.'
  ),
  frameHint: t('Placez le cliché dans le cadre', 'Fit the film inside the frame'),
  shutter: t('Capturer', 'Capture'),
  cancel: t('Annuler', 'Cancel'),
  liveGood: t('Image correcte', 'Image looks good'),
  // edit
  edit: t('Réglages de l’image', 'Image adjustments'),
  quality: t('Qualité de l’image', 'Image quality'),
  qOk: t('Bonne qualité', 'Good quality'),
  qAdjust: t('À ajuster', 'Needs adjusting'),
  qRetake: t('À reprendre', 'Retake advised'),
  qNone: t('Aucun problème détecté.', 'No problem detected.'),
  apply: t('Appliquer', 'Apply'),
  retake: t('Reprendre', 'Retake'),
  auto: t('Auto', 'Auto'),
  reset: t('Réinitialiser', 'Reset'),
  rotate: t('Pivoter', 'Rotate'),
  crop: t('Recadrer', 'Crop'),
  cropDone: t('Valider le cadrage', 'Done cropping'),
  brightness: t('Luminosité', 'Brightness'),
  contrast: t('Contraste', 'Contrast'),
  gamma: t('Gamma', 'Gamma'),
  invert: t('Inverser', 'Invert'),
  region: t('Type de cliché', 'Film type'),
  chest: t('Thorax de face (PA / AP)', 'Frontal chest (PA / AP)'),
  other: t('Autre région', 'Other body part'),
  otherNote: t(
    'L’analyse IA ne couvre pour l’instant que le thorax de face. Les conseils de qualité et les réglages restent disponibles.',
    'AI analysis only covers frontal chest films for now. Quality guidance and adjustments still work.'
  ),
  analyse: t('Analyser', 'Analyse'),
  downloading: t('Téléchargement du modèle', 'Downloading the model'),
  analysing: t('Analyse en cours', 'Analysing'),
  loadError: t(
    'Impossible de charger le modèle. Vérifiez la connexion pour le premier téléchargement, puis réessayez.',
    'Could not load the model. Check your connection for the first download, then try again.'
  ),
  // modes
  mode: t('Mode d’analyse', 'Analysis mode'),
  fast: t('Rapide', 'Fast'),
  precision: t('Précision', 'Precision'),
  fastNote: t('1 modèle (DenseNet-121, 224 px). Téléchargement 14,5 Mo.', '1 model (DenseNet-121, 224 px). 14.5 MB download.'),
  precisionNote: t(
    '2 modèles (DenseNet-121 + ResNet-50 en 512 px, entraîné en plus sur des photos de clichés), 4 vues chacun, scores moyennés. Moins de fausses alertes, plus lent. Téléchargement 61,5 Mo la première fois.',
    '2 models (DenseNet-121 + ResNet-50 at 512 px, also trained on photos of films), 4 views each, scores averaged. Fewer false alarms, slower. 61.5 MB download the first time.'
  ),
  agree: t('modèles d’accord', 'models agree'),
  // chest X-ray check
  gateTitle: t('Cette image ne ressemble pas à une radiographie thoracique de face', 'This image does not look like a frontal chest X-ray'),
  gateText: t(
    'Le modèle n’a été entraîné que sur des thorax de face. Recadrez sur le cliché, vérifiez qu’il s’agit bien d’un thorax de face, ou reprenez la photo.',
    'The model was only trained on frontal chest films. Crop to the film, check it is a frontal chest film, or retake the photo.'
  ),
  gateUnsure: t(
    'Cliché inhabituel pour le modèle (autre appareil, photo, cadrage ou incidence). Vérifiez qu’il s’agit d’un thorax de face et interprétez les résultats avec prudence.',
    'Unusual film for the model (other equipment, photo, framing or projection). Check it is a frontal chest film and read the results with caution.'
  ),
  showAnyway: t('Afficher quand même', 'Show anyway'),
  // TB
  tbTitle: t('Tuberculose (aspect compatible)', 'Tuberculosis (compatible pattern)'),
  tbFlag: t('Aspect compatible avec une tuberculose', 'Pattern compatible with tuberculosis'),
  tbBorder: t('Limite : aspect possiblement compatible avec une tuberculose', 'Borderline: possibly compatible with tuberculosis'),
  tbClear: t('Pas d’aspect évocateur de tuberculose', 'No pattern suggestive of tuberculosis'),
  tbStats: t('Mesuré sur', 'Measured on'),
  tbSens: t('sensibilité', 'sensitivity'),
  tbSpec: t('spécificité', 'specificity'),
  tbCaveat: t(
    'Indice de dépistage, pas un diagnostic. Il peut signaler d’autres maladies pulmonaires d’aspect proche, et sur des clichés d’un hôpital qu’il n’a jamais vu il manque plus souvent une tuberculose : un résultat négatif ne l’exclut pas. Seuls les examens bactériologiques confirment une tuberculose.',
    'A screening hint, not a diagnosis. It can flag other lung diseases that look alike, and on films from a hospital it has never seen it misses tuberculosis more often: a clear result does not rule it out. Only bacteriological tests confirm tuberculosis.'
  ),
  // result
  results: t('Résultat de l’analyse', 'Analysis result'),
  seen: t('Ce que le modèle a analysé', 'What the model analysed'),
  heatmap: t('Carte d’attention', 'Attention map'),
  heatmapFor: t('Zones qui ont le plus pesé pour :', 'Areas that weighed most for:'),
  noneFlagged: t('Aucun signe ne dépasse le seuil du modèle.', 'No finding is above the model’s threshold.'),
  highOne: t('signe élevé', 'high finding'),
  highMany: t('signes élevés', 'high findings'),
  bOne: t('limite', 'borderline'),
  bMany: t('limites', 'borderline'),
  borderline: t('Limite', 'Borderline'),
  high: t('Élevé', 'High'),
  low: t('Faible', 'Low'),
  showAll: t('Voir les 18 signes', 'Show all 18 findings'),
  showLess: t('Masquer les signes faibles', 'Hide low findings'),
  scoreNote: t(
    'Score recalibré : le trait à 50 % est le seuil de décision. En mode rapide il est réglé pour être sensible, et « Limite » (50 à 59 %) est fréquent même sur un cliché normal ; le mode précision donne moins de fausses alertes. « Élevé » (60 % et plus) mérite l’attention. Ce n’est pas une probabilité clinique.',
    'Recalibrated score: the line at 50% is the decision threshold. In fast mode it is tuned to be sensitive, and “Borderline” (50 to 59%) is common even on a normal film; precision mode raises fewer false alarms. “High” (60% and above) deserves attention. It is not a clinical probability.'
  ),
  tbNote: t(
    'Tuberculose : ce modèle ne la reconnaît pas en tant que telle. Certains signes ci-dessus peuvent s’y voir, comme dans beaucoup d’autres maladies.',
    'Tuberculosis: this model does not recognise it as such. Some findings above can be seen with it, as with many other diseases.'
  ),
  backEdit: t('Retour aux réglages', 'Back to adjustments'),
  newImage: t('Nouvelle image', 'New image'),
  timing: t('Analyse sur l’appareil en', 'On-device analysis in'),
  reminder: t(
    'Bêta : résultat indicatif, à confronter à la lecture du radiologue.',
    'Beta: indicative result, to be checked against the radiologist’s reading.'
  )
};
