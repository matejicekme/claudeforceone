import { BufferAttribute, BufferGeometry } from 'three'
import type { PieceIndexee, Triplet } from './types.ts'

/** Télécharge et décompresse pieces.bin (gzip). */
export async function chargerGeometrie(url: string): Promise<ArrayBuffer> {
  let flux: ReadableStream<Uint8Array<ArrayBuffer>> | null
  if (url.startsWith('data:')) {
    const octets = Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0))
    flux = new Blob([octets]).stream()
  } else {
    const reponse = await fetch(url)
    if (!reponse.ok) throw new Error(`Pièces introuvables (${reponse.status})`)
    flux = reponse.body
  }
  if (!flux) throw new Error('Pièces illisibles')
  return new Response(flux.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}

/** Positions sur 16 bits, relatives à la boîte de la pièce, en millimètres. */
function positions(tampon: ArrayBuffer, [debut, nombre]: Triplet, { origine, taille }: PieceIndexee) {
  const brutes = new Uint16Array(tampon, debut, nombre * 4)
  const valeurs = new Float32Array(nombre * 3)
  for (let i = 0; i < nombre; i++) {
    for (let axe = 0; axe < 3; axe++) {
      valeurs[i * 3 + axe] = origine[axe] + (brutes[i * 4 + axe] / 65535) * taille[axe]
    }
  }
  return new BufferAttribute(valeurs, 3)
}

export function lireSurface(tampon: ArrayBuffer, piece: PieceIndexee): BufferGeometry {
  const nombre = piece.sommets[1]
  const brutes = new Int8Array(tampon, piece.normales, nombre * 4)
  const normales = new Int8Array(nombre * 3)
  for (let i = 0; i < nombre; i++) {
    for (let axe = 0; axe < 3; axe++) normales[i * 3 + axe] = brutes[i * 4 + axe]
  }
  const [debut, taille, octets] = piece.indices
  const geometrie = new BufferGeometry()
  geometrie.setAttribute('position', positions(tampon, piece.sommets, piece))
  geometrie.setAttribute('normal', new BufferAttribute(normales, 3, true))
  geometrie.setIndex(
    new BufferAttribute(octets === 2 ? new Uint16Array(tampon, debut, taille) : new Uint32Array(tampon, debut, taille), 1),
  )
  return geometrie
}

export function lireAretes(tampon: ArrayBuffer, piece: PieceIndexee): BufferGeometry | null {
  if (!piece.aretes[1]) return null
  return new BufferGeometry().setAttribute('position', positions(tampon, piece.aretes, piece))
}
