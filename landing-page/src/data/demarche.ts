export interface Point {
  titre: string
  texte: string
}

export const demarche: readonly Point[] = [
  {
    titre: 'Une demande simple',
    texte:
      'Un avion de voltige de 1600 mm, imprimé à la maison, avec de l’électronique HobbyKing. Le reste relevait du détail.',
  },
  {
    titre: 'Léger d’abord',
    texte: 'Une seule paroi imprimée pour les ailes et le fuselage, et des tubes de carbone là où ça force.',
  },
  {
    titre: 'Pensé pour le terrain',
    texte:
      'Des ailes démontables, une verrière qui s’ouvre sans outil et une fiche qui coupe le moteur sans couper les servos.',
  },
]
