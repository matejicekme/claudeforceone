import dessous from '../assets/avion/dessous.webp'
import dessus from '../assets/avion/dessus.webp'
import cactus from '../assets/stickers/hublot-cactus.svg'
import lapin from '../assets/stickers/hublot-lapin.svg'
import president from '../assets/stickers/hublot-president.svg'
import rideau from '../assets/stickers/hublot-rideau.svg'
import { stickers } from '../data/decoration.ts'

const hublots = [
  { image: rideau, alt: 'Hublot : rideau tiré' },
  { image: lapin, alt: 'Hublot : passager rouge à deux oreilles jaunes' },
  { image: cactus, alt: 'Hublot : cactus en nœud papillon' },
  { image: president, alt: 'Hublot : le robot président' },
]

export function Decoration() {
  return (
    <section id="decoration" className="bande decoration">
      <div className="contenu">
        <h2>43 stickers, un protocole</h2>
        <p className="chapeau">
          Imprimés en UV sur cinq planches de 290 × 400 mm. Rouge dessus, violet étoilé dessous : c’est aussi le repère
          pour voir si l’avion vole sur le dos.
        </p>
        <ul className="stickers">
          {stickers.map(({ image, alt, place, format }) => (
            <li key={image} className={format}>
              <img src={image} alt={alt} loading="lazy" />
              <span>{place}</span>
            </li>
          ))}
        </ul>
        <figure className="hublots">
          <div>
            {hublots.map(({ image, alt }) => (
              <img key={alt} src={image} alt={alt} loading="lazy" />
            ))}
          </div>
          <figcaption>La verrière. Les passagers n’ont pas souhaité commenter.</figcaption>
        </figure>
        <div className="deux-faces">
          <figure>
            <img src={dessus} width="1028" height="865" loading="lazy" alt="Vue 3D du dessus : bouts d’ailes en rideau rouge" />
            <figcaption>Dessus</figcaption>
          </figure>
          <figure>
            <img src={dessous} width="1153" height="726" loading="lazy" alt="Vue 3D du dessous : bouts d’ailes violets à étoile dorée" />
            <figcaption>Dessous</figcaption>
          </figure>
        </div>
        <p className="chapeau">
          F-IXME est une fausse immatriculation : elle ne remplace pas le marquage obligatoire.
        </p>
      </div>
    </section>
  )
}
