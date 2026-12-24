import type { ReactNode } from 'react'
import type { Fiche } from '../data/fiches.ts'
import { t } from '../langue/langue.ts'
import { phrases } from '../lib/texte.ts'
import { Case } from './Case.tsx'

interface Props {
  fiche: Fiche
  cochee: boolean
  onBascule: () => void
  cachee?: boolean
  children?: ReactNode
}

export function FicheNotice({ fiche, cochee, onBascule, cachee = false, children }: Props) {
  const { id, ancre, numero, titre, texte, securite, pieces } = fiche
  return (
    <li
      id={ancre}
      hidden={cachee}
      className={['fiche', securite && 'securite', cochee && 'faite'].filter(Boolean).join(' ')}
    >
      <span className="numero" aria-hidden="true">
        {numero}
      </span>
      <div>
        <h4>{titre}</h4>
        {securite && <span className="etiquette">{t('Sécurité')}</span>}
        <p>
          {phrases(texte).map((phrase, index) => (
            <span key={index}>{phrase}</span>
          ))}
        </p>
        {pieces.length > 0 && (
          <ul className="fiche-pieces" aria-label={t('Pièces de cette étape')}>
            {pieces.map((piece) => (
              <li key={piece}>{piece}</li>
            ))}
          </ul>
        )}
        <div className="fiche-actions">
          <Case id={`fait-${id}`} cochee={cochee} onBascule={onBascule}>
            {t('Fait')}
            <span className="invisible">{t(' : {titre}', { titre })}</span>
          </Case>
          {children}
        </div>
      </div>
    </li>
  )
}
