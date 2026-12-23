// Convertit l'aperçu du modèle 3D (deltas en JSON) en binaire compact pour la scène de l'accueil.
// Format : nombre de pièces (u32), puis par pièce couleur (u32), sommets (u32), indices (u32),
// et enfin les positions (i16 x 3, en quarts de millimètre, autour du centre de l'avion) et les indices (u16) de toutes les pièces.
import { readFile, writeFile } from 'node:fs/promises'

const racine = new URL('../', import.meta.url)
const source = JSON.parse(await readFile(new URL('source/apercu_modele.json', racine), 'utf8'))

const cumuler = (deltas, pas) => {
  const valeurs = [...deltas]
  for (let i = pas; i < valeurs.length; i++) valeurs[i] += valeurs[i - pas]
  return valeurs
}

const pieces = source.flatMap(({ points, corners, copies }) => {
  const sommets = cumuler(points, 3)
  const indices = cumuler(corners, 1)
  return copies.map(({ color, matrix: m }) => {
    const positions = sommets.map((_, i) => {
      const [x, y, z] = sommets.slice(i - (i % 3), i - (i % 3) + 3)
      const axe = i % 3
      return m[axe] * x + m[4 + axe] * y + m[8 + axe] * z + m[12 + axe]
    })
    return { color, positions, indices }
  })
})

// L'unité de l'aperçu change à chaque export : l'envergure, toujours de 1600 mm, sert d'étalon.
const QUARTS_ENVERGURE = 1600 * 4
const COULEUR_CONE = 0xff5a47
const bornes = (valeurs, axe) => {
  let min = Infinity
  let max = -Infinity
  for (let i = axe; i < valeurs.length; i += 3) {
    min = Math.min(min, valeurs[i])
    max = Math.max(max, valeurs[i])
  }
  return { min, max, milieu: (min + max) / 2 }
}
const x = pieces.map((p) => bornes(p.positions, 0))
const envergure = { min: Math.min(...x.map((b) => b.min)), max: Math.max(...x.map((b) => b.max)) }
const echelle = QUARTS_ENVERGURE / (envergure.max - envergure.min)

// Le cône est la pièce corail la plus en avant (le nez pointe vers -y).
const cone = pieces
  .filter((p) => p.color === COULEUR_CONE)
  .sort((a, b) => bornes(a.positions, 1).min - bornes(b.positions, 1).min)[0]
if (!cone) throw new Error('Cône introuvable : la scène ne saurait plus où tourne l’hélice')
const origine = [
  (envergure.min + envergure.max) / 2,
  bornes(cone.positions, 1).min + (617 * 4) / echelle,
  bornes(cone.positions, 2).milieu,
]
for (const piece of pieces) {
  piece.positions = piece.positions.map((v, i) => Math.round((v - origine[i % 3]) * echelle))
}

const entete = new Uint32Array([pieces.length, ...pieces.flatMap((p) => [p.color, p.positions.length / 3, p.indices.length])])
const positions = new Int16Array(pieces.flatMap((p) => p.positions))
const indices = new Uint16Array(pieces.flatMap((p) => p.indices))
const sortie = Buffer.concat([entete, positions, indices].map((t) => Buffer.from(t.buffer)))
await writeFile(new URL('src/assets/modele/avion.bin', racine), sortie)
console.log(`${pieces.length} pièces, ${indices.length / 3} triangles, ${sortie.length} octets`)
