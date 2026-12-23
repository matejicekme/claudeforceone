import { useCallback, useEffect, useRef, useState } from 'react'
import urlModele from '../assets/modele/avion.bin?url'
import type { Revelation } from '../scene/revelation.ts'

/**
 * noir : la scène charge ou l'avion s'assemble dans le noir.
 * lumiere : le décor et les textes sont affichés, l'avion est en 3D.
 * image : pas de 3D (mouvement réduit, WebGL absent, erreur), l'image fixe est affichée.
 */
export type Acte = 'noir' | 'lumiere' | 'image'

const mouvementReduit = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

export function useRevelation() {
  const toile = useRef<HTMLCanvasElement>(null)
  const cadre = useRef<HTMLDivElement>(null)
  const course = useRef<HTMLElement>(null)
  const revelation = useRef<Revelation | null>(null)
  const [acte, setActe] = useState<Acte>(() => {
    if (mouvementReduit()) return 'image'
    // Arrivée par un lien vers une section : pas de film.
    return typeof location !== 'undefined' && location.hash ? 'lumiere' : 'noir'
  })
  const [film] = useState(acte === 'noir')
  const sans3d = acte === 'image'

  useEffect(() => {
    if (sans3d || !toile.current || !cadre.current || !course.current) return
    let abandonne = false
    const elements = { toile: toile.current, cadre: cadre.current, course: course.current }

    import('../scene/revelation.ts')
      .then(({ creerRevelation }) =>
        creerRevelation({ ...elements, urlModele, film, onLumiere: () => setActe('lumiere') }),
      )
      .then((creee) => {
        if (abandonne) creee.detruire()
        else revelation.current = creee
      })
      .catch((erreur: unknown) => {
        console.warn('Accueil en 3D indisponible, image fixe à la place.', erreur)
        if (!abandonne) setActe('image')
      })

    return () => {
      abandonne = true
      revelation.current?.detruire()
      revelation.current = null
    }
  }, [film, sans3d])

  // Appareil ou réseau trop lent : les textes n'attendent pas la fin du film.
  useEffect(() => {
    if (acte !== 'noir') return
    const minuteur = setTimeout(() => setActe('lumiere'), 8000)
    return () => clearTimeout(minuteur)
  }, [acte])

  const rejouer = useCallback(() => {
    if (!revelation.current) return
    course.current?.scrollIntoView({ behavior: 'instant' })
    setActe('noir')
    revelation.current.rejouer()
  }, [])

  return { acte, toile, cadre, course, rejouer }
}
