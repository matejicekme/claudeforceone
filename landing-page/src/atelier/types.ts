export type Triplet = readonly number[]
export type Action = 'glue' | 'screw' | 'press'

export interface Pose {
  pieces: string[]
  sur: string
  /** Côté d'où arrive la pièce : « +x », « -y »... */
  depuis: string
  action?: string
  /** Second mouvement, une fois la pièce en face de son logement. */
  glisse?: Triplet
}

export interface Faisceau {
  couleurs: string[]
  diametre: number
  de: Triplet[]
  vers: Triplet[]
  par?: Triplet[]
}

export interface Geste {
  poses: Pose[]
  montre?: string[]
  fils?: Faisceau[]
}

/** Index d'une pièce dans pieces.bin. Décalages en octets, suivis du nombre d'éléments. */
export interface PieceIndexee {
  id: string
  nom: string
  couleur: string
  origine: Triplet
  taille: Triplet
  sommets: Triplet
  normales: number
  /** Décalage, nombre, octets par indice (2 ou 4). */
  indices: Triplet
  aretes: Triplet
}

export interface Vue {
  cameras: Readonly<Record<number, Triplet>>
  transparence?: boolean
  cadre?: readonly string[]
  seules?: readonly string[]
}

/** Une pose animée, ou plusieurs stickers posés du même côté. */
export interface Temps {
  rang: number
  ajout: string[]
  /** Pièces posées et tout ce qui y est déjà fixé. */
  mobiles: Set<string>
  support: Set<string>
  base: Set<string>
  depuis: string
  glisse: Triplet
  action?: string
}

export interface EtapeAnimee {
  temps: Temps[]
  /** Pièces déjà montées à la fin de l'étape. */
  montees: Set<string>
  /** Pour chaque pièce, l'ensemble auquel elle est fixée. */
  ensembles: Map<string, Set<string>>
}
