import { useEffect, useRef, useState } from 'react'
import interieur from '../assets/avion/sans-verriere.webp'
import { AlerteStockage } from '../components/AlerteStockage.tsx'
import { AnimationEtape } from '../components/AnimationEtape.tsx'
import { Case } from '../components/Case.tsx'
import { FicheNotice } from '../components/FicheNotice.tsx'
import { LienExterne } from '../components/LienExterne.tsx'
import { Progression } from '../components/Progression.tsx'
import { ToutDecocher } from '../components/ToutDecocher.tsx'
import { chapitres, etapes, preparation, type Fiche } from '../data/fiches.ts'
import { notice } from '../data/notice.ts'
import { projet } from '../data/projet.ts'
import { useCoches } from '../hooks/useCoches.ts'
import { t } from '../langue/langue.ts'
import { ecrire, lire } from '../lib/stockage.ts'
import { slug } from '../lib/texte.ts'

const CLE_LECTURE = 'claude-force-one.lecture.v2'

interface Lecture {
  /** Vrai : une étape à la fois, avec son animation. Faux : toute la notice en liste. */
  animee: boolean
  etape: string
}

const estLecture = (valeur: unknown): valeur is Lecture =>
  typeof valeur === 'object' &&
  valeur !== null &&
  'animee' in valeur &&
  typeof valeur.animee === 'boolean' &&
  'etape' in valeur &&
  etapes.some(({ id }) => id === valeur.etape)

export function Notice() {
  const { cochees, basculer, vider, gardees } = useCoches('claude-force-one.notice.v1')
  const outils = useCoches('claude-force-one.outils.v1')
  const [{ animee, etape }, setLecture] = useState<Lecture>(() =>
    lire(CLE_LECTURE, estLecture, { animee: true, etape: etapes[0].id }),
  )
  const lecteur = useRef<HTMLDivElement>(null)

  const position = Math.max(
    etapes.findIndex(({ id }) => id === etape),
    0,
  )
  const courante = etapes[position]
  const suivanteAFaire = etapes.find(({ id }) => !cochees.has(id))
  const nombreFaites = (fiches: readonly Fiche[]) => fiches.filter(({ id }) => cochees.has(id)).length

  const changer = (lecture: Lecture) => {
    setLecture(lecture)
    ecrire(CLE_LECTURE, lecture)
  }

  const allerA = (fiche: Fiche | undefined) => {
    if (!fiche) return
    changer({ animee, etape: fiche.id })
    const cible = animee ? lecteur.current : document.getElementById(fiche.ancre)
    cible?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }

  // Un lien #phase-... ou #etape-... doit aussi changer l'étape affichée.
  useEffect(() => {
    if (!animee) return
    const suivreAncre = () => {
      const ancre = location.hash.slice(1)
      const cible =
        chapitres.find(({ id }) => ancre === `phase-${id}`)?.fiches[0] ?? etapes.find((fiche) => fiche.ancre === ancre)
      if (!cible) return
      const lecture = { animee: true, etape: cible.id }
      setLecture(lecture)
      ecrire(CLE_LECTURE, lecture)
      lecteur.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
    suivreAncre()
    addEventListener('hashchange', suivreAncre)
    return () => removeEventListener('hashchange', suivreAncre)
  }, [animee])

  return (
    <section id="notice" className="bande notice">
      <div className="contenu">
        <div className="notice-tete">
          <div>
            <h2>{t('La notice d’assemblage')}</h2>
            <p className="chapeau">
              {t(
                '{preparations} préparations, puis {etapes} étapes animées en 3D. L’avion entier se manipule sur',
                { preparations: preparation.length, etapes: etapes.length },
              )}{' '}
              <a href={projet.modele3d}>{t('la page du modèle 3D')}</a>
              {t(', assemblé ou éclaté. Pour l’atelier, le')}{' '}
              <LienExterne href={projet.manuel}>{t('manuel de montage en HTML')}</LienExterne>{' '}
              {t('s’ouvre à part et s’enregistre pour être lu hors ligne.')}
            </p>
            <div className="garde">
              <h3>{t('Avant de commencer')}</h3>
              <p>
                {t(
                  'Cet avion n’a été ni imprimé, ni testé en vol. Cette notice ne garantit ni sa solidité, ni sa sécurité. Une personne qualifiée doit le vérifier avant le premier vol.',
                )}
              </p>
            </div>
          </div>
          <img
            src={interieur}
            width="1153"
            height="726"
            loading="lazy"
            alt={t(
              'Vue 3D sans la verrière : emplacements de la batterie, de la carte de vol et de la fiche d’armement',
            )}
          />
        </div>
        <AlerteStockage gardees={gardees && outils.gardees} />

        <section className="outils" aria-labelledby="outils-titre">
          <h3 id="outils-titre">{t('Outils')}</h3>
          <ul>
            {notice.outils.map((outil) => {
              const id = `outil-${slug(outil)}`
              return (
                <li key={id}>
                  <Case id={id} cochee={outils.cochees.has(id)} onBascule={() => outils.basculer(id)}>
                    {t(outil)}
                  </Case>
                </li>
              )
            })}
          </ul>
        </section>

        <section id="phase-preparation" className="preparation" aria-labelledby="preparation-titre">
          <h3 id="preparation-titre" className="titre-chapitre">
            {t('Préparation')}{' '}
            <small>
              {t('{fait} sur {total}, avant de lancer les grandes pièces', {
                fait: nombreFaites(preparation),
                total: preparation.length,
              })}
            </small>
          </h3>
          <ol>
            {preparation.map((fiche) => (
              <FicheNotice
                key={fiche.id}
                fiche={fiche}
                cochee={cochees.has(fiche.id)}
                onBascule={() => basculer(fiche.id)}
              />
            ))}
          </ol>
        </section>

        <h3 className="titre-chapitre montage-titre">{t('Montage')}</h3>
        <div className={animee ? 'notice-corps animee' : 'notice-corps'}>
          <aside className="tableau-de-bord">
            <Progression fait={nombreFaites(etapes)} total={etapes.length} libelle={t('étapes faites')} />
            <nav aria-label={t('Chapitres du montage')}>
              {chapitres.map(({ id, titre, fiches }) => {
                const fait = nombreFaites(fiches)
                const active = animee && fiches.includes(courante)
                return (
                  <a
                    key={id}
                    href={`#phase-${id}`}
                    className={fait === fiches.length ? 'finie' : undefined}
                    aria-current={active ? 'step' : undefined}
                    onClick={(evenement) => {
                      if (!animee) return
                      evenement.preventDefault()
                      allerA(fiches[0])
                    }}
                  >
                    <span>{titre}</span>
                    <small>
                      {fait}/{fiches.length}
                    </small>
                  </a>
                )
              })}
            </nav>
            <div className="tableau-de-bord-actions">
              {suivanteAFaire && suivanteAFaire !== courante && (
                <button type="button" className="bouton plein" onClick={() => allerA(suivanteAFaire)}>
                  {t('Reprendre : étape {numero}', { numero: suivanteAFaire.numero })}
                </button>
              )}
              <button type="button" className="bouton discret" onClick={() => changer({ animee: !animee, etape })}>
                {t(animee ? 'Tout afficher en liste' : 'Revenir aux animations')}
              </button>
            </div>
            <div className="remise-a-zero">
              <ToutDecocher onConfirme={vider} desactive={cochees.size === 0} />
            </div>
          </aside>

          <div ref={lecteur} className="chapitres">
            {animee && <AnimationEtape numero={courante.numero} titre={courante.titre} />}
            {chapitres.map(({ id, titre, de, a, fiches }) => (
              <section
                key={id}
                id={`phase-${id}`}
                hidden={animee && !fiches.includes(courante)}
                aria-labelledby={`phase-titre-${id}`}
              >
                <h3 id={`phase-titre-${id}`} className="titre-chapitre">
                  {titre}{' '}
                  <small>
                    {animee
                      ? t('Étape {numero} sur {total}', { numero: courante.numero, total: etapes.length })
                      : t('Étapes {de} à {a}', { de, a })}
                  </small>
                </h3>
                <ol>
                  {fiches.map((fiche) => (
                    <FicheNotice
                      key={fiche.id}
                      fiche={fiche}
                      cochee={cochees.has(fiche.id)}
                      onBascule={() => basculer(fiche.id)}
                      cachee={animee && fiche !== courante}
                    >
                      {!animee && (
                        <button
                          type="button"
                          className="bouton discret"
                          onClick={() => {
                            changer({ animee: true, etape: fiche.id })
                            lecteur.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
                          }}
                        >
                          {t('Voir l’animation')}
                          <span className="invisible">{t(' : {titre}', { titre: fiche.titre })}</span>
                        </button>
                      )}
                    </FicheNotice>
                  ))}
                </ol>
              </section>
            ))}
            {animee && (
              <div className="pas-a-pas">
                <button
                  type="button"
                  className="bouton discret"
                  disabled={position === 0}
                  onClick={() => allerA(etapes[position - 1])}
                >
                  {t('Précédente')}
                </button>
                <button
                  type="button"
                  className="bouton plein"
                  disabled={position === etapes.length - 1}
                  onClick={() => allerA(etapes[position + 1])}
                >
                  {t('Suivante')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
