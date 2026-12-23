import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { defineConfig } from 'vitest/config'

// `--mode autonome` produit un seul fichier HTML, lisible hors ligne à l'atelier.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), ...(mode === 'autonome' ? [viteSingleFile()] : [])],
  build: { outDir: mode === 'autonome' ? 'dist-autonome' : 'dist' },
  test: { environment: 'jsdom', include: ['tests/**/*.test.tsx'] },
}))
