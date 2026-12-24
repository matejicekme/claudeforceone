import { fabrication } from '../data/fabrication.ts'
import { notice, phases } from '../data/notice.ts'
import { t } from '../langue/langue.ts'

function renvoi(id: string): string {
  if (id === 'preparation') return t('Préparation, {nombre} points', { nombre: notice.preparation.length })
  const phase = phases.find((candidate) => candidate.id === id)
  if (!phase) throw new Error(`Phase inconnue : ${id}`)
  return t('Étapes {de} à {a}', { de: phase.de, a: phase.a })
}

export function Fabrication() {
  return (
    <section id="fabrication" className="bande fabrication">
      <div className="contenu">
        <h2>{t('De la bobine au premier vol')}</h2>
        <ol>
          {fabrication.map(({ titre, texte, phase }) => (
            <li key={titre}>
              <h3>{t(titre)}</h3>
              <p>{t(texte)}</p>
              {phase ? (
                <a href={`#phase-${phase}`}>{renvoi(phase)}</a>
              ) : (
                <a href="#a-imprimer">{t('Pièces à imprimer')}</a>
              )}
            </li>
          ))}
        </ol>
      </div>
      <div className="ourlet" aria-hidden="true" />
    </section>
  )
}
