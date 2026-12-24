import { existsSync, readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { beforeAll, describe, expect, it } from 'vitest'
import { fichiers, pages } from '../src/data/fichiers.ts'
import notice from '../src/data/notice.json'
import textes from '../src/langue/en.json'
import { parlerAnglais } from '../src/langue/langue.ts'
import { traduireManuel } from '../src/langue/manuel.ts'
import habillage from '../src/langue/manuel-en.json'

const dictionnaire: Readonly<Record<string, string>> = textes
const absents = new Set<string>()

/** Mots français courants, et lettres accentuées : aucun ne doit rester dans une page anglaise. */
const FRANCAIS = /[àâçéèêëîïôùûœ]|\b(?:le|les|des|du|une|avec|pour|dans|sur|et|vis(?!-express)|aile|pas)\b/i

/** Les nombres d'un texte, sans tenir compte de la virgule ou du point décimal. */
const nombres = (texte: string) =>
  (texte.replace(/(\d)\s(?=\d{3}\b)/g, '$1').match(/\d+(?:[.,]\d+)*/g) ?? []).map((n) => n.replaceAll(',', '.')).sort()
const adresses = (texte: string) => (texte.match(/https?:\/\/\S+/g) ?? []).sort()

const lisible = (racine: ParentNode) => {
  const morceaux: string[] = []
  const parcourir = (noeud: Node) => {
    if (noeud.nodeType === 3) morceaux.push(noeud.textContent ?? '')
    if (!(noeud instanceof Element)) return
    if (noeud.getAttribute('lang') === 'fr' || ['SCRIPT', 'STYLE'].includes(noeud.tagName)) return
    for (const nom of ['alt', 'aria-label', 'title', 'content']) morceaux.push(noeud.getAttribute(nom) ?? '')
    noeud.childNodes.forEach(parcourir)
  }
  racine.childNodes.forEach(parcourir)
  return morceaux.filter((morceau) => morceau.trim() !== '')
}

let page: Document
let modele: Document

beforeAll(async () => {
  parlerAnglais(dictionnaire, (texte) => absents.add(texte))
  const { App } = await import('../src/App.tsx')
  const { PageMaquette } = await import('../src/maquette/PageMaquette.tsx')
  page = new DOMParser().parseFromString(renderToString(<App />), 'text/html')
  modele = new DOMParser().parseFromString(renderToString(<PageMaquette />), 'text/html')
})

describe('dictionnaire', () => {
  it('garde les nombres et les liens de chaque texte', () => {
    for (const [francais, anglais] of Object.entries(dictionnaire)) {
      expect(nombres(anglais), francais).toEqual(nombres(francais))
      expect(adresses(anglais), francais).toEqual(adresses(francais))
    }
  })

  it('garde les repères de chaque texte', () => {
    const reperes = (texte: string) => (texte.match(/\{\w+\}/g) ?? []).sort()
    for (const [francais, anglais] of Object.entries(dictionnaire)) {
      expect(reperes(anglais), francais).toEqual(reperes(francais))
    }
  })

  it('traduit chaque texte passé à t() dans le code', () => {
    const sources = import.meta.glob<string>('../src/**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true })
    const cles = Object.values(sources).flatMap((source) => {
      const appels = source.match(/\bt\((?:[^()]|\([^()]*\))*\)/g) ?? []
      return appels.flatMap((appel) => [...appel.matchAll(/'([^'\n]*)'/g)].map(([, cle]) => cle))
    })
    expect(cles.length).toBeGreaterThan(80)
    expect(cles.filter((cle) => cle !== '' && !(cle in dictionnaire))).toEqual([])
  })
})

describe('pages anglaises', () => {
  it('ne laissent aucun texte sans traduction', async () => {
    const { decrire, deroule, pieces } = await import('../src/atelier/deroule.ts')
    const { t } = await import('../src/langue/langue.ts')
    pieces.forEach(({ nom }) => t(nom))
    const gestes = deroule.flatMap(({ temps }) => temps.map(decrire))
    expect([...absents]).toEqual([])
    expect(gestes.filter((geste) => FRANCAIS.test(geste))).toEqual([])
  })

  it('n’affichent plus de français', () => {
    expect(lisible(page.body).filter((texte) => FRANCAIS.test(texte))).toEqual([])
    expect(lisible(modele.body).filter((texte) => FRANCAIS.test(texte))).toEqual([])
  })

  it('affichent toutes les étapes, et gardent les cases cochées en français', () => {
    notice.etapes.forEach(({ titre }, index) => {
      expect(page.querySelector(`#etape-${index + 1} h4`)?.textContent).toBe(dictionnaire[titre])
    })
    expect(page.getElementById('fait-etape-couper-les-tubes-et-joncs-carbone')).not.toBeNull()
  })

  it('renvoient vers les pages anglaises, et vers le français par le menu', () => {
    const liens = [...page.querySelectorAll('a')].map((lien) => lien.getAttribute('href'))
    expect(liens).toContain(`../${pages.en.modele}`)
    expect(liens).toContain(`../${pages.en.manuel}`)
    expect(page.querySelector('.navigation a[lang="fr"]')?.getAttribute('href')).toBe('../')
    expect(modele.querySelector('a[lang="fr"]')?.getAttribute('href')).toBe(`../${pages.fr.modele}`)
  })

  it('ont une adresse déclarée dans les deux langues', () => {
    const site = 'https://www.claudeforceone.com/'
    for (const genre of ['accueil', 'modele'] as const) {
      for (const langue of ['fr', 'en'] as const) {
        const adresse = pages[langue][genre]
        const fichier = genre === 'accueil' ? `${adresse}index.html` : adresse
        expect(existsSync(fichier), fichier).toBe(true)
        const tete = new DOMParser().parseFromString(readFileSync(fichier, 'utf8'), 'text/html')
        const lien = (selecteur: string) => tete.querySelector(`link[${selecteur}]`)?.getAttribute('href')
        expect(tete.documentElement.lang).toBe(langue)
        expect(lien('rel="canonical"')).toBe(site + adresse)
        expect(lien('hreflang="fr"')).toBe(site + pages.fr[genre])
        expect(lien('hreflang="en"')).toBe(site + pages.en[genre])
        if (langue === 'en') expect(lisible(tete.head).filter((texte) => FRANCAIS.test(texte))).toEqual([])
      }
    }
  })
})

describe('manuel anglais', () => {
  const francais = readFileSync(`../${fichiers.manuel}`, 'utf8')

  it('ne laisse aucun texte français', () => {
    const anglais = traduireManuel(francais, dictionnaire, habillage)
    // Sans le modèle 3D ni les images, qui pèsent plusieurs mégaoctets.
    const allege = anglais.replace(/[A-Za-z0-9+/=]{300,}/g, '')
    const manuel = new DOMParser().parseFromString(allege, 'text/html')
    expect(lisible(manuel).filter((texte) => FRANCAIS.test(texte))).toEqual([])

    const donnees = JSON.parse(manuel.getElementById('donnees')?.textContent ?? '') as { steps: { title: string }[] }
    expect(donnees.steps.map(({ title }) => title)).toEqual(notice.etapes.map(({ titre }) => dictionnaire[titre]))

    // Le programme de la page écrit ses accents en \xE9 : seul le choix des phrases en garde.
    const programme = allege.slice(allege.lastIndexOf('<script>'))
    expect(programme.match(/["`][^"`]*\\x(?:C|E|F)[0-9A-F][^"`]*["`]/g) ?? []).toEqual([])
  })

  it('refuse un manuel dont un texte a changé', () => {
    const modifie = francais.replace('Couper les tubes et joncs carbone', 'Couper tous les tubes')
    expect(() => traduireManuel(modifie, dictionnaire, habillage)).toThrow('Couper tous les tubes')
  })
})
