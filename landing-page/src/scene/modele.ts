import { BufferAttribute, BufferGeometry, Vector3 } from 'three'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'

/** Le fichier est en quarts de millimètre. */
const PAR_METRE = 4000

export interface Piece {
  couleur: number
  geometrie: BufferGeometry
  /** Centre de la pièce dans le repère de l'avion : x envergure, y vers la queue, z vers le haut. */
  centre: Vector3
}

async function charger(url: string): Promise<ArrayBuffer> {
  // Version en un seul fichier : l'asset est une URI data:, que fetch() peut se voir interdire par une CSP.
  if (url.startsWith('data:')) {
    return Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer
  }
  const reponse = await fetch(url)
  if (!reponse.ok) throw new Error(`Modèle introuvable (${reponse.status})`)
  return reponse.arrayBuffer()
}

/** Lit le binaire produit par scripts/importer-modele.mjs déjà centré sur l'avion. */
export async function lireModele(url: string): Promise<Piece[]> {
  const tampon = await charger(url)
  const nombre = new Uint32Array(tampon, 0, 1)[0]
  const entete = new Uint32Array(tampon, 4, nombre * 3)
  let totalSommets = 0
  for (let i = 0; i < nombre; i++) totalSommets += entete[i * 3 + 1]

  let curseurPositions = 4 + nombre * 12
  let curseurIndices = curseurPositions + totalSommets * 6

  return Array.from({ length: nombre }, (_, i) => {
    const [couleur, sommets, coins] = entete.subarray(i * 3, i * 3 + 3)
    const brutes = new Int16Array(tampon, curseurPositions, sommets * 3)
    const indices = new Uint16Array(tampon, curseurIndices, coins)
    curseurPositions += sommets * 6
    curseurIndices += coins * 2

    const positions = Float32Array.from(brutes, (v) => v / PAR_METRE)
    const brute = new BufferGeometry()
    brute.setAttribute('position', new BufferAttribute(positions, 3))
    brute.setIndex(new BufferAttribute(indices, 1))
    const geometrie = toCreasedNormals(brute, 0.7)
    geometrie.computeBoundingBox()
    const centre = new Vector3()
    geometrie.boundingBox?.getCenter(centre)
    return { couleur, geometrie, centre }
  })
}
