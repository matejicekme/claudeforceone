import { existsSync, readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { beforeAll, describe, expect, it } from 'vitest'
import { App } from '../src/App.tsx'
import { deroule, estSticker, gestes, piecesEtape, pieces } from '../src/atelier/deroule.ts'
import { vues } from '../src/atelier/vues.ts'
import { phases, titresSecurite } from '../src/data/notice.ts'
import { fichiers, pages } from '../src/data/fichiers.ts'
import { github, projet } from '../src/data/projet.ts'
import { versions } from '../src/data/versions.ts'
import { ecartDe } from '../src/maquette/eclate.ts'
import { decouperLiens, phrases } from '../src/lib/texte.ts'

interface Source {
  before: { title: string; note: string }[]
  steps: { title: string; note: string }[]
  tools: string[]
  buy: { name: string; note?: string; count?: number }[]
}

// Le test part du fichier d'origine, pas de src/data/notice.json : un import oublié se voit.
const source = JSON.parse(readFileSync('source/notice_build_it.json', 'utf8')) as Source

let page: Document

beforeAll(() => {
  page = new DOMParser().parseFromString(renderToString(<App />), 'text/html')
})

const texte = (element: Element | null | undefined) => element?.textContent ?? ''

describe('notice', () => {
  it('affiche toutes les étapes, dans l’ordre et mot pour mot', () => {
    expect(source.steps.length).toBeGreaterThan(0)
    source.steps.forEach(({ title, note }, index) => {
      const fiche = page.getElementById(`etape-${index + 1}`)
      expect(texte(fiche?.querySelector('h4'))).toBe(title)
      expect(texte(fiche?.querySelector('p'))).toBe(note)
    })
  })

  it('affiche toute la préparation mot pour mot', () => {
    source.before.forEach(({ title, note }, index) => {
      const fiche = page.getElementById(`preparation-${index + 1}`)
      expect(texte(fiche?.querySelector('h4'))).toBe(title)
      expect(texte(fiche?.querySelector('p'))).toBe(note)
    })
  })

  it('affiche tous les outils', () => {
    const outils = [...page.querySelectorAll('.outils li')].map(texte)
    expect(outils).toEqual(source.tools)
  })

  it('ne signale en sécurité que des fiches qui existent', () => {
    const titres = [...source.before, ...source.steps].map(({ title }) => title)
    for (const titre of titresSecurite) expect(titres).toContain(titre)
    expect(page.querySelectorAll('.etiquette')).toHaveLength(titresSecurite.length)
  })

  it('range chaque étape dans une phase et une seule', () => {
    const rangees = phases.flatMap(({ de, a }) => Array.from({ length: a - de + 1 }, (_, i) => de + i))
    expect(rangees).toEqual(source.steps.map((_, index) => index + 1))
  })
})

describe('animations', () => {
  it('ont un geste et un point de vue pour chaque étape', () => {
    expect(gestes).toHaveLength(source.steps.length)
    expect(Object.keys(vues)).toEqual(source.steps.map(({ title }) => title))
  })

  it('ne citent que des pièces du modèle, et les posent toutes', () => {
    const connues = new Set(pieces.map(({ id }) => id))
    const citees = gestes.flatMap(({ poses, montre = [] }) => [...poses.flatMap((p) => [...p.pieces, p.sur]), ...montre])
    for (const id of citees) expect(connues, id).toContain(id)
    expect(deroule.at(-1)?.montees.size).toBe(pieces.length)
  })

  it('affichent les pièces de l’étape', () => {
    expect(piecesEtape(2)).toEqual(['Anneau écrous moteur'])
  })
})

describe('vue éclatée', () => {
  const boites = pieces
    .filter(({ id }) => !estSticker(id))
    .map(({ id, origine, taille }) => {
      const ecart = ecartDe(id)
      if (!ecart) throw new Error(`Pièce sans place dans l’éclaté : ${id}`)
      const min = origine.map((valeur, axe) => valeur + ecart[axe])
      return { id, min, max: min.map((valeur, axe) => valeur + taille[axe]) }
    })

  it('place chaque pièce, sans que deux pièces se chevauchent', () => {
    const chevauchements = boites.flatMap((a, rang) =>
      boites
        .slice(rang + 1)
        .filter((b) => [0, 1, 2].every((axe) => Math.min(a.max[axe], b.max[axe]) > Math.max(a.min[axe], b.min[axe])))
        .map((b) => `${a.id} et ${b.id}`),
    )
    expect(chevauchements).toEqual([])
  })
})

describe('achats', () => {
  it('affiche chaque article une fois, avec sa note et ses liens', () => {
    const lignes = [...page.querySelectorAll('.groupe:not(.complements) li')]
    expect(lignes).toHaveLength(source.buy.length)

    for (const { name, note = '' } of source.buy) {
      const trouvees = lignes.filter((ligne) => texte(ligne.querySelector('label')) === name)
      expect(trouvees, name).toHaveLength(1)

      const paragraphe = trouvees[0].querySelector('p')
      const attendu = decouperLiens(note)
      expect(texte(paragraphe), name).toBe(attendu.map((f) => (f.type === 'lien' ? f.site : f.valeur)).join(''))

      const liens = [...trouvees[0].querySelectorAll('a')].map((lien) => lien.getAttribute('href'))
      const urls = (note.match(/https?:\/\/\S+/g) ?? []).map((url) => url.replace(/\.$/, ''))
      expect(liens, name).toEqual(urls)
    }
  })

  it('affiche chaque quantité connue de la source', () => {
    for (const { name, count } of source.buy) {
      if (!count) continue
      const ligne = [...page.querySelectorAll('.groupe li')].find((li) => texte(li.querySelector('label')) === name)
      const attendue = name === 'Goupilles bêta de rechange' ? '4 en tout' : String(count)
      expect(texte(ligne?.querySelector('.quantite')), name).toContain(attendue)
    }
  })
})

describe('notes de version', () => {
  it('sont datées, de la plus récente à la plus ancienne, une seule fois par jour', () => {
    const dates = versions.map(({ date }) => date)
    for (const date of dates) expect(new Date(date).toISOString().slice(0, 10)).toBe(date)
    expect(dates).toEqual([...new Set(dates)].sort().reverse())
  })

  it('affichent chaque changement sous sa date', () => {
    const jours = [...page.querySelectorAll('#versions time')]
    expect(jours.map((jour) => jour.getAttribute('datetime'))).toEqual(versions.map(({ date }) => date))
    versions.forEach(({ changements }, rang) => {
      const titres = [...(jours[rang].closest('li')?.querySelectorAll('h4') ?? [])].map(texte)
      expect(titres).toEqual(changements.map(({ titre }) => titre))
    })
  })
})

describe('page', () => {
  it('n’a ni identifiant en double, ni ancre cassée', () => {
    const ids = [...page.querySelectorAll('[id]')].map(({ id }) => id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const lien of page.querySelectorAll('a[href^="#"]')) {
      expect(ids).toContain(lien.getAttribute('href')?.slice(1))
    }
  })

  it('renvoie vers GitHub, le manuel et le modèle 3D, et vers des fichiers qui existent dans le dépôt', () => {
    const liens = [...page.querySelectorAll('a')].map((lien) => lien.getAttribute('href'))
    for (const url of [...Object.values(github), projet.manuel, projet.modele3d]) expect(liens).toContain(url)
    for (const chemin of Object.values(fichiers)) expect(existsSync(`../${chemin}`), chemin).toBe(true)
    for (const { modele } of Object.values(pages)) expect(existsSync(modele), modele).toBe(true)
  })

  it('dit que l’avion n’a pas volé et n’est pas affilié', () => {
    const contenu = texte(page.body)
    expect(contenu).toContain('Ni imprimé, ni testé en vol')
    expect(contenu).toContain('personne qualifiée')
    expect(contenu).toContain('non affilié à Anthropic')
    expect(contenu).not.toContain(String.fromCharCode(0x2014))
  })
})

describe.each([
  ['index.html', 'étapes'],
  ['en/index.html', 'steps'],
])('partage social de %s', (fichier, etapes) => {
  const tete = new DOMParser().parseFromString(readFileSync(fichier, 'utf8'), 'text/html')
  const balise = (nom: string) => tete.querySelector(`meta[property="${nom}"]`)?.getAttribute('content') ?? ''

  it('pointe vers une image qui existe, aux dimensions annoncées', () => {
    const adresse = new URL(balise('og:image'))
    expect(adresse.origin).toBe(new URL(balise('og:url')).origin)
    const image = readFileSync(`public${adresse.pathname}`)
    // Un PNG porte sa largeur et sa hauteur aux octets 16 et 20.
    expect(String(image.readUInt32BE(16))).toBe(balise('og:image:width'))
    expect(String(image.readUInt32BE(20))).toBe(balise('og:image:height'))
  })

  it('annonce le bon nombre d’étapes', () => {
    expect(balise('og:description')).toMatch(new RegExp(`\\b${source.steps.length} .*${etapes}`))
  })
})

describe('texte', () => {
  it('découpe les phrases sans perdre de caractère', () => {
    for (const { note } of source.steps) expect(phrases(note).join('')).toBe(note)
  })
})
