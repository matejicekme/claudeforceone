/** Chemins depuis la racine du dépôt. Le test vérifie qu'ils existent. */
export const fichiers = {
  modeles3mf: '3MF',
  noticeImpression: '3MF/LIRE_EN_PREMIER_Notice_impression.pdf',
  manuel: 'instructions/Claude_Force_ONE_manuel_de_montage.html',
} as const

/** Pages publiées à côté de l'accueil, voir vite.config.ts. */
export const PAGE_MANUEL = 'manuel-de-montage.html'
export const PAGE_MODELE = 'modele-3d.html'
