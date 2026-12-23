interface Props {
  fait: number
  total: number
  libelle: string
}

export function Progression({ fait, total, libelle }: Props) {
  return (
    <div className="progression">
      <span className="progression-texte">
        <b>{fait}</b> sur {total} {libelle}
      </span>
      <progress value={fait} max={total} aria-label={`${fait} sur ${total} ${libelle}`} />
    </div>
  )
}
