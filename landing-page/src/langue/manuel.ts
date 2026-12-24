const DEBUT = '<script id="donnees" type="application/json">'
const FIN = '</script>'

interface Donnees {
  before: { title: string; note?: string }[]
  steps: { title: string; note?: string }[]
  tools: string[]
  buy: { name: string; note?: string }[]
  parts: { n: string }[]
}

/**
 * Tire le manuel anglais du manuel français, qui reste la seule copie à tenir à jour.
 * Un texte nouveau ou modifié fait échouer la publication au lieu de rester en français.
 */
export function traduireManuel(
  page: string,
  textes: Readonly<Record<string, string>>,
  habillage: readonly (readonly string[])[],
): string {
  const traduire = (texte: string) => {
    const traduit = textes[texte]
    if (traduit === undefined) throw new Error(`Manuel, texte sans traduction : ${texte}`)
    return traduit
  }
  const note = (texte: string | undefined) => (texte ? { note: traduire(texte) } : {})

  const debut = page.indexOf(DEBUT) + DEBUT.length
  if (debut < DEBUT.length) throw new Error('Manuel : bloc de données introuvable')
  const fin = page.indexOf(FIN, debut)
  const donnees = JSON.parse(page.slice(debut, fin)) as Donnees
  const etape = <T extends Donnees['steps'][number]>(e: T) => ({ ...e, title: traduire(e.title), ...note(e.note) })
  const traduites: Donnees = {
    ...donnees,
    before: donnees.before.map(etape),
    steps: donnees.steps.map(etape),
    tools: donnees.tools.map(traduire),
    buy: donnees.buy.map((achat) => ({ ...achat, name: traduire(achat.name), ...note(achat.note) })),
    parts: donnees.parts.map((piece) => ({ ...piece, n: traduire(piece.n) })),
  }

  const habiller = (morceau: string) =>
    habillage.reduce((texte, [francais, anglais]) => texte.replaceAll(francais, () => anglais), morceau)
  for (const [francais] of habillage) {
    if (!page.includes(francais)) throw new Error(`Manuel, texte introuvable : ${francais}`)
  }
  return habiller(page.slice(0, debut)) + JSON.stringify(traduites) + habiller(page.slice(fin))
}
