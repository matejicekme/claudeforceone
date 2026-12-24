import erreurs from '../assets/stickers/erreurs.svg'
import { chiffres, nonSimule, poussee, solidite, vitesses } from '../data/chiffres.ts'
import { t } from '../langue/langue.ts'

const largeur = (valeur: number, max: number) => `${(valeur / max) * 100}%`

export function Chiffres() {
  return (
    <section id="chiffres" className="bande chiffres">
      <div className="contenu">
        <div className="chiffres-tete">
          <div>
            <h2>{t('Des estimations, toutes')}</h2>
            <p className="chapeau">
              {t(
                'Aucun de ces chiffres n’a été mesuré en vol. Ils servent à préparer l’avion, pas à promettre comment il volera.',
              )}
            </p>
          </div>
          <img src={erreurs} width="180" height="58" alt={t('Sticker : Je peux faire des erreurs.')} />
        </div>

        <dl className="grille-chiffres">
          {chiffres.map(({ valeur, unite, libelle, note }) => (
            <div key={libelle}>
              <dt>{t(libelle)}</dt>
              <dd>
                <b>{t(valeur)}</b>
                {unite && <span> {t(unite)}</span>}
                {note && <small>{t(note)}</small>}
              </dd>
            </div>
          ))}
        </dl>

        <div className="chiffres-duo">
          <div>
            <h3>{t('Poussée et poids')}</h3>
            <div className="barres claires">
              <div className="barre accent">
                <span>{t('Poussée')}</span>
                <b>{poussee.poussee.affichage}</b>
                <i>
                  <em style={{ width: '100%' }} />
                </i>
              </div>
              <div className="barre">
                <span>{t('Poids')}</span>
                <b>{poussee.poids.affichage}</b>
                <i>
                  <em style={{ width: largeur(poussee.poids.grammes, poussee.poussee.grammes) }} />
                </i>
              </div>
            </div>
            <p>{t(poussee.note)}</p>
          </div>
          <div>
            <h3>{t('Vitesses à retenir')}</h3>
            <ul className="vitesses">
              {vitesses.reperes.map(({ vitesse, libelle, texte }) => (
                <li key={vitesse}>
                  <b>{libelle}</b>
                  <i>
                    <em style={{ width: largeur(vitesse, vitesses.max) }} />
                  </i>
                  <span>{t(texte)}</span>
                </li>
              ))}
            </ul>
            <p>{t(vitesses.note)}</p>
          </div>
        </div>
        <div className="solidite">
          <h3>{t('Ce que disent les calculs de solidité')}</h3>
          <ul>
            {solidite.map((point) => (
              <li key={point}>{t(point)}</li>
            ))}
          </ul>
          <p>{t(nonSimule)}</p>
        </div>
      </div>
    </section>
  )
}
