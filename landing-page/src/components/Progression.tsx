import { t } from '../langue/langue.ts'

interface Props {
  fait: number
  total: number
  libelle: string
}

export function Progression({ fait, total, libelle }: Props) {
  return (
    <div className="progression">
      <span className="progression-texte">
        <b>{fait}</b>
        {t(' sur {total} {libelle}', { total, libelle })}
      </span>
      <progress value={fait} max={total} aria-label={t('{fait} sur {total} {libelle}', { fait, total, libelle })} />
    </div>
  )
}
