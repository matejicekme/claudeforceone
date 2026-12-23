export interface Etape {
  titre: string
  texte: string
}

export interface Achat {
  nom: string
  note?: string
  quantite?: number
}

export interface Notice {
  preparation: Etape[]
  etapes: Etape[]
  outils: string[]
  achats: Achat[]
}

/** Groupe d'étapes consécutives. Bornes incluses, numérotées à partir de 1. */
export interface Phase {
  id: string
  titre: string
  de: number
  a: number
}

export interface Boutique {
  id: string
  nom: string
  url?: string
  note?: string
  /** Noms exacts des entrées `achats` de la notice. */
  articles: readonly string[]
}

export interface Complement extends Achat {
  /** Texte libre quand la quantité n'est pas un simple nombre d'unités. */
  quantiteTexte?: string
}
