import raison from '../assets/stickers/raison.svg'
import { LienExterne } from '../components/LienExterne.tsx'
import { datePrix } from '../data/achats.ts'
import { github, projet, sections } from '../data/projet.ts'
import { t } from '../langue/langue.ts'

export function PiedDePage() {
  return (
    <footer className="pied">
      <div className="contenu">
        <div>
          <p className="pied-nom">Claude Force ONE</p>
          <p>
            <b>{t(projet.etat)}</b>{' '}
            {t('Les chiffres sont des estimations. Une personne qualifiée doit vérifier l’avion avant le premier vol.')}
          </p>
          <p>
            {t('Projet personnel, non affilié à Anthropic.')} {t(datePrix)}.
          </p>
        </div>
        <nav aria-label={t('Liens de bas de page')}>
          {sections.map(({ id, titre }) => (
            <a key={id} href={`#${id}`}>
              {t(titre)}
            </a>
          ))}
          <a href={projet.modele3d}>{t('Modèle 3D')}</a>
          <LienExterne href={github.modeles3mf}>{t('Fichiers 3MF')}</LienExterne>
          <LienExterne href={github.depot}>GitHub</LienExterne>
        </nav>
        <img src={raison} alt={t('Vous avez tout à fait raison !')} loading="lazy" />
      </div>
    </footer>
  )
}
