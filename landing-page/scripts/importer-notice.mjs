// Regénère src/data/notice.json depuis l'export du modèle 3D.
// Les champs techniques (moves, show, wires) pilotent l'animation 3D : ils vont dans src/atelier/gestes.json.
import { readFile, writeFile } from 'node:fs/promises'

const racine = new URL('../', import.meta.url)
const source = JSON.parse(await readFile(new URL('source/notice_build_it.json', racine), 'utf8'))

const etape = ({ title, note }) => ({ titre: title, texte: note ?? '' })
const achat = ({ name, note, count }) => ({
  nom: name,
  ...(note && { note }),
  ...(count && { quantite: count }),
})

const notice = {
  preparation: source.before.map(etape),
  etapes: source.steps.map(etape),
  outils: source.tools,
  achats: source.buy.map(achat),
}

await writeFile(new URL('src/data/notice.json', racine), `${JSON.stringify(notice, null, 2)}\n`)
console.log(
  `${notice.preparation.length} préparations, ${notice.etapes.length} étapes, ` +
    `${notice.outils.length} outils, ${notice.achats.length} achats`,
)

const liste = (valeur) => [valeur].flat()
const gestes = source.steps.map(({ moves = [], show, wires }) => ({
  poses: moves.map(({ add, on, from, glue, by, slide }) => ({
    pieces: liste(add),
    sur: on,
    depuis: from,
    ...((glue || by) && { action: glue ? 'glue' : by }),
    ...(slide && { glisse: slide }),
  })),
  ...(show && { montre: show }),
  ...(wires && {
    fils: wires.map(({ color, d, from, to, via }) => ({
      couleurs: liste(color),
      diametre: d,
      // Une extrémité peut nommer sa pièce avant ses coordonnées : seules celles-ci servent.
      de: from.map((point) => point.slice(-3)),
      vers: to.map((point) => point.slice(-3)),
      ...(via && { par: via.map((point) => point.slice(-3)) }),
    })),
  }),
}))
await writeFile(
  new URL('src/atelier/gestes.json', racine),
  `[\n${gestes.map((geste) => JSON.stringify(geste)).join(',\n')}\n]\n`,
)
