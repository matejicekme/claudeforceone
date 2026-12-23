import { coupes, lots } from '../data/impression.ts'
import { nombre } from '../lib/texte.ts'

export function TableauImpression() {
  return lots.map(({ matiere, total, pieces }) => (
    <table key={matiere} className="tableau">
      <caption>
        {matiere} <small>{total}</small>
      </caption>
      <thead>
        <tr>
          <th scope="col">Pièce</th>
          <th scope="col">Nb</th>
          <th scope="col">Parois</th>
          <th scope="col">Rempl.</th>
          <th scope="col">Masse</th>
        </tr>
      </thead>
      <tbody>
        {pieces.map((piece) => (
          <tr key={piece.nom}>
            <th scope="row">{piece.nom}</th>
            <td>{piece.nombre}</td>
            <td>{piece.parois}</td>
            <td>{piece.remplissage} %</td>
            <td>{piece.masse === undefined ? 'n.c.' : `${nombre(piece.masse)} g`}</td>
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
        Tubes et tiges de carbone <small>en millimètres</small>
      </caption>
      <thead>
        <tr>
          <th scope="col">Section</th>
          <th scope="col">Usage</th>
          <th scope="col">Nb</th>
          <th scope="col">Long.</th>
        </tr>
      </thead>
      <tbody>
        {coupes.map((coupe) => (
          <tr key={`${coupe.section} ${coupe.usage}`}>
            <th scope="row">{coupe.section}</th>
            <td className="usage">{coupe.usage}</td>
            <td>{coupe.nombre}</td>
            <td>{coupe.longueur}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
