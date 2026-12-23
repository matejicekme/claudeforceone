import { sections } from '../data/projet.ts'

export function Navigation() {
  return (
    <nav className="navigation" aria-label="Sections de la page">
      <div className="navigation-piste">
        {sections.map(({ id, titre }) => (
          <a key={id} href={`#${id}`}>
            {titre}
          </a>
        ))}
      </div>
    </nav>
  )
}
