import { useState } from 'react'

interface Props {
  onConfirme: () => void
  desactive: boolean
}

/** Confirmation dans la page : confirm() est bloqué dans certains cadres. */
export function ToutDecocher({ onConfirme, desactive }: Props) {
  const [demande, setDemande] = useState(false)

  if (!demande || desactive) {
    return (
      <button type="button" className="bouton discret" disabled={desactive} onClick={() => setDemande(true)}>
        Tout décocher
      </button>
    )
  }

  return (
    <span className="confirmation" role="group" aria-label="Confirmer">
      Vraiment tout ?
      <button
        type="button"
        className="bouton discret"
        onClick={() => {
          onConfirme()
          setDemande(false)
        }}
      >
        Oui, décocher
      </button>
      <button type="button" className="bouton discret" onClick={() => setDemande(false)}>
        Non
      </button>
    </span>
  )
}
