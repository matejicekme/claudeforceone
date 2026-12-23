import type { ReactNode } from 'react'

interface Props {
  id: string
  cochee: boolean
  onBascule: () => void
  children: ReactNode
}

/** Case à cocher dont toute la ligne est cliquable : pensée pour des doigts pleins d'époxy. */
export function Case({ id, cochee, onBascule, children }: Props) {
  return (
    <label className="case" htmlFor={id}>
      <input id={id} type="checkbox" checked={cochee} onChange={onBascule} />
      <span>{children}</span>
    </label>
  )
}
