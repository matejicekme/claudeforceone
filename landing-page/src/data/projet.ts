import { fichiers, PAGE_MANUEL, PAGE_MODELE } from './fichiers.ts'

const depot = 'https://github.com/matejicekme/claudeforceone'

/** HEAD suit la branche par défaut du dépôt, quel que soit son nom. */
const surGithub = (type: 'tree' | 'blob', chemin: string) => `${depot}/${type}/HEAD/${chemin}`

export const github = {
  depot,
  modeles3mf: surGithub('tree', fichiers.modeles3mf),
  noticeImpression: surGithub('blob', fichiers.noticeImpression),
} as const

/** La version en un seul fichier voyage seule : ses liens doivent mener au site publié. */
const site = import.meta.env.MODE === 'autonome' ? 'https://www.claudeforceone.com/' : './'

export const projet = {
  manuel: `${site}${PAGE_MANUEL}`,
  modele3d: `${site}${PAGE_MODELE}`,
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
