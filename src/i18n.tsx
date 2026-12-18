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
  beta: { fr: 'Bêta', en: 'Beta' },
  soon: { fr: 'Bientôt disponible', en: 'Coming soon' },
  soonText: {
    fr: 'Ce module est en préparation. Il fonctionnera directement sur votre appareil, sans envoyer vos images.',
    en: 'This module is in preparation. It will run directly on your device without uploading your images.'
  },
  open: { fr: 'Ouvrir', en: 'Open' },
  search: { fr: 'Rechercher une incidence (ex. Blondeau, scaphoïde, profil)…', en: 'Search a projection (e.g. Waters, scaphoid, lateral)…' },
  noResult: { fr: 'Aucune incidence trouvée.', en: 'No projection found.' },
  bodyPart: { fr: 'Choisissez une région', en: 'Choose a body part' },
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
  pathologies: { fr: 'Ce que recherche le médecin', en: 'What the doctor is looking for' },
  tips: { fr: 'Conseils pratiques', en: 'Practical tips' },
  kv: { fr: 'Tension', en: 'Voltage' },
  mas: { fr: 'Charge', en: 'mAs' },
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
  back: { fr: 'Retour', en: 'Back' },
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
  figure: { fr: 'Illustration', en: 'Illustration' },
  all: { fr: 'Toutes les régions', en: 'All body parts' },
  version: { fr: 'Version', en: 'Version' }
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
