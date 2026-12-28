export interface Changement {
  titre: string
  texte: string
}

export interface Version {
  /** Jour de la mise à jour, heure de Paris, au format AAAA-MM-JJ. */
  date: string
  changements: readonly Changement[]
  /** À remplir quand une pièce déjà publiée change : ce que doit refaire quelqu'un qui a commencé à imprimer. */
  aReimprimer?: string
}

/** De la plus récente à la plus ancienne. Chaque mise à jour du site, du modèle ou de la documentation ajoute ici son entrée. */
export const versions: readonly Version[] = [
  {
    date: '2026-12-28',
    changements: [
      {
        titre: 'Des ailes qui s’emboîtent',
        texte:
          'Les panneaux et le saumon se collaient bout à bout. Un tenon de 8 mm entre maintenant dans la pièce suivante, et de petits ergots la clipsent pendant le collage. Une broche en carbone renforce les joints entre panneaux. Essayé en vrai sur deux pièces courtes, sauf le joint du saumon. Masse calculée : 3,88 kg, centrage inchangé à 28,5 %.',
      },
      {
        titre: 'Saumons refaits',
        texte:
          'Un premier saumon a raté : ses cloisons internes laissaient des gouttes que la buse heurtait, et la peau s’ouvrait. La nouvelle version n’a plus de cloisons.',
      },
      {
        titre: 'Quatre essais courts',
        texte:
          'À imprimer avant les grandes pièces : un morceau de saumon, un tenon et sa poche à assembler à blanc, puis un bout d’aile à clipser dans le saumon. Ils sont dans le dossier de calibration.',
      },
      {
        titre: 'Fuselage mieux soutenu à l’impression',
        texte:
          'Les cloisons des tronçons 10, 11 et 12 sont corrigées. Il y a 21 languettes à couper avant collage, au lieu de 15.',
      },
      {
        titre: 'Préréglage d’impression à réimporter',
        texte:
          'La buse heurtait légèrement une pièce d’essai pendant les déplacements rapides, sans abîmer la peau. En PLA Aero, ils passent de 1000 à 300 mm/s, avec une accélération réduite de moitié. Ces valeurs ne sont pas encore testées. Les fichiers 3MF ne changent pas.',
      },
    ],
    aReimprimer: 'Les onze fichiers 01 à 08, 10, 11 et 12. Les 05 à 08 ont changé une seconde fois dans la journée, pour l’emboîtement du saumon. Une même aile ne doit pas mélanger deux versions.',
  },
  {
    date: '2026-12-27',
    changements: [
      {
        titre: 'Plus d’impression dans le vide',
        texte:
          'De fines cloisons à 45° portent maintenant les charnières, les logements de servo, les tubes et les fentes. Les pièces en PLA Aero s’impriment sans support, gouvernes et carénages compris. Contrôlé couche par couche au tranchage, pas encore imprimé. Masse calculée : 3,85 kg, centrage 28,5 %.',
      },
      {
        titre: 'Moteur Dualsky ECO 4120C V2',
        texte:
          'Il remplace le PROPDRIVE V2 4258, presque introuvable. Le support accepte maintenant plusieurs moteurs, avec une cale imprimée. Masse calculée : 3,84 kg, centrage 28,1 %.',
      },
      {
        titre: 'Kit de calibration PLA Aero',
        texte:
          'Quatre essais pour régler le filament avant les grandes pièces. Le test de débit tient en 5 boîtes à mesurer sans rien découper, à la place de la tour prévue au départ.',
      },
      {
        titre: 'Liste d’achats complétée',
        texte: 'Trois joncs de carbone au lieu d’un, 4 entretoises et 2 vis à œil manquaient.',
      },
      {
        titre: 'Notice d’impression corrigée',
        texte: 'Les supports sont à cocher à la main : Bambu Studio les perd à l’ouverture des 3MF.',
      },
      { titre: 'Notes de version', texte: 'Cette section, qui reprend aussi les étapes précédentes.' },
    ],
    aReimprimer:
      'Support moteur et porte-cône, et la cale moteur qui est nouvelle. Les pièces en PLA Aero et les trappes de servo ont une nouvelle version. Celles déjà imprimées et saines restent utilisables, à deux paires près : fuselage avant et capot, aile médiane et trappe de servo doivent être de la même version.',
  },
  {
    date: '2026-12-24',
    changements: [{ titre: 'Version anglaise', texte: 'Le site, le modèle 3D et le manuel existent aussi en anglais.' }],
  },
  {
    date: '2026-12-23',
    changements: [
      {
        titre: 'Mise en ligne',
        texte: 'Ouverture du site, avec la notice animée, les fichiers 3MF, la notice d’impression et le code sur GitHub.',
      },
      {
        titre: 'Manuel et modèle 3D',
        texte: 'Un manuel de montage en 40 étapes, lisible hors ligne, et une vue éclatée de l’avion à faire tourner.',
      },
      {
        titre: 'Train, roues et cône',
        texte:
          'Roues, roulette et cône deviennent imprimables. Un train entièrement imprimé ajoutait environ 340 g : un train en fibre de verre du commerce l’a remplacé. Masse calculée : 3,83 kg.',
      },
      {
        titre: 'Charnière d’aileron',
        texte: 'La charnière extérieure était décalée de 10 mm et ne se serait pas montée. Corrigé.',
      },
      { titre: 'Variateur de 80 A', texte: 'Il remplace le modèle de 100 A : plus léger, moins cher et suffisant pour le moteur.' },
      { titre: 'Stickers, deuxième série', texte: 'Moins de blagues, et aucune expliquée. 43 stickers sur 5 planches.' },
    ],
  },
  {
    date: '2026-12-22',
    changements: [
      {
        titre: 'Premier modèle',
        texte:
          'Le premier calcul annonçait 11,8 kg, surtout à cause de pièces comptées pleines. Une fois la structure allégée : environ 3,44 kg.',
      },
      {
        titre: 'Contrôle de sécurité',
        texte:
          'Ajout d’une fiche d’armement loin de l’hélice, de tringles de queue en carbone, d’un support moteur renforcé et d’un BEC séparé.',
      },
      {
        titre: 'Soufflerie virtuelle',
        texte: 'Premières estimations du décrochage, de la stabilité et de la finesse.',
      },
      {
        titre: 'Verrière sans outil',
        texte: 'Deux crochets et deux goupilles à ruban rouge remplacent les 4 vis, pour sortir vite la batterie.',
      },
      { titre: 'Un nom', texte: 'AeroSmith devient Claude Force ONE.' },
    ],
  },
]
