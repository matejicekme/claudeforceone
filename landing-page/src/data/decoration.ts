import contexte from '../assets/stickers/contexte.svg'
import erreurs from '../assets/stickers/erreurs.svg'
import immatriculation from '../assets/stickers/immatriculation.svg'
import mascotte from '../assets/stickers/mascotte.svg'
import push from '../assets/stickers/push.svg'
import raison from '../assets/stickers/raison.svg'
import reflexion from '../assets/stickers/reflexion.svg'
import sceau from '../assets/stickers/sceau.svg'

export interface Sticker {
  image: string
  /** Texte alternatif : le contenu du sticker. */
  alt: string
  place: string
  format: 'grand' | 'texte'
  /** Sticker écrit en français : la page anglaise en donne le sens. */
  francais?: true
}

export const stickers: readonly Sticker[] = [
  { image: mascotte, alt: 'Un robot président : couronne en carton, monocle, moustache', place: 'Dessus de l’aile gauche', format: 'grand' },
  { image: sceau, alt: 'Sceau « HUMAN IN THE LOOP »', place: 'Dessus de l’aile droite', format: 'grand' },
  { image: erreurs, alt: 'Je peux faire des erreurs.', place: 'Dessus de l’aile gauche', format: 'texte', francais: true },
  { image: raison, alt: 'Vous avez tout à fait raison !', place: 'Dessous de l’aile gauche', format: 'texte', francais: true },
  { image: reflexion, alt: 'Réflexion en cours…', place: 'À côté du moteur', format: 'texte', francais: true },
  { image: contexte, alt: 'Fenêtre de contexte : 4 000 mAh', place: 'Au niveau de la batterie', format: 'texte', francais: true },
  { image: push, alt: 'git push --force', place: 'Sur la queue', format: 'texte' },
  { image: immatriculation, alt: 'F-IXME', place: 'Sur la dérive', format: 'texte' },
]
