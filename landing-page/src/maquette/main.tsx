import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../styles/base.css'
import '../styles/maquette.css'
import { PageMaquette } from './PageMaquette.tsx'

const racine = document.getElementById('root')
if (!racine) throw new Error('Élément #root introuvable')

createRoot(racine).render(
  <StrictMode>
    <PageMaquette />
  </StrictMode>,
)
