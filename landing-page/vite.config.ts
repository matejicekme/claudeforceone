import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { defineConfig } from 'vitest/config'
import { fichiers, PAGE_MANUEL, PAGE_MODELE } from './src/data/fichiers.ts'

/** Publie le manuel à côté du site : la seule copie à tenir à jour reste celle du dossier instructions/. */
function publierManuel(): Plugin {
  const lire = () => readFileSync(`../${fichiers.manuel}`)
  return {
    name: 'publier-manuel',
    configureServer(serveur) {
      serveur.middlewares.use(`/${PAGE_MANUEL}`, (_, reponse) => {
        reponse.setHeader('Content-Type', 'text/html; charset=utf-8')
        reponse.end(lire())
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: PAGE_MANUEL, source: lire() })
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
      rolldownOptions: autonome ? {} : { input: ['index.html', PAGE_MODELE] },
    },
    test: { environment: 'jsdom', include: ['tests/**/*.test.tsx'] },
  }
})
