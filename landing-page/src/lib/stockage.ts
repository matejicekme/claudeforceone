/** Accès au localStorage sans jamais lever : il peut être absent, bloqué ou plein. */
export function lire<T>(cle: string, estValide: (valeur: unknown) => valeur is T, defaut: T): T {
  try {
    const brut = localStorage.getItem(cle)
    if (brut === null) return defaut
    const valeur: unknown = JSON.parse(brut)
    return estValide(valeur) ? valeur : defaut
  } catch {
    return defaut
  }
}

export function ecrire(cle: string, valeur: unknown): boolean {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur))
    return true
  } catch {
    return false
  }
}
