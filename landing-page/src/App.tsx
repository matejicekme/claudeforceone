import { useEffect } from 'react'
import { Navigation } from './components/Navigation.tsx'
import { t } from './langue/langue.ts'
import { Accueil } from './sections/Accueil.tsx'
import { Chiffres } from './sections/Chiffres.tsx'
import { Decoration } from './sections/Decoration.tsx'
import { Demarche } from './sections/Demarche.tsx'
import { Fabrication } from './sections/Fabrication.tsx'
import { Notice } from './sections/Notice.tsx'
import { PiedDePage } from './sections/PiedDePage.tsx'
import { Pieces } from './sections/Pieces.tsx'
import { Versions } from './sections/Versions.tsx'

export function App() {
  // Le contenu arrive après le chargement : le navigateur ne peut pas suivre l'ancre tout seul.
  useEffect(() => {
    const ancre = location.hash.slice(1)
    const cible = ancre ? document.getElementById(ancre) : null
    // Avec les animations, la notice amène elle-même l'étape à l'écran.
    if (!cible?.closest('.notice-corps.animee')) cible?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <>
      <a className="evitement" href="#contenu">
        {t('Aller au contenu')}
      </a>
      <Navigation />
      <main id="contenu">
        <Accueil />
        <Demarche />
        <Chiffres />
        <Fabrication />
        <Pieces />
        <Notice />
        <Decoration />
        <Versions />
      </main>
      <PiedDePage />
    </>
  )
}
