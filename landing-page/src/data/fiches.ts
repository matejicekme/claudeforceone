import { piecesEtape } from '../atelier/deroule.ts'
import { t } from '../langue/langue.ts'
import { slug } from '../lib/texte.ts'
import { notice, phases, titresSecurite } from './notice.ts'
import type { Etape } from './types.ts'

export interface Fiche extends Etape {
  id: string
  ancre: string
  numero: number
  securite: boolean
  pieces: string[]
}

const versFiche = (genre: 'preparation' | 'etape') => (etape: Etape, index: number): Fiche => ({
  titre: t(etape.titre),
  texte: t(etape.texte),
  id: `${genre}-${slug(etape.titre)}`,
  ancre: `${genre}-${index + 1}`,
  numero: index + 1,
  securite: titresSecurite.includes(etape.titre),
  pieces: genre === 'etape' ? piecesEtape(index + 1) : [],
})

export const preparation = notice.preparation.map(versFiche('preparation'))
export const etapes = notice.etapes.map(versFiche('etape'))
export const chapitres = phases.map((phase) => ({ ...phase, fiches: etapes.slice(phase.de - 1, phase.a) }))
