import { langue } from '../langue/langue.ts'

/** Identifiant stable tiré d'un libellé : sert de clé aux cases cochées. */
export function slug(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** Découpe un texte en phrases sans perdre un caractère : la concaténation redonne l'original. */
export function phrases(texte: string): string[] {
  return texte.split(/(?<=[.!?] )(?=[\p{Lu}\d])/u)
}

export type Fragment = { type: 'texte'; valeur: string } | { type: 'lien'; url: string; site: string }

/** Isole les URL d'une note d'achat, sans avaler le point final de la phrase. */
export function decouperLiens(note: string): Fragment[] {
  return note
    .split(/(https?:\/\/\S*[^\s.,;)])/)
    .filter((morceau) => morceau !== '')
    .map((morceau) =>
      /^https?:\/\//.test(morceau)
        ? { type: 'lien', url: morceau, site: new URL(morceau).hostname.replace(/^www\./, '') }
        : { type: 'texte', valeur: morceau },
    )
}

export const nombre = (valeur: number) => valeur.toLocaleString(langue === 'en' ? 'en-US' : 'fr-FR')
