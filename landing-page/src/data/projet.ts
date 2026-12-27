import { langue } from '../langue/langue.ts'
import { fichiers, pages } from './fichiers.ts'

const depot = 'https://github.com/matejicekme/claudeforceone'

/** HEAD suit la branche par défaut du dépôt, quel que soit son nom. */
const surGithub = (type: 'tree' | 'blob', chemin: string) => `${depot}/${type}/HEAD/${chemin}`

export const github = {
  depot,
  historique: `${depot}/commits/HEAD`,
  modeles3mf: surGithub('tree', fichiers.modeles3mf),
  calibration: surGithub('tree', fichiers.calibration),
  noticeImpression: surGithub('blob', fichiers.noticeImpression),
} as const

/** Racine du site. La version en un seul fichier voyage seule : ses liens doivent mener au site publié. */
const site =
  import.meta.env.MODE === 'autonome' ? 'https://www.claudeforceone.com/' : langue === 'en' ? '../' : './'

export const projet = {
  manuel: `${site}${pages[langue].manuel}`,
  modele3d: `${site}${pages[langue].modele}`,
  etat: 'Ni imprimé, ni testé en vol au 27 décembre 2026.',
} as const

const autre = langue === 'en' ? 'fr' : 'en'

/** Les mêmes pages dans l'autre langue. */
export const autreLangue = {
  code: autre,
  nom: autre === 'en' ? 'English' : 'Français',
  accueil: `${site}${pages[autre].accueil}`,
  modele3d: `${site}${pages[autre].modele}`,
} as const

export const sections = [
  { id: 'demarche', titre: 'Démarche' },
  { id: 'chiffres', titre: 'Chiffres' },
  { id: 'fabrication', titre: 'Fabrication' },
  { id: 'pieces', titre: 'Pièces' },
  { id: 'notice', titre: 'Notice' },
  { id: 'decoration', titre: 'Décoration' },
  { id: 'versions', titre: 'Versions' },
] as const
