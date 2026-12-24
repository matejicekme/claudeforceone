import { notice } from '../data/notice.ts'
import { t } from '../langue/langue.ts'
import gestesBruts from './gestes.json'
import indexBrut from './pieces.json'
import type { EtapeAnimee, Geste, PieceIndexee, Temps, Vue } from './types.ts'
import { vues } from './vues.ts'

export const gestes: readonly Geste[] = gestesBruts
export const pieces: readonly PieceIndexee[] = indexBrut

const parId = new Map(pieces.map((piece) => [piece.id, piece]))

export const estSticker = (id: string) => id.startsWith('st_')
export const titreEtape = (numero: number) => notice.etapes[numero - 1].titre
export const vueEtape = (numero: number): Vue => vues[titreEtape(numero)] ?? { cameras: { 0: [0.6, -0.7, 0.4] } }

const numeroDe = (titre: string) => notice.etapes.findIndex((etape) => etape.titre === titre) + 1
/** Étapes animées à part : elles ne posent aucune pièce. */
export const ETAPE_GOUVERNES = numeroDe('Tester les gouvernes, hélice démontée')
export const ETAPE_OUVERTURE = numeroDe("S'entraîner à ouvrir en urgence")
export const ETAPE_AILES = numeroDe('Monter les ailes')

/** Suit l'assemblage d'étape en étape : ce qui est fixé ensemble bouge ensemble. */
function derouler(): EtapeAnimee[] {
  const ensembles = new Map<string, Set<string>>()
  const montees = new Set<string>()
  const ensembleDe = (id: string) => ensembles.get(id) ?? new Set([id])

  return gestes.map(({ poses }, index) => {
    const cameras = vueEtape(index + 1).cameras
    const temps: Temps[] = []

    poses.forEach(({ pieces: ajout, sur, depuis, glisse = [0, 0, 0], action }, rang) => {
      const mobiles = new Set(ajout.flatMap((id) => [...ensembleDe(id)]))
      const base = new Set(ensembleDe(sur))
      const dernier = temps.at(-1)

      const memeSerie =
        dernier && estSticker(ajout[0]) && estSticker(dernier.ajout[0]) && dernier.depuis === depuis && !(rang in cameras)
      if (memeSerie) {
        dernier.ajout.push(...ajout)
        dernier.support.add(sur)
        mobiles.forEach((id) => dernier.mobiles.add(id))
        base.forEach((id) => dernier.base.add(id))
      } else {
        temps.push({ rang, ajout: [...ajout], mobiles, support: new Set([sur]), base, depuis, glisse, action })
      }

      const ensemble = new Set([...mobiles, ...base])
      ensemble.forEach((id) => {
        ensembles.set(id, ensemble)
        montees.add(id)
      })
    })

    return { temps, montees: new Set(montees), ensembles: new Map(ensembles) }
  })
}

export const deroule: readonly EtapeAnimee[] = derouler()

/** Noms lisibles, regroupés : « Vis à œil (× 2) ». Les stickers comptent pour un. */
export function nommer(ids: Iterable<string>): string[] {
  const compte = new Map<string, number>()
  let stickers = false
  for (const id of ids) {
    if (estSticker(id)) stickers = true
    else {
      const nom = t(parId.get(id)?.nom ?? id)
      compte.set(nom, (compte.get(nom) ?? 0) + 1)
    }
  }
  const noms = [...compte].map(([nom, nombre]) => (nombre > 1 ? `${nom} (× ${nombre})` : nom))
  return stickers ? [...noms, t('Stickers de la zone')] : noms
}

export function piecesEtape(numero: number): string[] {
  const { poses, montre = [] } = gestes[numero - 1]
  return nommer(poses.length ? poses.flatMap((pose) => pose.pieces) : montre)
}

const ACTIONS: Readonly<Record<string, string>> = { glue: 'Coller', screw: 'Visser', press: 'Emmancher' }
const COTES: Readonly<Record<string, string>> = {
  '-y': 'par l’avant',
  '+y': 'par l’arrière',
  '+x': 'par la gauche',
  '-x': 'par la droite',
  '+z': 'par le dessus',
  '-z': 'par le dessous',
}

export function decrire({ ajout, support, depuis, action }: Temps): string {
  const quoi = nommer(ajout)
  const objet = quoi.length > 2 ? t('{nombre} pièces', { nombre: quoi.length }) : quoi.join(t(' et '))
  return t('{action} : {objet}, {cote}, sur {support}', {
    action: t(ACTIONS[action ?? ''] ?? 'Poser'),
    objet,
    cote: t(COTES[depuis]),
    support: nommer(support).join(t(' et ')),
  })
}
