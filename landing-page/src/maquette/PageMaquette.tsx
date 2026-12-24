import { useEffect, useRef, useState } from 'react'
import urlPieces from '../assets/modele/pieces.bin?url'
import { autreLangue } from '../data/projet.ts'
import { t } from '../langue/langue.ts'
import type { Maquette } from './maquette.ts'

const mouvementReduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function PageMaquette() {
  const toile = useRef<HTMLCanvasElement>(null)
  const [maquette, setMaquette] = useState<Maquette | null>(null)
  const [indisponible, setIndisponible] = useState(false)
  const [eclatee, setEclatee] = useState(false)
  const [piece, setPiece] = useState('')

  useEffect(() => {
    let abandonne = false
    let creee: Maquette | null = null

    const charger = async () => {
      const [{ Maquette }, { chargerGeometrie }] = await Promise.all([
        import('./maquette.ts'),
        import('../atelier/geometrie.ts'),
      ])
      const tampon = await chargerGeometrie(urlPieces)
      if (abandonne || !toile.current) return
      creee = new Maquette(toile.current, tampon, setPiece, mouvementReduit())
      setMaquette(creee)
    }
    charger().catch((erreur: unknown) => {
      console.warn('Modèle 3D indisponible.', erreur)
      if (!abandonne) setIndisponible(true)
    })

    return () => {
      abandonne = true
      creee?.detruire()
    }
  }, [])

  const basculer = () => {
    setEclatee(!eclatee)
    maquette?.eclater(!eclatee)
  }

  return (
    <div className="maquette">
      <header>
        <a href="./">{t('Retour au site')}</a>
        <h1>{t('Claude Force ONE en 3D')}</h1>
        <a href={autreLangue.modele3d} hrefLang={autreLangue.code} lang={autreLangue.code}>
          {autreLangue.nom}
        </a>
      </header>
      <main>
        <canvas
          ref={toile}
          role="img"
          aria-label={t(eclatee ? 'Vue éclatée de l’avion : toutes les pièces écartées' : 'Avion assemblé, en 3D')}
        />
        {!maquette && (
          <p className="maquette-attente" role="status">
            {t(indisponible ? 'Le modèle 3D ne peut pas s’afficher sur cet appareil.' : 'Chargement du modèle 3D…')}
          </p>
        )}
        <p className="maquette-piece" role="status">
          {piece}
        </p>
      </main>
      <footer>
        <div className="maquette-commandes" inert={!maquette}>
          <button type="button" className="bouton maquette-bascule" onClick={basculer}>
            {t(eclatee ? 'Vue assemblée' : 'Vue éclatée')}
          </button>
          <button type="button" className="bouton discret" onClick={() => maquette?.recadrer()}>
            {t('Recadrer')}
          </button>
        </div>
        <p>{t('Glissez pour tourner, zoomez, touchez une pièce pour voir son nom.')}</p>
      </footer>
    </div>
  )
}
