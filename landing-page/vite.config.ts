import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { defineConfig } from 'vitest/config'
import { fichiers, pages } from './src/data/fichiers.ts'
import { traduireManuel } from './src/langue/manuel.ts'

const lireTexte = (chemin: string) => readFileSync(chemin, 'utf8')

/** Publie le manuel dans les deux langues : la seule copie à tenir à jour reste celle du dossier instructions/. */
function publierManuel(): Plugin {
  const enFrancais = () => lireTexte(`../${fichiers.manuel}`)
  const enAnglais = () =>
    traduireManuel(
      enFrancais(),
      JSON.parse(lireTexte('src/langue/en.json')) as Record<string, string>,
      JSON.parse(lireTexte('src/langue/manuel-en.json')) as string[][],
    )
  const versions = [
    { page: pages.fr.manuel, lire: enFrancais },
    { page: pages.en.manuel, lire: enAnglais },
  ]
  return {
    name: 'publier-manuel',
    configureServer(serveur) {
      for (const { page, lire } of versions) {
        serveur.middlewares.use(`/${page}`, (_, reponse) => {
          reponse.setHeader('Content-Type', 'text/html; charset=utf-8')
          reponse.end(lire())
        })
      }
    },
    generateBundle() {
      for (const { page, lire } of versions) this.emitFile({ type: 'asset', fileName: page, source: lire() })
    },
  }
}

// `--mode autonome` produit un seul fichier HTML, lisible hors ligne à l'atelier.
export default defineConfig(({ mode }) => {
  const autonome = mode === 'autonome'
  return {
    base: './',
    plugins: [react(), autonome ? viteSingleFile() : publierManuel()],
    build: {
      outDir: autonome ? 'dist-autonome' : 'dist',
      rolldownOptions: autonome ? {} : { input: ['index.html', pages.fr.modele, 'en/index.html', pages.en.modele] },
    },
    test: { environment: 'jsdom', include: ['tests/**/*.test.tsx'] },
  }
})
