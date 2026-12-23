const depot = 'https://github.com/matejicekme/claudeforceone'

/** Chemins depuis la racine du dépôt. Le test vérifie qu'ils existent. */
export const fichiers = {
  modeles3mf: '3MF',
  noticeImpression: '3MF/LIRE_EN_PREMIER_Notice_impression.pdf',
  manuel: 'instructions/Claude_Force_ONE_manuel_de_montage.html',
} as const

/** HEAD suit la branche par défaut du dépôt, quel que soit son nom. */
const surGithub = (type: 'tree' | 'blob', chemin: string) => `${depot}/${type}/HEAD/${chemin}`

export const github = {
  depot,
  modeles3mf: surGithub('tree', fichiers.modeles3mf),
  noticeImpression: surGithub('blob', fichiers.noticeImpression),
  manuel: surGithub('blob', fichiers.manuel),
} as const

export const projet = {
  modele3d: 'https://claude.ai/artifact/XmQM22rkzSawv4iakAh7u3',
  etat: 'Ni imprimé, ni testé en vol au 23 décembre 2026.',
} as const

export const sections = [
  { id: 'demarche', titre: 'Démarche' },
  { id: 'chiffres', titre: 'Chiffres' },
  { id: 'fabrication', titre: 'Fabrication' },
  { id: 'pieces', titre: 'Pièces' },
  { id: 'notice', titre: 'Notice' },
  { id: 'decoration', titre: 'Décoration' },
] as const
