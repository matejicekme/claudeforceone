// Extrait du manuel de montage (page HTML autonome) la géométrie des pièces et leur index.
// Usage : npm run manuel -- chemin/vers/manuel.html
import { readFile, writeFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'

const [chemin] = process.argv.slice(2)
if (!chemin) throw new Error('Indiquer le chemin du manuel : npm run manuel -- manuel.html')

const racine = new URL('../', import.meta.url)
const page = await readFile(chemin, 'utf8')
const bloc = (id) => {
  const debut = page.indexOf('>', page.indexOf(`<script id="${id}"`)) + 1
  if (debut === 0) throw new Error(`Bloc absent du manuel : ${id}`)
  return page.slice(debut, page.indexOf('</script>', debut)).trim()
}

const pieces = JSON.parse(bloc('donnees')).parts.map((p) => ({
  id: p.id,
  nom: p.n,
  couleur: p.c,
  origine: p.lo,
  taille: p.s,
  sommets: p.v,
  normales: p.N,
  indices: p.i,
  aretes: p.e,
}))
const geometrie = Buffer.from(bloc('modele'), 'base64')
const octets = gunzipSync(geometrie).length

await writeFile(new URL('src/atelier/pieces.json', racine), `[\n${pieces.map((p) => JSON.stringify(p)).join(',\n')}\n]\n`)
await writeFile(new URL('src/assets/modele/pieces.bin', racine), geometrie)
console.log(`${pieces.length} pièces, ${octets} octets, ${geometrie.length} compressés`)
