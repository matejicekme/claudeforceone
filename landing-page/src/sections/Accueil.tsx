import avion from '../assets/avion/iso.webp'
import nom from '../assets/stickers/nom.svg'
import { LienExterne } from '../components/LienExterne.tsx'
import { github, projet } from '../data/projet.ts'
import { useRevelation } from '../hooks/useRevelation.ts'
import { t } from '../langue/langue.ts'

const DESCRIPTION = t(
  'Vue 3D de l’avion : fuselage blanc, bouts d’ailes en rideau rouge et or, robot couronné sur l’aile gauche',
)

export function Accueil() {
  const { acte, toile, cadre, course, rejouer } = useRevelation()

  return (
    <header ref={course} className="accueil" data-acte={acte}>
      <div className="accueil-collee">
        <div className="accueil-scene">
          <div className="bandes" aria-hidden="true" />
          {acte !== 'image' && <canvas ref={toile} className="toile" role="img" aria-label={DESCRIPTION} />}
          <div className="accueil-contenu">
            <div className="accueil-texte">
              <h1>
                <img src={nom} alt="Claude Force ONE" width="206" height="68" />
              </h1>
              <p className="accroche">
                {t(
                  'Un avion RC de voltige de 1600 mm, à imprimer en 3D. Il est conçu, calculé et décoré. Il ne manque que l’avion.',
                )}
              </p>
              <div className="actions">
                <a className="bouton plein" href="#notice">
                  {t('Ouvrir la notice')}
                </a>
                <a className="bouton blanc" href={projet.modele3d}>
                  {t('Voir le modèle 3D')}
                </a>
                <LienExterne className="bouton blanc" href={github.depot}>
                  {t('Voir sur GitHub')}
                </LienExterne>
              </div>
            </div>
            <div ref={cadre} className="accueil-avion">
              {acte === 'image' && <img src={avion} width="1153" height="726" alt={DESCRIPTION} />}
            </div>
          </div>
          {acte !== 'image' && (
            <div className="commandes">
              <span>{t('Défilez pour le démonter, glissez pour le tourner')}</span>
              <button type="button" onClick={rejouer}>
                {t('Revoir l’assemblage')}
              </button>
            </div>
          )}
        </div>
        <p className="etat">
          <b>{t(projet.etat)}</b> {t('Les images viennent du modèle 3D, les chiffres sont des estimations.')}
        </p>
      </div>
      {acte !== 'image' && <div className="course" aria-hidden="true" />}
    </header>
  )
}
