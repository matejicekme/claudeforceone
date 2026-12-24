import { coupes, lots } from '../data/impression.ts'
import { t } from '../langue/langue.ts'
import { nombre } from '../lib/texte.ts'

export function TableauImpression() {
  return lots.map(({ matiere, total, pieces }) => (
    <table key={matiere} className="tableau">
      <caption>
        {t(matiere)} <small>{t(total)}</small>
      </caption>
      <thead>
        <tr>
          <th scope="col">{t('Pièce')}</th>
          <th scope="col">{t('Nb')}</th>
          <th scope="col">{t('Parois')}</th>
          <th scope="col">{t('Rempl.')}</th>
          <th scope="col">{t('Masse')}</th>
        </tr>
      </thead>
      <tbody>
        {pieces.map((piece) => (
          <tr key={piece.nom}>
            <th scope="row">{t(piece.nom)}</th>
            <td>{piece.nombre}</td>
            <td>{piece.parois}</td>
            <td>{t('{valeur} %', { valeur: piece.remplissage })}</td>
            <td>{piece.masse === undefined ? t('n.c.') : `${nombre(piece.masse)} g`}</td>
          </tr>
        ))}
      </tbody>
    </table>
  ))
}

export function TableauCoupes() {
  return (
    <table className="tableau">
      <caption>
        {t('Tubes et tiges de carbone')} <small>{t('en millimètres')}</small>
      </caption>
      <thead>
        <tr>
          <th scope="col">{t('Section')}</th>
          <th scope="col">{t('Usage')}</th>
          <th scope="col">{t('Nb')}</th>
          <th scope="col">{t('Long.')}</th>
        </tr>
      </thead>
      <tbody>
        {coupes.map((coupe) => (
          <tr key={`${coupe.section} ${coupe.usage}`}>
            <th scope="row">{t(coupe.section)}</th>
            <td className="usage">{t(coupe.usage)}</td>
            <td>{coupe.nombre}</td>
            <td>{coupe.longueur}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
