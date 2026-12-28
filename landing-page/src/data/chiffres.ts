export interface Chiffre {
  valeur: string
  unite?: string
  libelle: string
  note?: string
}

export const chiffres: readonly Chiffre[] = [
  { valeur: '1600', unite: 'mm', libelle: 'Envergure', note: 'Ailes démontables.' },
  { valeur: '3,90', unite: 'kg', libelle: 'Masse prête à voler' },
  { valeur: '49,6', unite: 'dm²', libelle: 'Surface alaire', note: 'Soit environ 79 g/dm².' },
  { valeur: '10', libelle: 'Finesse maximale', note: 'Environ.' },
  { valeur: '28,6', unite: '%', libelle: 'Centrage', note: 'De la corde moyenne.' },
  { valeur: '7,8', unite: '%', libelle: 'Marge de stabilité', note: 'Environ. C’est vif pour un premier vol.' },
]

export const poussee = {
  poids: { grammes: 3900, affichage: '3900 g' },
  poussee: { grammes: 4714, affichage: '4714 g' },
  note: 'Poussée annoncée par le fabricant, en 6S avec une hélice 14x7. Soit environ 1,21 fois le poids.',
}

export interface Repere {
  vitesse: number
  libelle: string
  texte: string
}

export const vitesses: { max: number; reperes: readonly Repere[]; note: string } = {
  max: 120,
  reperes: [
    { vitesse: 39, libelle: '39 km/h', texte: 'décrochage en palier' },
    { vitesse: 105, libelle: '105 km/h', texte: 'au-delà, tirer à fond peut dépasser 8 g' },
  ],
  note: 'Valeurs approximatives. La clé d’aile est dimensionnée pour 8 g.',
}

export const solidite: readonly string[] = [
  'Clé d’aile : marge calculée d’environ 2,5 à 8 g, si le tube tient 400 MPa.',
  'Fixation du train : marge calculée de 2,05 pour une cible de 2, sur un atterrissage dur à 340 N par roue, avec une impression correcte.',
  'Support moteur : marge calculée de 2,17 pour une cible de 2, à pleine poussée avec une secousse de 10 g.',
  'Des vis en nylon sont prévues pour casser avant le fuselage. Le train acheté n’a pas été testé.',
]

export const nonSimule =
  'Ni simulés ni testés : le souffle de l’hélice, les rafales, les gouvernes braquées, la vrille, l’équilibrage du cône, les collages, la tenue des vis dans le PLA Aero et l’adhésion entre couches.'
