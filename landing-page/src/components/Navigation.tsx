import { useEffect, useRef, useState } from 'react'
import { autreLangue, sections } from '../data/projet.ts'
import { t } from '../langue/langue.ts'

/** Barre de liens sur grand écran, menu déroulant quand elle ne tient plus en largeur. */
export function Navigation() {
  const [ouvert, setOuvert] = useState(false)
  const menu = useRef<HTMLElement>(null)
  const bouton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!ouvert) return
    const fermerDehors = ({ target }: Event) => {
      if (!menu.current?.contains(target as Node)) setOuvert(false)
    }
    const fermerAuClavier = ({ key }: KeyboardEvent) => {
      if (key !== 'Escape') return
      setOuvert(false)
      bouton.current?.focus()
    }
    document.addEventListener('pointerdown', fermerDehors)
    document.addEventListener('focusin', fermerDehors)
    document.addEventListener('keydown', fermerAuClavier)
    return () => {
      document.removeEventListener('pointerdown', fermerDehors)
      document.removeEventListener('focusin', fermerDehors)
      document.removeEventListener('keydown', fermerAuClavier)
    }
  }, [ouvert])

  return (
    <nav ref={menu} className="navigation" aria-label={t('Sections de la page')}>
      <button
        ref={bouton}
        type="button"
        className="navigation-bouton"
        aria-expanded={ouvert}
        aria-controls="navigation-liens"
        onClick={() => setOuvert((actuel) => !actuel)}
      >
        {t('Menu')}
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path d={ouvert ? 'M6 6 18 18M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'} />
        </svg>
      </button>
      <div id="navigation-liens" className={ouvert ? 'navigation-piste ouverte' : 'navigation-piste'}>
        {sections.map(({ id, titre }) => (
          <a key={id} href={`#${id}`} onClick={() => setOuvert(false)}>
            {t(titre)}
          </a>
        ))}
        <a className="navigation-langue" href={autreLangue.accueil} hrefLang={autreLangue.code} lang={autreLangue.code}>
          {autreLangue.nom}
        </a>
      </div>
    </nav>
  )
}
