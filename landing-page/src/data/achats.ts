import type { Boutique, Complement } from './types'

export const datePrix = 'Prix et stocks relevés les 22 et 23 décembre 2026'

export const boutiques: readonly Boutique[] = [
  {
    id: 'hobbyking',
    nom: 'HobbyKing',
    url: 'https://hobbyking.com/',
    articles: [
      'Moteur, référence HobbyKing',
      'Variateur, référence HobbyKing',
      'Servos, référence HobbyKing',
      'Batterie, référence HobbyKing',
      'Récepteur, référence HobbyKing',
      'BEC séparé, référence HobbyKing',
    ],
  },
  {
    id: 'flashrc',
    nom: 'Flash RC',
    url: 'https://www.flashrc.com/',
    articles: [
      'Hélice du moteur retenu',
      'Connecteurs XT90',
      'Charnières à axe MP JET 4,5 × 70 mm',
      'Embouts filetés M2 pour jonc de 4 mm, avec chapes métal',
    ],
  },
  {
    id: 'carbonetube',
    nom: 'carbonetube.net',
    url: 'https://carbonetube.net/',
    note: 'Longueur de chaque morceau plus bas.',
    articles: ['Tubes carbone, où les acheter', 'Jonc carbone 4 mm, 1 m'],
  },
  {
    id: 'bambulab',
    nom: 'Bambu Lab',
    url: 'https://eu.store.bambulab.com/fr',
    articles: ['Filament Bambu Lab PLA Aero blanc'],
  },
  {
    id: 'topmodel',
    nom: 'Topmodel',
    url: 'https://www.topmodel.fr/',
    articles: ['Train principal Topmodel Fibre EXTRA 1600'],
  },
  {
    id: 'visexpress',
    nom: 'vis-express',
    url: 'https://www.vis-express.fr/',
    articles: ['Goupilles bêta de rechange'],
  },
  {
    id: 'electronique',
    nom: 'Électronique et câblage, boutique au choix',
    articles: [
      'Carte de vol, hors HobbyKing',
      'Fil silicone 10 AWG',
      'Fil silicone 18 AWG',
      'Condensateur 1000 µF, 50 V, faible ESR',
      'Gaine thermorétractable et ruban rouge',
      'Rallonges de servo',
      'Sac ou coffret de charge LiPo',
    ],
  },
  {
    id: 'visserie',
    nom: 'Visserie et mécanique, boutique au choix',
    articles: [
      'Vis M4 × 30 et écrous M4',
      'Vis M4 × 20 et écrous M4',
      'Vis M4 × 30, rondelles et écrous freinés M4',
      'Vis M4 × 45, rondelles et écrou freiné',
      'Vis nylon M2,5 × 30 et écrous nylon',
      'Rondelles, écrou et écrou freiné M5',
      'Vis M3 × 10',
      'Vis M3 × 16 et écrous freinés M3',
      'Vis M3 × 25, écrou freiné et rondelles',
      'Vis M3 × 20, écrou freiné et rondelle large',
      'Écrou freiné au filetage du porte-hélice',
      'Vis autotaraudeuses M3 × 8',
      'Vis autotaraudeuses M3 × 10',
      'Vis autotaraudeuses M2 × 8',
      'Vis nylon M2,5 × 12 et écrous',
      'Tringles d\'aileron M2 avec 2 chapes',
    ],
  },
  {
    id: 'consommables',
    nom: 'Colles, films et consommables, boutique au choix',
    articles: [
      'Filament PETG',
      'Filament TPU 95A',
      'Époxy 30 min',
      'Colle cyano épaisse',
      'Colliers, frein filet, adhésif mousse',
      'Mousse adhésive 1,5 × 5 mm',
      'Ruban rouge 12 mm',
      'Sangles velcro 20 mm',
      'Vinyle adhésif fin pour imprimante UV',
    ],
  },
]

/**
 * Quantités lisibles quand le champ `count` de la source manque ou ne dit pas tout.
 * Toutes viennent de la note de l'article.
 */
export const quantites: Readonly<Record<string, string>> = {
  'Moteur, référence HobbyKing': '1',
  'Variateur, référence HobbyKing': '1',
  'Servos, référence HobbyKing': '4',
  'Batterie, référence HobbyKing': '1',
  'Récepteur, référence HobbyKing': '1',
  'BEC séparé, référence HobbyKing': '1',
  'Hélice du moteur retenu': '1',
  'Connecteurs XT90': '1 femelle, 2 mâles',
  'Carte de vol, hors HobbyKing': '1',
  'Fil silicone 10 AWG': '1,5 m',
  'Fil silicone 18 AWG': '0,5 m',
  'Goupilles bêta de rechange': '4 en tout',
  'Filament Bambu Lab PLA Aero blanc': '2 bobines',
  'Filament PETG': '600 g',
  'Filament TPU 95A': '30 g',
  'Époxy 30 min': '100 g',
  'Mousse adhésive 1,5 × 5 mm': '0,6 m',
  'Vinyle adhésif fin pour imprimante UV': '5 planches',
}

/** Pièces présentes dans le modèle 3D ou citées par la notice, mais absentes de sa liste d'achats. */
export const complements: readonly Complement[] = [
  {
    nom: 'Entretoises aluminium lisses 8 × 4,2 mm, longueur 12 mm',
    quantite: 4,
    note: 'Entre le support moteur et le nez, étape 3.',
  },
  {
    nom: 'Vis à œil DIN 444 M5 × 40, inox',
    quantite: 2,
    note: 'Verrou de verrière, étape 6. Mesurer l’œil reçu avant d’imprimer.',
  },
  {
    nom: 'Joncs carbone 4 mm, en 1 m',
    quantiteTexte: '3 en tout',
    note: 'La liste en compte 1, pour les pions. Ailerons, stabilisateur et tringles de queue en demandent 2 de plus, d’après les longueurs du modèle 3D.',
  },
  { nom: 'Palonniers de servo', quantite: 2, note: 'Pour la queue. Regarder d’abord dans la boîte des servos.' },
  { nom: 'Radio ELRS', quantite: 1, note: 'Demandée par le récepteur.' },
  { nom: 'Chargeur équilibreur LiPo 6S', quantite: 1, note: 'Réglable à 4 A au plus, étape 40.' },
]
