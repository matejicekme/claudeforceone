/** Relevé dans le modèle 3D le 28/12/2026. Masses calculées, en grammes par pièce. */
export interface PieceImprimee {
  nom: string
  nombre: number
  masse?: number
  parois: number
  remplissage: number
}

export interface LotImpression {
  matiere: string
  total: string
  pieces: readonly PieceImprimee[]
}

export const lots: readonly LotImpression[] = [
  {
    matiere: 'PLA Aero blanc',
    total: 'environ 1,3 kg',
    pieces: [
      { nom: 'Fuselage avant', nombre: 1, masse: 69.2, parois: 1, remplissage: 10 },
      { nom: 'Fuselage central', nombre: 1, masse: 122.7, parois: 1, remplissage: 10 },
      { nom: 'Fuselage arrière', nombre: 1, masse: 94.3, parois: 1, remplissage: 10 },
      { nom: 'Fuselage de queue', nombre: 1, masse: 53.7, parois: 1, remplissage: 6 },
      { nom: 'Capot moteur', nombre: 1, masse: 41.9, parois: 2, remplissage: 15 },
      { nom: 'Verrière', nombre: 1, masse: 46.7, parois: 1, remplissage: 6 },
      { nom: 'Aile intérieure', nombre: 2, masse: 107.2, parois: 1, remplissage: 3 },
      { nom: 'Aile médiane', nombre: 2, masse: 88.4, parois: 1, remplissage: 3 },
      { nom: 'Aile extérieure', nombre: 2, masse: 58.4, parois: 1, remplissage: 3 },
      { nom: 'Saumon', nombre: 2, masse: 14, parois: 1, remplissage: 8 },
      { nom: 'Aileron intérieur', nombre: 2, masse: 32.9, parois: 1, remplissage: 3 },
      { nom: 'Aileron médian', nombre: 2, masse: 28.1, parois: 1, remplissage: 3 },
      { nom: 'Aileron extérieur', nombre: 2, masse: 19.3, parois: 1, remplissage: 3 },
      { nom: 'Demi-stabilisateur', nombre: 2, masse: 32.3, parois: 1, remplissage: 3 },
      { nom: 'Demi-profondeur droite', nombre: 1, masse: 17.1, parois: 1, remplissage: 3 },
      { nom: 'Demi-profondeur gauche', nombre: 1, masse: 17.3, parois: 1, remplissage: 3 },
      { nom: 'Dérive', nombre: 1, masse: 30.4, parois: 1, remplissage: 3 },
      { nom: 'Gouverne de direction', nombre: 1, masse: 20.3, parois: 1, remplissage: 3 },
      { nom: 'Carénage de roue', nombre: 2, masse: 14.2, parois: 1, remplissage: 8 },
    ],
  },
  {
    matiere: 'PETG',
    total: 'environ 600 g',
    pieces: [
      { nom: 'Support moteur', nombre: 1, masse: 55, parois: 3, remplissage: 100 },
      { nom: 'Cale moteur', nombre: 1, masse: 15, parois: 4, remplissage: 100 },
      { nom: 'Anneau écrous moteur', nombre: 1, masse: 40.1, parois: 3, remplissage: 100 },
      { nom: 'Platine batterie', nombre: 1, masse: 45.3, parois: 3, remplissage: 25 },
      { nom: 'Platine carte de vol', nombre: 1, masse: 29.4, parois: 3, remplissage: 25 },
      { nom: 'Couple de train', nombre: 1, masse: 106.2, parois: 4, remplissage: 60 },
      { nom: 'Cale de train', nombre: 1, masse: 13.6, parois: 4, remplissage: 40 },
      { nom: 'Jante de roue', nombre: 2, masse: 16.1, parois: 4, remplissage: 40 },
      { nom: 'Béquille de queue', nombre: 1, masse: 15.3, parois: 5, remplissage: 100 },
      { nom: 'Jante de roulette', nombre: 1, masse: 2.4, parois: 4, remplissage: 100 },
      { nom: 'Cône d’hélice', nombre: 1, masse: 43.7, parois: 4, remplissage: 30 },
      { nom: 'Porte-cône', nombre: 1, masse: 10, parois: 6, remplissage: 100 },
      { nom: 'Nervure d’emplanture', nombre: 2, masse: 34.9, parois: 3, remplissage: 25 },
      { nom: 'Trappe de servo', nombre: 2, masse: 15.6, parois: 3, remplissage: 25 },
      { nom: 'Support de fiche d’armement', nombre: 1, masse: 6.7, parois: 3, remplissage: 25 },
      { nom: 'Guignol (3 longueurs)', nombre: 4, masse: 1.1, parois: 3, remplissage: 25 },
      { nom: 'Boîtier de goupille', nombre: 2, parois: 3, remplissage: 25 },
      { nom: 'Ancrage de verrou', nombre: 2, parois: 3, remplissage: 25 },
      { nom: 'Crochet de verrière', nombre: 2, parois: 3, remplissage: 25 },
      { nom: 'Gâche de crochet', nombre: 2, parois: 3, remplissage: 25 },
    ],
  },
  {
    matiere: 'TPU 95A',
    total: 'environ 30 g',
    pieces: [
      { nom: 'Pneu de roue', nombre: 2, masse: 11.1, parois: 2, remplissage: 12 },
      { nom: 'Pneu de roulette', nombre: 1, masse: 2.9, parois: 3, remplissage: 25 },
    ],
  },
]

export interface Coupe {
  section: string
  usage: string
  nombre: number
  longueur: number
}

/** Longueurs relevées dans le modèle 3D le 28/12/2026, en millimètres. */
export const coupes: readonly Coupe[] = [
  { section: 'Tube 20 × 17', usage: 'Clé d’aile', nombre: 1, longueur: 1000 },
  { section: 'Tube 10 × 8', usage: 'Tube arrière d’aile', nombre: 2, longueur: 700 },
  { section: 'Tube 8 × 6', usage: 'Stabilisateur', nombre: 1, longueur: 400 },
  { section: 'Tube 6 × 4', usage: 'Dérive', nombre: 1, longueur: 180 },
  { section: 'Tube 6 × 4', usage: 'Liaison des volets de profondeur', nombre: 1, longueur: 120 },
  { section: 'Jonc 4', usage: 'Ailerons', nombre: 2, longueur: 690 },
  { section: 'Jonc 4', usage: 'Tige avant de stabilisateur', nombre: 1, longueur: 200 },
  { section: 'Jonc 4', usage: 'Tringle de profondeur, sans les embouts', nombre: 1, longueur: 261 },
  { section: 'Jonc 4', usage: 'Tringle de direction, sans les embouts', nombre: 1, longueur: 327 },
  { section: 'Jonc 4', usage: 'Pions de fuselage', nombre: 12, longueur: 22 },
  { section: 'Jonc 4', usage: 'Pions des saumons', nombre: 2, longueur: 26 },
  { section: 'Jonc 4', usage: 'Broches entre panneaux d’aile', nombre: 4, longueur: 60 },
  { section: 'Jonc 4', usage: 'Broches des saumons', nombre: 2, longueur: 30 },
]
