import { useState } from 'react'
import { AlerteStockage } from '../components/AlerteStockage.tsx'
import { Case } from '../components/Case.tsx'
import { LienExterne } from '../components/LienExterne.tsx'
import { NoteAvecLiens } from '../components/NoteAvecLiens.tsx'
import { Progression } from '../components/Progression.tsx'
import { TableauCoupes, TableauImpression } from '../components/Tableaux.tsx'
import { ToutDecocher } from '../components/ToutDecocher.tsx'
import { boutiques, complements, datePrix, quantites } from '../data/achats.ts'
import { notice } from '../data/notice.ts'
import { github } from '../data/projet.ts'
import type { Achat } from '../data/types.ts'
import { useCoches } from '../hooks/useCoches.ts'
import { t } from '../langue/langue.ts'
import { slug } from '../lib/texte.ts'

interface Ligne extends Achat {
  id: string
  affichage?: string
}

interface Groupe {
  id: string
  nom: string
  url?: string
  note?: string
  lignes: Ligne[]
}

const parNom = new Map(notice.achats.map((achat) => [achat.nom, achat]))

function versLigne(achat: Achat): Ligne {
  const quantite = quantites[achat.nom]
  return {
    nom: t(achat.nom),
    note: achat.note && t(achat.note),
    id: `achat-${slug(achat.nom)}`,
    affichage: quantite ? t(quantite) : achat.quantite?.toString(),
  }
}

const groupes: Groupe[] = [
  ...boutiques.map(({ articles, ...boutique }) => ({
    ...boutique,
    nom: t(boutique.nom),
    note: boutique.note && t(boutique.note),
    lignes: articles.map((nom) => {
      const achat = parNom.get(nom)
      if (!achat) throw new Error(`Article absent de la notice : ${nom}`)
      return versLigne(achat)
    }),
  })),
  {
    id: 'complements',
    nom: t('Absents de la liste d’origine'),
    note: t(
      'Présents dans le modèle 3D ou cités par la notice, sans référence ni prix relevé. À choisir avant de commander le reste.',
    ),
    lignes: complements.map(({ quantiteTexte, ...piece }) => ({
      nom: t(piece.nom),
      note: piece.note && t(piece.note),
      id: `complement-${slug(piece.nom)}`,
      affichage: quantiteTexte ? t(quantiteTexte) : piece.quantite?.toString(),
    })),
  },
]

const total = groupes.reduce((somme, { lignes }) => somme + lignes.length, 0)

export function Pieces() {
  const { cochees, basculer, vider, gardees } = useCoches('claude-force-one.achats.v1')
  const [resteSeul, setResteSeul] = useState(false)

  return (
    <section id="pieces" className="bande pieces">
      <div className="contenu">
        <h2>{t('La liste des pièces')}</h2>
        <p className="chapeau">
          <b>{t(datePrix)}.</b>{' '}
          {t(
            'Ils changent : à revérifier avant de commander. Pas de total ici, car la liste mélange prix hors taxes, euros et dollars.',
          )}
        </p>

        <div className="outils-liste">
          <Progression fait={cochees.size} total={total} libelle={t('articles cochés')} />
          <button
            type="button"
            className="bouton discret"
            aria-pressed={resteSeul}
            onClick={() => setResteSeul((actuel) => !actuel)}
          >
            {t('Masquer les cochés')}
          </button>
          <ToutDecocher onConfirme={vider} desactive={cochees.size === 0} />
        </div>
        <AlerteStockage gardees={gardees} />

        <div className="groupes">
          {groupes.map(({ id, nom, url, note, lignes }) => {
            const faits = lignes.filter((ligne) => cochees.has(ligne.id)).length
            return (
              <section key={id} className={`groupe ${id}`} aria-labelledby={`groupe-${id}`}>
                <header>
                  <h3 id={`groupe-${id}`}>{url ? <LienExterne href={url}>{nom}</LienExterne> : nom}</h3>
                  <span>
                    {t('{fait} sur {total}', { fait: faits, total: lignes.length })}
                  </span>
                  {note && <p>{note}</p>}
                </header>
                <ul>
                  {lignes.map((ligne) => (
                    <li
                      key={ligne.id}
                      hidden={resteSeul && cochees.has(ligne.id)}
                      className={cochees.has(ligne.id) ? 'faite' : undefined}
                    >
                      <Case id={ligne.id} cochee={cochees.has(ligne.id)} onBascule={() => basculer(ligne.id)}>
                        {ligne.nom}
                      </Case>
                      {ligne.affichage && <b className="quantite">{ligne.affichage}</b>}
                      {ligne.note && (
                        <p>
                          <NoteAvecLiens note={ligne.note} />
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>

        <h3 id="a-imprimer" className="sous-titre">
          {t('Pièces à imprimer')}
        </h3>
        <p className="chapeau">
          {t(
            'Relevé dans le modèle 3D le 28 décembre 2026. Les masses sont calculées, par pièce, une fois le PLA Aero expansé.',
          )}
        </p>
        <div className="actions">
          <LienExterne className="bouton plein" href={github.modeles3mf}>
            {t('Fichiers 3MF sur GitHub')}
          </LienExterne>
          <LienExterne className="bouton discret" href={github.calibration}>
            {t('Kit de calibration PLA Aero')}
          </LienExterne>
          <LienExterne className="bouton discret" href={github.noticeImpression}>
            {t('Notice d’impression (PDF)')}
          </LienExterne>
        </div>
        <div className="tableaux">
          <TableauImpression />
        </div>

        <h3 className="sous-titre">{t('Longueurs des tubes de carbone')}</h3>
        <p className="chapeau">
          {t(
            'Les tubes et les tiges s’achètent en 1 m. Voici la longueur de chaque morceau, à recouper à l’étape 1 de la notice.',
          )}
        </p>
        <div className="tableaux seul">
          <TableauCoupes />
        </div>
      </div>
    </section>
  )
}
