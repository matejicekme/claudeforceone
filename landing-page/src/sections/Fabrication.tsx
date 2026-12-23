import { fabrication } from '../data/fabrication.ts'
import { notice, phases } from '../data/notice.ts'

function renvoi(id: string): string {
  if (id === 'preparation') return `Préparation, ${notice.preparation.length} points`
  const phase = phases.find((candidate) => candidate.id === id)
  if (!phase) throw new Error(`Phase inconnue : ${id}`)
  return `Étapes ${phase.de} à ${phase.a}`
}

export function Fabrication() {
  return (
    <section id="fabrication" className="bande fabrication">
      <div className="contenu">
        <h2>De la bobine au premier vol</h2>
        <ol>
          {fabrication.map(({ titre, texte, phase }) => (
            <li key={titre}>
              <h3>{titre}</h3>
              <p>{texte}</p>
              {phase ? (
                <a href={`#phase-${phase}`}>{renvoi(phase)}</a>
              ) : (
                <a href="#a-imprimer">Pièces à imprimer</a>
              )}
            </li>
          ))}
        </ol>
      </div>
      <div className="ourlet" aria-hidden="true" />
    </section>
  )
}
