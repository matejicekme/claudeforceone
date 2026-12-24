import { useState } from 'react'
import { t } from '../langue/langue.ts'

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
        {t('Tout décocher')}
      </button>
    )
  }

  return (
    <span className="confirmation" role="group" aria-label={t('Confirmer')}>
      {t('Vraiment tout ?')}
      <button
        type="button"
        className="bouton discret"
        onClick={() => {
          onConfirme()
          setDemande(false)
        }}
      >
        {t('Oui, décocher')}
      </button>
      <button type="button" className="bouton discret" onClick={() => setDemande(false)}>
        {t('Non')}
      </button>
    </span>
  )
}
