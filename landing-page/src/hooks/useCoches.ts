import { useCallback, useState } from 'react'
import { ecrire, lire } from '../lib/stockage.ts'

const estListe = (valeur: unknown): valeur is string[] =>
  Array.isArray(valeur) && valeur.every((element) => typeof element === 'string')

export interface Coches {
  cochees: ReadonlySet<string>
  basculer: (id: string) => void
  vider: () => void
  /** Faux dès qu'une écriture échoue : la page le signale alors. */
  gardees: boolean
}

/** Ensemble de cases cochées, conservé dans le navigateur quand c'est possible. */
export function useCoches(cle: string): Coches {
  const [cochees, setCochees] = useState<ReadonlySet<string>>(() => new Set(lire(cle, estListe, [])))
  const [gardees, setGardees] = useState(true)

  const remplacer = useCallback(
    (suivantes: ReadonlySet<string>) => {
      setCochees(suivantes)
      setGardees(ecrire(cle, [...suivantes]))
    },
    [cle],
  )

  const basculer = useCallback(
    (id: string) => {
      const suivantes = new Set(cochees)
      if (!suivantes.delete(id)) suivantes.add(id)
      remplacer(suivantes)
    },
    [cochees, remplacer],
  )

  const vider = useCallback(() => remplacer(new Set()), [remplacer])

  return { cochees, basculer, vider, gardees }
}
