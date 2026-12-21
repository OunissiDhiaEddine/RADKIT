import { t } from '../content/t';
import type { L } from '../content/types';
import type { SourceId } from './types';

export interface Source {
  org: string;
  title: L;
  year: string;
  url: string;
}

const AAPM = 'https://www.aapm.org/pubs/CTProtocols/documents/';

/** Every value shown in the CT tab comes from one of these documents, read in December 2026. */
export const sources: Record<SourceId, Source> = {
  esur: {
    org: 'ESUR',
    title: t('Recommandations du comité de sécurité des produits de contraste', 'Contrast Media Safety Committee Guidelines'),
    year: '2026',
    url: 'https://www.esur.org/esur-guidelines-2026/'
  },
  cirtaciOnco: {
    org: 'CIRTACI-SFR',
    title: t('Optimisation de l’injection en TDM : applications oncologiques', 'Optimising contrast injection in CT: oncology (in French)'),
    year: '2020',
    url: 'https://www.em-consulte.com/article/1368991/recommandations-du-cirtaci-sur-l-optimisation-de-l'
  },
  cirtaciVasc: {
    org: 'CIRTACI-SFR',
    title: t('Optimisation de l’injection en TDM : explorations vasculaires', 'Optimising contrast injection in CT: vascular studies (in French)'),
    year: '2020',
    url: 'https://www.em-consulte.com/article/1368992/recommandations-du-cirtaci-sur-l-optimisation-de-l'
  },
  lbw: {
    org: 'Korean J Radiol',
    title: t('Administration du contraste en TDM : dose selon la masse maigre', 'Contrast administration in CT: dosing by lean body weight'),
    year: '2025',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11865897/'
  },
  nrd: {
    org: 'ASNR',
    title: t('Niveaux de référence diagnostiques en scanographie (décision 2019-DC-0667)', 'French diagnostic reference levels for CT (decision 2019-DC-0667)'),
    year: '2019',
    url: 'https://nrd.asnr.fr/nrd-en-scanographie'
  },
  cardiac: {
    org: 'Cardiovasc Diagn Ther',
    title: t('Protocoles d’injection et d’acquisition en scanner cardiaque', 'Contrast injection and acquisition protocols in cardiac CT'),
    year: '2017',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5716940/'
  },
  aapmHead: { org: 'AAPM', title: t('TDM du crâne de l’adulte', 'Adult routine head CT'), year: '2016', url: AAPM + 'AdultRoutineHeadCT.pdf' },
  aapmPerfusion: { org: 'AAPM', title: t('Perfusion cérébrale de l’adulte', 'Adult brain perfusion CT'), year: '2016', url: AAPM + 'AdultBrainPerfusionCT.pdf' },
  aapmChest: { org: 'AAPM', title: t('TDM du thorax de l’adulte', 'Adult routine chest CT'), year: '2016', url: AAPM + 'AdultRoutineChestCT.pdf' },
  aapmScreening: { org: 'AAPM', title: t('Dépistage du cancer du poumon', 'Lung cancer screening CT'), year: '2023', url: AAPM + 'LungCancerScreeningCT.pdf' },
  aapmAbdomen: { org: 'AAPM', title: t('TDM abdomen-pelvis de l’adulte', 'Adult abdomen/pelvis CT'), year: '2015', url: AAPM + 'AdultAbdomenPelvisCT.pdf' },
  aapmCap: { org: 'AAPM', title: t('TDM thorax-abdomen-pelvis de l’adulte', 'Adult chest-abdomen-pelvis CT'), year: '2014', url: AAPM + 'AdultRoutineChestAbdomenPelvisCT.pdf' },
  aapmLiver: { org: 'AAPM', title: t('TDM multiphasique du foie', 'Adult multiphasic liver CT'), year: '2025', url: AAPM + 'Adult_Tri-phasic_Liver_HCC_AAPM_format_Clean.pdf' },
  aapmColon: { org: 'AAPM', title: t('Coloscanner', 'Adult CT colonography'), year: '2017', url: AAPM + 'AdultCTColonography.pdf' },
  aapmChildHead: { org: 'AAPM', title: t('TDM du crâne de l’enfant', 'Paediatric routine head CT'), year: '2015', url: AAPM + 'PediatricRoutineHeadCT.pdf' },
  aapmChildChest: { org: 'AAPM', title: t('TDM du thorax de l’enfant', 'Paediatric routine chest CT'), year: '2017', url: AAPM + 'PediatricRoutineChestCT.pdf' },
  aapmChildAbdomen: { org: 'AAPM', title: t('TDM abdomen-pelvis de l’enfant', 'Paediatric abdomen/pelvis CT'), year: '2017', url: AAPM + 'PediatricRoutineAbdomenPelvisCT.pdf' },
  dartmouth: {
    org: 'Dartmouth Health',
    title: t('Protocoles TDM du corps (hôpital universitaire, États-Unis)', 'Body CT protocols (university hospital, USA)'),
    year: '2026',
    url: 'https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2026/07/Body-CT-Protocols.pdf'
  },
  utsw: {
    org: 'UT Southwestern',
    title: t('Protocoles TDM (hôpital universitaire, États-Unis)', 'CT protocols (university hospital, USA)'),
    year: '2020–2025',
    url: 'https://www.utsouthwestern.edu/departments/radiology/protocols/ct.html'
  }
};
