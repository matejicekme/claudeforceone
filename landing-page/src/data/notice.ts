import { t } from '../langue/langue.ts'
import brut from './notice.json'
import type { Notice, Phase } from './types'

export const notice: Notice = brut

function numero(titre: string): number {
  const index = notice.etapes.findIndex((etape) => etape.titre === titre)
  if (index < 0) throw new Error(`Étape absente de la notice : ${titre}`)
  return index + 1
}

/** Chaque phase commence à une étape nommée : insérer une étape dans la source ne décale rien. */
const debuts = [
  { id: 'fuselage', titre: 'Fuselage', premiere: 'Couper les tubes et joncs carbone' },
  { id: 'queue', titre: 'Queue', premiere: 'Planter la dérive sur son tube' },
  { id: 'ailes', titre: 'Ailes', premiere: "Coller l'aile gauche sur son tube" },
  { id: 'equipement', titre: 'Train, équipement et câblage', premiere: 'Percer le train' },
  { id: 'essais', titre: 'Essais au sol, hélice démontée', premiere: 'Tester les gouvernes, hélice démontée' },
  { id: 'montage', titre: 'Montage final et armement', premiere: 'Monter les ailes' },
  { id: 'suivi', titre: 'Contrôles et batterie', premiere: 'Contrôler après le premier essai moteur' },
]

export const phases: readonly Phase[] = debuts.map(({ id, titre, premiere }, index) => {
  const suivante = debuts[index + 1]
  return { id, titre: t(titre), de: numero(premiere), a: suivante ? numero(suivante.premiere) - 1 : notice.etapes.length }
})

/** Fiches signalées « Sécurité ». Le signalement s'ajoute au texte d'origine, il ne le remplace pas. */
export const titresSecurite: readonly string[] = [
  "Éprouver la clé d'aile",
  'Couper les tubes et joncs carbone',
  "Coller la prise d'armement",
  'Monter les tringles de queue',
  'Percer le train',
  'Fixer le train et les roues',
  'Installer le variateur sous la platine',
  'Installer platine, carte et récepteur',
  'Câbler la puissance',
  'Câbler la commande',
  'Tester les gouvernes, hélice démontée',
  'Tester le moteur, hélice démontée',
  'Poser le capot moteur',
  'Monter les ailes',
  'Sangler la batterie et centrer',
  'Fermer la verrière sans outil',
  "S'entraîner à ouvrir en urgence",
  "Monter l'hélice, fiche retirée",
  "Armer en dernier, depuis l'arrière",
  'Contrôler après le premier essai moteur',
  'Charger et stocker la LiPo',
]
