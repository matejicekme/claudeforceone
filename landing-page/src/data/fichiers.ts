/** Chemins depuis la racine du dépôt. Le test vérifie qu'ils existent. */
export const fichiers = {
  modeles3mf: '3MF',
  calibration: '3MF/0_Calibration_PLA_Aero',
  noticeImpression: '3MF/LIRE_EN_PREMIER_Notice_impression.pdf',
  manuel: 'instructions/Claude_Force_ONE_manuel_de_montage.html',
} as const

/** Pages publiées, dans chaque langue, voir vite.config.ts. */
export const pages = {
  fr: { accueil: '', modele: 'modele-3d.html', manuel: 'manuel-de-montage.html' },
  en: { accueil: 'en/', modele: 'en/3d-model.html', manuel: 'en/assembly-manual.html' },
} as const
