export interface EtapeFabrication {
  titre: string
  texte: string
  /** Identifiant de la phase de la notice, ou « preparation ». */
  phase?: string
}

export const fabrication: readonly EtapeFabrication[] = [
  {
    titre: 'Tester avant de tout imprimer',
    texte:
      'Imprimer d’abord trois petites pièces, pour régler l’imprimante et vérifier que les servos, les tubes et les écrous s’y logent bien. Puis suspendre 27 kg au tube de carbone qui portera les ailes, pour s’assurer qu’il tient. Mieux vaut rater un cube qu’une aile.',
    phase: 'preparation',
  },
  {
    titre: 'Imprimer',
    texte:
      'PLA Aero à 245 °C et débit 0,6 pour les ailes et le fuselage, sur une seule paroi. PETG pour ce qui est chargé ou proche du moteur, TPU souple pour les pneus. Aucune section ne dépasse 310 mm. De fines cloisons internes portent les logements, donc aucun support en PLA Aero.',
  },
  {
    titre: 'Coller le fuselage',
    texte: 'Le carbone est coupé, le moteur vissé dans le nez, puis les quatre tronçons sont alignés sur des pions.',
    phase: 'fuselage',
  },
  {
    titre: 'Monter la queue',
    texte: 'Dérive, stabilisateurs, charnières à axe, servos et tringles en jonc carbone de 4 mm.',
    phase: 'queue',
  },
  {
    titre: 'Construire les ailes',
    texte: 'Quatre éléments par aile, un aileron en trois tronçons. Les ailes restent démontables.',
    phase: 'ailes',
  },
  {
    titre: 'Équiper et câbler',
    texte: 'Le train est percé et vissé, puis viennent le variateur, le BEC et le récepteur. La fiche d’armement coupe le moteur sans couper les servos.',
    phase: 'equipement',
  },
  {
    titre: 'Tester sans hélice',
    texte: 'Sens des gouvernes, tension sous charge, arrêt du moteur quand la radio s’éteint. L’hélice attend.',
    phase: 'essais',
  },
  {
    titre: 'Centrer, fermer, armer',
    texte: 'Batterie sanglée, équilibre mesuré, verrière verrouillée. L’hélice se monte en avant-dernier, la fiche en dernier.',
    phase: 'montage',
  },
  {
    titre: 'Faire vérifier, puis voler',
    texte:
      'Une personne qualifiée contrôle l’avion avant le premier vol. Débattements réduits pour commencer, puis un nouveau contrôle au sol.',
    phase: 'suivi',
  },
]
