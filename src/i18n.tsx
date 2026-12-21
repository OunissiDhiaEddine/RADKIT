import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { L, Lang } from './content/types';

const ui = {
  appTagline: { fr: 'La boîte à outils du manipulateur radio', en: 'The radiology technician’s toolkit' },
  home: { fr: 'Accueil', en: 'Home' },
  incidences: { fr: 'Incidences', en: 'Positioning' },
  finder: { fr: 'Recherche d’incidences', en: 'Incidence finder' },
  finderDesc: {
    fr: 'Positionnement, rayon directeur, constantes et pathologies recherchées pour chaque incidence de radiologie conventionnelle.',
    en: 'Positioning, central ray, exposure factors and what the doctor is looking for, for every conventional radiography projection.'
  },
  camera: { fr: 'Caméra diagnostic', en: 'Diagnosis camera' },
  cameraDesc: {
    fr: 'Photographiez un cliché : conseils de contraste et d’ajustement, puis aide au diagnostic par IA sur l’appareil.',
    en: 'Photograph a film: contrast and adjustment guidance, then on-device AI diagnosis assistance.'
  },
  handwriting: { fr: 'Lecture d’ordonnance', en: 'Request reader' },
  handwritingDesc: {
    fr: 'Reconnaissance de l’écriture du médecin pour retrouver l’incidence demandée.',
    en: 'Reads the doctor’s handwriting to find the requested projection.'
  },
  tdm: { fr: 'TDM', en: 'CT' },
  tdmDesc: {
    fr: 'Protocoles, contraste, temps d’injection et doses de référence pour le scanner.',
    en: 'Protocols, contrast, injection timing and reference doses for CT.'
  },
  beta: { fr: 'Bêta', en: 'Beta' },
  open: { fr: 'Ouvrir', en: 'Open' },
  search: { fr: 'Rechercher une incidence (ex. Blondeau, scaphoïde, profil)…', en: 'Search a projection (e.g. Waters, scaphoid, lateral)…' },
  noResult: { fr: 'Aucune incidence trouvée.', en: 'No projection found.' },
  bodyPart: { fr: 'Choisissez une région', en: 'Choose a body part' },
  scanTitle: { fr: 'Sélection anatomique', en: 'Anatomy select' },
  scanHint: { fr: 'Touchez une région · glissez pour tourner · le dos pour le rachis', en: 'Tap a region · drag to turn · tap the back for the spine' },
  scanBack: { fr: 'Vue d’ensemble', en: 'Full body' },
  scanLoading: { fr: 'Initialisation du scanner…', en: 'Starting the scanner…' },
  allParts: { fr: 'Toutes les régions', en: 'All body parts' },
  view3d: { fr: 'Voir en 3D', en: 'View in 3D' },
  view3dHint: { fr: 'Glissez pour tourner, pincez pour zoomer', en: 'Drag to turn, pinch to zoom' },
  close3d: { fr: 'Fermer la 3D', en: 'Close 3D' },
  incidenceCount: { fr: 'incidences', en: 'projections' },
  incidenceOne: { fr: 'incidence', en: 'projection' },
  favorites: { fr: 'Favoris', en: 'Favourites' },
  recent: { fr: 'Consultées récemment', en: 'Recently viewed' },
  addFav: { fr: 'Ajouter aux favoris', en: 'Add to favourites' },
  removeFav: { fr: 'Retirer des favoris', en: 'Remove from favourites' },
  description: { fr: 'Description', en: 'Description' },
  positioning: { fr: 'Positionnement du patient', en: 'Patient positioning' },
  centralRay: { fr: 'Rayon directeur', en: 'Central ray' },
  collimation: { fr: 'Collimation', en: 'Collimation' },
  exposure: { fr: 'Constantes indicatives', en: 'Indicative exposure factors' },
  criteria: { fr: 'Critères de réussite', en: 'Image quality criteria' },
  refTitle: { fr: 'Cliché réel de référence', en: 'Real reference radiograph' },
  refAlt: { fr: 'Radiographie réelle de cette incidence, correctement réalisée', en: 'Real radiograph of this projection, correctly performed' },
  suggestions: { fr: 'Boîte à suggestions', en: 'Suggestion box' },
  sgIntro: {
    fr: 'Une fonctionnalité à ajouter, un contenu qui manque, une incidence à corriger ? Écrivez-le ici : l’administrateur le lira.',
    en: 'A feature to add, missing content, a projection to fix? Write it here: the administrator will read it.'
  },
  sgAbout: { fr: 'À propos de :', en: 'About:' },
  sgCategory: { fr: 'Type', en: 'Type' },
  sgSettingsText: {
    fr: 'Une idée de fonctionnalité, un ajout ou une correction d’incidence ? Envoyez-la à l’administrateur.',
    en: 'An idea for a feature, an addition or a fix to a projection? Send it to the administrator.'
  },
  sgOpen: { fr: 'Ouvrir la boîte à suggestions', en: 'Open the suggestion box' },
  contactTitle: { fr: 'Contacter l’auteur', en: 'Contact the author' },
  contactEmail: { fr: 'E-mail', en: 'Email' },
  contactPortfolio: { fr: 'Portfolio', en: 'Portfolio' },
  sgFeature: { fr: 'Nouvelle fonctionnalité', en: 'New feature' },
  sgAddition: { fr: 'Ajout (incidence, contenu…)', en: 'Addition (projection, content…)' },
  sgIncidence: { fr: 'Modifier une incidence', en: 'Change a projection' },
  sgPickIncidence: { fr: 'Quelle incidence ?', en: 'Which projection?' },
  sgChoose: { fr: 'Choisir…', en: 'Choose…' },
  sgOther: { fr: 'Autre', en: 'Other' },
  sgMessage: { fr: 'Votre suggestion', en: 'Your suggestion' },
  sgPlaceholder: { fr: 'Décrivez votre suggestion…', en: 'Describe your suggestion…' },
  sgSend: { fr: 'Envoyer', en: 'Send' },
  sgThanks: { fr: 'Merci ! Votre suggestion a été envoyée.', en: 'Thank you! Your suggestion was sent.' },
  sgTooMany: { fr: 'Limite atteinte : 20 suggestions par jour.', en: 'Limit reached: 20 suggestions a day.' },
  sgMine: { fr: 'Mes suggestions', en: 'My suggestions' },
  sgNew: { fr: 'Nouvelle', en: 'New' },
  sgRead: { fr: 'Lue', en: 'Read' },
  sgDone: { fr: 'Traitée', en: 'Done' },
  sgNone: { fr: 'Aucune suggestion ici.', en: 'No suggestions here.' },
  sgAdminDesc: { fr: 'Les suggestions envoyées par les utilisateurs.', en: 'Suggestions sent by users.' },
  sgMarkRead: { fr: 'Marquer lue', en: 'Mark read' },
  sgMarkDone: { fr: 'Traitée', en: 'Done' },
  sgMarkNew: { fr: 'Remettre en nouvelle', en: 'Mark as new' },
  sgConfirmDelete: { fr: 'Supprimer cette suggestion ?', en: 'Delete this suggestion?' },
  refsTab: { fr: 'Clichés réels', en: 'Real X-rays' },
  refsAdminDesc: { fr: 'Clichés de référence proposés à côté des critères de réussite, à valider.', en: 'Reference radiographs proposed beside the success criteria, to review.' },
  refsChosen: { fr: 'Images retenues', en: 'Chosen images' },
  refsToApprove: { fr: 'à valider', en: 'to approve' },
  refsWhy: { fr: 'Pourquoi :', en: 'Why:' },
  refsSkipped: { fr: 'Incidences sans image', en: 'Incidences without an image' },
  adminUsers: { fr: 'Utilisateurs', en: 'Users' },
  refProposed: { fr: 'Proposé · visible par l’admin seulement', en: 'Proposed · admin only' },
  refEnlarge: { fr: 'Agrandir le cliché de référence', en: 'Enlarge the reference radiograph' },
  pathologies: { fr: 'Ce que recherche le médecin', en: 'What the doctor is looking for' },
  tips: { fr: 'Conseils pratiques', en: 'Practical tips' },
  kv: { fr: 'Tension', en: 'Voltage' },
  sid: { fr: 'DFD', en: 'SID' },
  sidLong: { fr: 'Distance foyer-détecteur', en: 'Source-to-image distance' },
  grid: { fr: 'Grille', en: 'Grid' },
  yes: { fr: 'Oui', en: 'Yes' },
  no: { fr: 'Non', en: 'No' },
  detector: { fr: 'Détecteur', en: 'Detector' },
  portrait: { fr: 'portrait', en: 'portrait' },
  landscape: { fr: 'paysage', en: 'landscape' },
  aec: { fr: 'Exposeur automatique', en: 'AEC' },
  breathing: { fr: 'Respiration', en: 'Breathing' },
  exposureNote: {
    fr: 'Valeurs indicatives pour un adulte de corpulence moyenne sur détecteur numérique. Adaptez-les à votre installation, au protocole du service et aux niveaux de référence diagnostiques (NRD).',
    en: 'Indicative values for an average adult on a digital detector. Adapt them to your equipment, your department’s protocol and diagnostic reference levels (DRLs).'
  },
  previous: { fr: 'Précédente', en: 'Previous' },
  next: { fr: 'Suivante', en: 'Next' },
  settings: { fr: 'Réglages', en: 'Settings' },
  language: { fr: 'Langue', en: 'Language' },
  theme: { fr: 'Thème', en: 'Theme' },
  themeLight: { fr: 'Clair', en: 'Light' },
  themeDark: { fr: 'Sombre', en: 'Dark' },
  themeSystem: { fr: 'Système', en: 'System' },
  about: { fr: 'À propos', en: 'About' },
  aboutText: {
    fr: 'RADKIT est un aide-mémoire pour manipulateurs en électroradiologie. Il ne remplace ni la formation, ni les protocoles de votre service, ni la décision médicale. Contenu rédigé à partir des références de technique radiologique (Bontrager, Merrill, manuels francophones de techniques radiologiques).',
    en: 'RADKIT is a quick reference for radiographers. It does not replace training, your department’s protocols or medical judgement. Content based on standard radiographic technique references (Bontrager, Merrill, French-language technique manuals).'
  },
  install: { fr: 'Installer l’application', en: 'Install the app' },
  installText: {
    fr: 'Sur téléphone : menu du navigateur puis « Ajouter à l’écran d’accueil ». Sur ordinateur : icône d’installation dans la barre d’adresse. RADKIT fonctionne ensuite hors connexion.',
    en: 'On a phone: browser menu then “Add to Home Screen”. On a computer: install icon in the address bar. RADKIT then works offline.'
  },
  updateReady: { fr: 'Une nouvelle version est disponible.', en: 'A new version is available.' },
  reload: { fr: 'Mettre à jour', en: 'Update' },
  offlineReady: { fr: 'RADKIT est prêt à fonctionner hors connexion.', en: 'RADKIT is ready to work offline.' },
  close: { fr: 'Fermer', en: 'Close' },
  notFound: { fr: 'Page introuvable.', en: 'Page not found.' },
  all: { fr: 'Toutes les régions', en: 'All body parts' },
  version: { fr: 'Version', en: 'Version' },

  /* Access control */
  gateTitle: { fr: 'Accès réservé', en: 'Restricted access' },
  gateIntro: {
    fr: 'RADKIT est réservé à l’équipe. Entrez votre nom : l’administrateur valide chaque demande, puis l’accès reste mémorisé sur cet appareil.',
    en: 'RADKIT is for the team only. Enter your name: the administrator approves each request, then access is remembered on this device.'
  },
  fullName: { fr: 'Nom et prénom', en: 'Full name' },
  nameHint: {
    fr: 'Tel que vos collègues vous connaissent, pour que l’administrateur vous reconnaisse.',
    en: 'As your co-workers know you, so the administrator recognises you.'
  },
  errName: { fr: 'Entrez votre nom.', en: 'Enter your name.' },
  errNotAdmin: {
    fr: 'Ce compte n’est pas administrateur.',
    en: 'This account is not an administrator.'
  },
  rememberedHere: {
    fr: 'Votre accès est mémorisé sur cet appareil.',
    en: 'Your access is remembered on this device.'
  },
  requestedAs: { fr: 'Demande au nom de', en: 'Request in the name of' },
  newRequest: { fr: 'Nouvelle demande', en: 'New request' },
  email: { fr: 'Adresse e-mail', en: 'Email address' },
  password: { fr: 'Mot de passe', en: 'Password' },
  profTech: { fr: 'Manipulateur(trice) radio', en: 'Radiographer' },
  profStudent: { fr: 'Étudiant(e) manipulateur', en: 'Radiography student' },
  profDoctor: { fr: 'Médecin radiologue', en: 'Radiologist' },
  profOther: { fr: 'Autre professionnel de santé', en: 'Other healthcare professional' },
  sendRequest: { fr: 'Demander l’accès', en: 'Request access' },
  signIn: { fr: 'Se connecter', en: 'Sign in' },
  signOut: { fr: 'Se déconnecter', en: 'Sign out' },
  errInvalid: { fr: 'E-mail ou mot de passe incorrect.', en: 'Incorrect email or password.' },
  errRate: { fr: 'Trop de tentatives. Réessayez dans quelques minutes.', en: 'Too many attempts. Try again in a few minutes.' },
  errNetwork: { fr: 'Serveur injoignable. Vérifiez votre connexion.', en: 'Server unreachable. Check your connection.' },
  errGeneric: { fr: 'Une erreur est survenue. Réessayez.', en: 'Something went wrong. Try again.' },
  pendingTitle: { fr: 'Demande en cours d’examen', en: 'Request under review' },
  pendingText: {
    fr: 'Votre demande a bien été reçue. RADKIT s’ouvrira sur cet appareil dès que l’administrateur l’aura validée.',
    en: 'Your request has been received. RADKIT will open on this device as soon as the administrator approves it.'
  },
  rejectedTitle: { fr: 'Demande refusée', en: 'Request declined' },
  rejectedText: {
    fr: 'Votre demande d’accès n’a pas été acceptée. Contactez l’administrateur si vous pensez qu’il s’agit d’une erreur.',
    en: 'Your access request was not accepted. Contact the administrator if you think this is a mistake.'
  },
  revokedTitle: { fr: 'Accès suspendu', en: 'Access suspended' },
  revokedText: {
    fr: 'Votre accès à RADKIT a été retiré par l’administrateur.',
    en: 'Your access to RADKIT has been withdrawn by the administrator.'
  },
  unreachableTitle: { fr: 'Connexion impossible', en: 'Cannot connect' },
  unreachableText: {
    fr: 'Impossible de vérifier votre accès. Connectez-vous à Internet puis réessayez.',
    en: 'Your access could not be checked. Connect to the internet and try again.'
  },
  unconfiguredTitle: { fr: 'Service indisponible', en: 'Service unavailable' },
  unconfiguredText: {
    fr: 'Le service d’accès n’est pas encore configuré.',
    en: 'The access service is not configured yet.'
  },
  checkAgain: { fr: 'Vérifier à nouveau', en: 'Check again' },
  signedInAs: { fr: 'Connecté en tant que', en: 'Signed in as' },
  account: { fr: 'Compte', en: 'Account' },
  admin: { fr: 'Administration', en: 'Admin' },
  adminDesc: { fr: 'Gérez les demandes d’accès et les utilisateurs.', en: 'Manage access requests and users.' },
  stPending: { fr: 'En attente', en: 'Pending' },
  stApproved: { fr: 'Approuvés', en: 'Approved' },
  stRejected: { fr: 'Refusés', en: 'Declined' },
  stRevoked: { fr: 'Révoqués', en: 'Revoked' },
  stAll: { fr: 'Tous', en: 'All' },
  stPendingOne: { fr: 'En attente', en: 'Pending' },
  stApprovedOne: { fr: 'Approuvé', en: 'Approved' },
  stRejectedOne: { fr: 'Refusé', en: 'Declined' },
  stRevokedOne: { fr: 'Révoqué', en: 'Revoked' },
  approve: { fr: 'Approuver', en: 'Approve' },
  reject: { fr: 'Refuser', en: 'Decline' },
  revoke: { fr: 'Révoquer', en: 'Revoke' },
  restore: { fr: 'Rétablir', en: 'Restore' },
  remove: { fr: 'Supprimer', en: 'Delete' },
  confirmRevoke: { fr: 'Retirer l’accès de {name} ?', en: 'Withdraw access for {name}?' },
  confirmDelete: {
    fr: 'Supprimer définitivement le compte de {name} ? Cette action est irréversible.',
    en: 'Permanently delete {name}’s account? This cannot be undone.'
  },
  searchUsers: { fr: 'Rechercher un nom…', en: 'Search a name…' },
  noUsers: { fr: 'Aucun utilisateur dans cette liste.', en: 'No users in this list.' },
  requested: { fr: 'Demande', en: 'Requested' },
  decided: { fr: 'Décision', en: 'Decided' },
  lastSeen: { fr: 'Dernière visite', en: 'Last seen' },
  never: { fr: 'jamais', en: 'never' },
  you: { fr: 'vous', en: 'you' },
  adminBadge: { fr: 'Admin', en: 'Admin' },
  refresh: { fr: 'Actualiser', en: 'Refresh' },
  rightsReserved: { fr: 'Tous droits réservés', en: 'All rights reserved' },
  licences: { fr: 'Licences tierces', en: 'Third-party licences' },
  licenceLink: { fr: 'Licence et crédits', en: 'Licence and credits' },
  licenceTitle: { fr: 'Licence et crédits', en: 'Licence and credits' },
  licenceRadkit: { fr: 'Licence de RADKIT', en: 'RADKIT licence' },
  licenceSummary: {
    fr: "RADKIT n'est pas un logiciel libre. Son code source est publié pour être lu, mais personne ne peut l'héberger, le déployer, le redistribuer ou en faire une version dérivée sans l'autorisation écrite de son auteur. Les planches 3D, le modèle 3D converti et les modèles d'IA sont privés. Texte complet (en anglais) :",
    en: 'RADKIT is not open source. Its source code is published to be read, but nobody may host, deploy, redistribute it or make a derived version without the written permission of its author. The 3D plates, the converted 3D body and the AI models are private. Full text:'
  },
  licenceRefs: { fr: 'Clichés réels de référence', en: 'Real reference radiographs' },
  licenceRefsText: {
    fr: "Les radiographies de référence affichées à côté des critères de réussite sont des clichés réels anonymisés, issus de Wikimedia Commons. Elles ne sont pas couvertes par la licence de RADKIT et gardent chacune leur propre licence libre (CC0, domaine public ou Creative Commons), avec les auteurs ci-dessous.",
    en: "The reference radiographs shown beside the success criteria are real, anonymised images from Wikimedia Commons. RADKIT's licence does not cover them: each keeps its own free licence (CC0, public domain or Creative Commons), with the authors below."
  },
  source: { fr: 'Source', en: 'Source' },
  back: { fr: 'Retour', en: 'Back' },
  copyNotice: {
    fr: 'Toute copie, redistribution ou remise en ligne sans autorisation écrite est interdite.',
    en: 'Copying, redistributing or re-hosting it without written permission is prohibited.'
  },
  loadFailedTitle: { fr: 'Chargement impossible', en: 'Could not load RADKIT' },
  loadFailedText: {
    fr: 'Une partie de l’application n’a pas pu être téléchargée. Vérifiez la connexion puis rechargez.',
    en: 'Part of the app could not be downloaded. Check the connection, then reload.'
  },
  reloadApp: { fr: 'Recharger', en: 'Reload' },
  offlineCached: {
    fr: 'Hors connexion : dernier statut connu affiché.',
    en: 'Offline: showing the last known status.'
  }
} satisfies Record<string, L>;

export type UiKey = keyof typeof ui;

interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
}

const LangContext = createContext<Ctx>({ lang: 'fr', setLang: () => {} });

const KEY = 'radkit.lang';

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'fr' || saved === 'en') return saved;
  } catch {
    /* storage unavailable */
  }
  return navigator.language?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

/** Returns tr(): picks the current language from a bilingual string or a UI key. */
export function useT() {
  const { lang } = useLang();
  return useCallback((v: L | UiKey) => (typeof v === 'string' ? ui[v][lang] : v[lang]), [lang]);
}
