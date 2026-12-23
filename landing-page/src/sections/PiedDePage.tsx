import raison from '../assets/stickers/raison.svg'
import { LienExterne } from '../components/LienExterne.tsx'
import { datePrix } from '../data/achats.ts'
import { github, projet, sections } from '../data/projet.ts'

export function PiedDePage() {
  return (
    <footer className="pied">
      <div className="contenu">
        <div>
          <p className="pied-nom">Claude Force ONE</p>
          <p>
            <b>{projet.etat}</b> Les chiffres sont des estimations. Une personne qualifiée doit vérifier l’avion avant
            le premier vol.
          </p>
          <p>Projet personnel, non affilié à Anthropic. {datePrix}.</p>
        </div>
        <nav aria-label="Liens de bas de page">
          {sections.map(({ id, titre }) => (
            <a key={id} href={`#${id}`}>
              {titre}
            </a>
          ))}
          <LienExterne href={projet.modele3d}>Modèle 3D</LienExterne>
          <LienExterne href={github.modeles3mf}>Fichiers 3MF</LienExterne>
          <LienExterne href={github.depot}>GitHub</LienExterne>
        </nav>
        <img src={raison} alt="Vous avez tout à fait raison !" loading="lazy" />
      </div>
    </footer>
  )
}
