import droite from '../assets/avion/droite.webp'
import { demarche } from '../data/demarche.ts'
import { t } from '../langue/langue.ts'

export function Demarche() {
  return (
    <section id="demarche" className="bande demarche">
      <div className="contenu">
        <h2>{t('Dessiné pour être imprimé')}</h2>
        <ul className="points">
          {demarche.map(({ titre, texte }) => (
            <li key={titre}>
              <h3>{t(titre)}</h3>
              <p>{t(texte)}</p>
            </li>
          ))}
        </ul>
        <img
          className="profil"
          src={droite}
          width="1153"
          height="450"
          loading="lazy"
          alt={t('Vue 3D du flanc droit : hublots, nom de l’avion et fausse immatriculation F-IXME')}
        />
      </div>
    </section>
  )
}
