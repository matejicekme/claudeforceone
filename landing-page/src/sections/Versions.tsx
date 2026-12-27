import { LienExterne } from '../components/LienExterne.tsx'
import { github } from '../data/projet.ts'
import { versions } from '../data/versions.ts'
import { langue, t } from '../langue/langue.ts'

// Une date sans heure se lit en UTC : l'afficher dans un autre fuseau pourrait la décaler d'un jour.
const enToutesLettres = new Intl.DateTimeFormat(langue === 'en' ? 'en-US' : 'fr-FR', { dateStyle: 'long', timeZone: 'UTC' })

export function Versions() {
  return (
    <section id="versions" className="bande versions">
      <div className="contenu">
        <h2>{t('Notes de version')}</h2>
        <p className="chapeau">
          {t('Ce qui a changé sur l’avion, sa documentation et ce site. Tout reste calculé : rien n’a encore volé.')}
        </p>
        <ol>
          {versions.map(({ date, changements, aReimprimer }) => (
            <li key={date}>
              <h3>
                <time dateTime={date}>{enToutesLettres.format(new Date(date))}</time>
              </h3>
              <div>
                <ul>
                  {changements.map(({ titre, texte }) => (
                    <li key={titre}>
                      <h4>{t(titre)}</h4>
                      <p>{t(texte)}</p>
                    </li>
                  ))}
                </ul>
                {aReimprimer && (
                  <p className="a-reimprimer">
                    <b>{t('À réimprimer si c’est déjà fait :')}</b> {t(aReimprimer)}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
        <LienExterne href={github.historique}>{t('Historique détaillé sur GitHub')}</LienExterne>
      </div>
    </section>
  )
}
