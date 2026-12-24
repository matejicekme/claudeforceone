export type Langue = 'fr' | 'en'

/** Le français est la langue d'origine : ses textes, dans le code et la notice, servent de clés au dictionnaire. */
export let langue: Langue = 'fr'
let dictionnaire: Readonly<Record<string, string>> | null = null
let signalerAbsent = (texte: string) => console.warn('Texte sans traduction :', texte)

/** À appeler avant de charger la page : certains modules traduisent leurs textes dès leur import. */
export function parlerAnglais(textes: Readonly<Record<string, string>>, absent = signalerAbsent) {
  langue = 'en'
  dictionnaire = textes
  signalerAbsent = absent
}

/** Rend le texte dans la langue de la page, en remplaçant les {repères} par leurs valeurs. */
export function t(texte: string, valeurs: Readonly<Record<string, string | number>> = {}): string {
  const traduit = dictionnaire?.[texte]
  // Un nombre entier s'écrit pareil dans les deux langues.
  if (dictionnaire && traduit === undefined && !/^\d+$/.test(texte)) signalerAbsent(texte)
  return (traduit ?? texte).replace(/\{(\w+)\}/g, (repere, cle: string) => String(valeurs[cle] ?? repere))
}
