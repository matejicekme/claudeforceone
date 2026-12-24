import { useEffect, useRef, useState } from 'react'
import urlPieces from '../assets/modele/pieces.bin?url'
import type { EtatLecteur, LecteurMontage } from '../atelier/lecteur.ts'
import { t } from '../langue/langue.ts'

const VITESSES = [
  { valeur: 0.5, libelle: 'Lent' },
  { valeur: 1, libelle: 'Normal' },
  { valeur: 2, libelle: 'Rapide' },
]

const mouvementReduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Animation 3D d'une étape. Le modèle n'est chargé qu'à l'approche de la section. */
export function AnimationEtape({ numero, titre }: { numero: number; titre: string }) {
  const cadre = useRef<HTMLDivElement>(null)
  const toile = useRef<HTMLCanvasElement>(null)
  const curseur = useRef<HTMLInputElement>(null)
  const [lecteur, setLecteur] = useState<LecteurMontage | null>(null)
  const [indisponible, setIndisponible] = useState(false)
  const [lecture, setLecture] = useState(false)
  const [finie, setFinie] = useState(false)
  const [geste, setGeste] = useState('')
  const [animee, setAnimee] = useState(true)
  const [transparence, setTransparence] = useState(false)
  const [vitesse, setVitesse] = useState(1)
  const [fils, setFils] = useState(false)

  useEffect(() => {
    if (!cadre.current) return
    let abandonne = false
    let cree: LecteurMontage | null = null

    const suivre = ({ lecture, avancement, geste }: EtatLecteur) => {
      setLecture(lecture)
      setFinie(avancement >= 1)
      setGeste(geste)
      if (curseur.current) curseur.current.value = String(Math.round(avancement * 1000))
    }

    const charger = async () => {
      const [{ LecteurMontage }, { chargerGeometrie }] = await Promise.all([
        import('../atelier/lecteur.ts'),
        import('../atelier/geometrie.ts'),
      ])
      const tampon = await chargerGeometrie(urlPieces)
      if (abandonne || !toile.current) return
      cree = new LecteurMontage(toile.current, tampon, suivre, mouvementReduit())
      setLecteur(cree)
    }

    const approche = new IntersectionObserver(
      ([entree]) => {
        if (!entree.isIntersecting) return
        approche.disconnect()
        charger().catch((erreur: unknown) => {
          console.warn('Animations de montage indisponibles.', erreur)
          if (!abandonne) setIndisponible(true)
        })
      },
      { rootMargin: '800px' },
    )
    approche.observe(cadre.current)

    return () => {
      abandonne = true
      approche.disconnect()
      cree?.detruire()
    }
  }, [])

  useEffect(() => {
    if (!lecteur) return
    let abandonne = false
    lecteur.ouvrir(numero, true)
    void import('../atelier/lecteur.ts').then(({ montreFils }) => {
      if (abandonne) return
      setFils(montreFils(numero))
      setAnimee(lecteur.anime)
      setTransparence(lecteur.transparence)
    })
    return () => {
      abandonne = true
    }
  }, [lecteur, numero])

  if (indisponible) {
    return (
      <p className="animation-absente">
        {t('L’animation 3D ne peut pas s’afficher sur cet appareil. Les consignes écrites restent complètes.')}
      </p>
    )
  }

  return (
    <div ref={cadre} className="animation">
      <canvas ref={toile} role="img" aria-label={t('Animation 3D : {titre}', { titre })} />
      {!lecteur && <p className="animation-attente">{t('Chargement du modèle 3D…')}</p>}
      <p className="animation-geste">
        {geste}
        {fils && <small>{t('Trajet des fils schématique')}</small>}
      </p>
      <div className="animation-commandes" inert={!lecteur}>
        {animee && (
          <>
            <button type="button" onClick={() => lecteur?.lire()}>
              {t(lecture ? 'Pause' : finie ? 'Rejouer' : 'Lire')}
            </button>
            <input
              ref={curseur}
              id="animation-avancement"
              type="range"
              min="0"
              max="1000"
              defaultValue="0"
              aria-label={t('Avancement de l’animation')}
              onChange={(e) => lecteur?.aller(Number(e.target.value) / 1000)}
            />
            <select
              id="animation-vitesse"
              aria-label={t('Vitesse')}
              value={vitesse}
              onChange={(e) => {
                const valeur = Number(e.target.value)
                setVitesse(valeur)
                lecteur?.reglerVitesse(valeur)
              }}
            >
              {VITESSES.map(({ valeur, libelle }) => (
                <option key={valeur} value={valeur}>
                  {t(libelle)}
                </option>
              ))}
            </select>
          </>
        )}
        <button
          type="button"
          className="secondaire"
          aria-pressed={transparence}
          onClick={() => {
            setTransparence(!transparence)
            lecteur?.rendreTransparent(!transparence)
          }}
        >
          {t('Voir à travers')}
        </button>
        <button type="button" className="secondaire" onClick={() => lecteur?.recadrer()}>
          {t('Recadrer')}
        </button>
      </div>
    </div>
  )
}
