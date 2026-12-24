import {
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { estSticker, pieces } from '../atelier/deroule.ts'
import { lireAretes, lireSurface } from '../atelier/geometrie.ts'
import type { Triplet } from '../atelier/types.ts'
import { t } from '../langue/langue.ts'
import { ecartDe } from './eclate.ts'

const { degToRad, smootherstep, smoothstep } = MathUtils

const ENCRE = 0x232a52
const ACCENT = 0xc3213f
const DUREE = 1.6
/** De trois quarts avant, un peu au-dessus. */
const DIRECTION = new Vector3(0.62, -0.68, 0.46).normalize()
const MARGE = 1.06
/** Au-delà, en pixels, un appui est un glissement et non un choix de pièce. */
const TOLERANCE = 6

interface PieceEnScene {
  nom: string
  noeud: Group
  surface: Mesh
  aretes: LineSegments | null
  ecart: Vector3
  coins: Vector3[]
}

const vecteur = ([x, y, z]: Triplet) => new Vector3(x, y, z)

/** Avion entier, assemblé ou éclaté. Unités du modèle : le millimètre, z vers le haut, nez vers -y. */
export class Maquette {
  private readonly rendu: WebGLRenderer
  private readonly scene = new Scene()
  private readonly camera = new PerspectiveCamera(24, 1, 10, 40000)
  private readonly lampe = new DirectionalLight(0xffffff, 2.2)
  private readonly controles: OrbitControls
  private readonly montees: PieceEnScene[] = []
  private readonly stickers = new Group()
  private readonly encres: MeshStandardMaterial[] = []
  private readonly trait = new LineBasicMaterial({ color: ENCRE })
  private readonly traitVif = new LineBasicMaterial({ color: ACCENT })
  private readonly tailles: ResizeObserver
  private readonly toile: HTMLCanvasElement
  private readonly onPiece: (nom: string) => void
  private readonly mouvementReduit: boolean

  /** 0 assemblé, 1 éclaté ; `part` est l'avancement de l'animation, `but` sa destination. */
  private part = 0
  private but = 0
  /** Cadrages entre lesquels la caméra glisse pendant l'animation. */
  private trajet: { depart: number; cibles: [Vector3, Vector3]; distances: [number, number] } | null = null
  /** Vrai dès que le visiteur a zoomé ou déplacé la vue : un redimensionnement ne la recadre plus. */
  private libre = false
  private choisie: PieceEnScene | null = null
  private appui: { x: number; y: number } | null = null
  private aRedessiner = true
  private trame = 0
  private precedent = performance.now()

  constructor(toile: HTMLCanvasElement, tampon: ArrayBuffer, onPiece: (nom: string) => void, mouvementReduit: boolean) {
    this.toile = toile
    this.onPiece = onPiece
    this.mouvementReduit = mouvementReduit
    this.rendu = new WebGLRenderer({ canvas: toile, antialias: true, alpha: true })
    this.camera.up.set(0, 0, 1)
    this.camera.position.copy(DIRECTION)
    this.scene.add(new HemisphereLight(0xffffff, 0xb9b2c8, 2.1), this.lampe, this.lampe.target, this.stickers)

    this.controles = new OrbitControls(this.camera, toile)
    this.controles.enableDamping = !mouvementReduit
    this.controles.minDistance = 250
    this.controles.maxDistance = 20000
    this.controles.addEventListener('start', () => {
      this.libre = true
    })
    this.controles.addEventListener('change', () => {
      this.aRedessiner = true
    })
    toile.addEventListener('pointerdown', this.appuyer)
    toile.addEventListener('pointerup', this.relacher)

    this.construire(tampon)
    this.tailles = new ResizeObserver(() => this.ajusterTaille())
    this.tailles.observe(toile)
    this.ajusterTaille()
    this.trame = requestAnimationFrame(this.boucler)
  }

  eclater(actif: boolean) {
    this.but = actif ? 1 : 0
    if (this.mouvementReduit) this.part = this.but
    this.choisir(null)
    this.viser(this.but)
  }

  recadrer() {
    this.camera.position.copy(this.controles.target).add(DIRECTION)
    this.libre = false
    this.trajet = null
    this.part = this.but
    this.ecarter()
    this.cadrer()
  }

  private construire(tampon: ArrayBuffer) {
    for (const piece of pieces) {
      const sticker = estSticker(piece.id)
      const matiere = new MeshStandardMaterial({
        color: new Color(piece.couleur),
        roughness: 0.72,
        side: DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: sticker ? -3 : 1,
        polygonOffsetUnits: sticker ? -6 : 1,
      })
      const surface = new Mesh(lireSurface(tampon, piece), matiere)
      const lignes = lireAretes(tampon, piece)
      const aretes = lignes && new LineSegments(lignes, this.trait)
      const noeud = new Group().add(surface)
      if (aretes) noeud.add(aretes)

      const ecart = ecartDe(piece.id)
      // Un sticker couvre parfois plusieurs tronçons : il s'efface au lieu de s'écarter.
      if (!ecart) {
        this.stickers.add(noeud)
        this.encres.push(matiere)
        continue
      }
      this.scene.add(noeud)
      const coins = Array.from({ length: 8 }, (_, coin) =>
        vecteur(piece.origine.map((valeur, axe) => valeur + ((coin >> axe) & 1 ? piece.taille[axe] : 0))),
      )
      this.montees.push({ nom: t(piece.nom), noeud, surface, aretes, ecart: vecteur(ecart), coins })
    }
  }

  private ecarter() {
    const ouverture = smootherstep(this.part, 0.08, 1)
    for (const { noeud, ecart } of this.montees) noeud.position.copy(ecart).multiplyScalar(ouverture)
    const encre = 1 - smoothstep(this.part, 0, 0.12)
    this.stickers.visible = encre > 0
    for (const matiere of this.encres) {
      matiere.opacity = encre
      matiere.transparent = encre < 1
    }
    this.aRedessiner = true
  }

  /** Centre et distance qui font tenir toutes les pièces à l'écran, sans changer l'angle de vue. */
  private cadrage(ouverture: number): { cible: Vector3; distance: number } {
    const points = this.montees.flatMap(({ coins, ecart }) =>
      coins.map((coin) => coin.clone().addScaledVector(ecart, ouverture)),
    )
    const vers = this.camera.position.clone().sub(this.controles.target).normalize()
    const droite = new Vector3().crossVectors(this.camera.up, vers).normalize()
    const haut = new Vector3().crossVectors(vers, droite)
    const milieu = (axe: Vector3) => {
      const valeurs = points.map((point) => point.dot(axe))
      return (Math.min(...valeurs) + Math.max(...valeurs)) / 2
    }
    const cible = new Vector3()
    for (const axe of [droite, haut, vers]) cible.addScaledVector(axe, milieu(axe))

    const vertical = Math.tan(degToRad(this.camera.fov / 2))
    const horizontal = vertical * this.camera.aspect
    let distance = 0
    for (const point of points) {
      point.sub(cible)
      const ecran = Math.max(Math.abs(point.dot(droite)) / horizontal, Math.abs(point.dot(haut)) / vertical)
      distance = Math.max(distance, ecran * MARGE + point.dot(vers))
    }
    return { cible, distance }
  }

  private placer(cible: Vector3, distance: number) {
    const vers = this.camera.position.clone().sub(this.controles.target).normalize()
    this.controles.target.copy(cible)
    this.camera.position.copy(cible).addScaledVector(vers, distance)
    this.aRedessiner = true
  }

  private cadrer() {
    const { cible, distance } = this.cadrage(this.but)
    this.placer(cible, distance)
  }

  private viser(ouverture: number) {
    this.libre = false
    if (this.mouvementReduit) {
      this.ecarter()
      this.cadrer()
      return
    }
    const { cible, distance } = this.cadrage(ouverture)
    const actuelle = this.controles.target.clone()
    this.trajet = {
      depart: this.part,
      cibles: [actuelle, cible],
      distances: [this.camera.position.distanceTo(actuelle), distance],
    }
  }

  private avancer(delta: number) {
    const sens = Math.sign(this.but - this.part)
    this.part += sens * Math.min(delta / DUREE, Math.abs(this.but - this.part))
    this.ecarter()
    if (!this.trajet) return
    // Le visiteur a repris la main : les pièces continuent, la caméra le laisse faire.
    if (this.libre) {
      this.trajet = null
      return
    }
    const { depart, cibles, distances } = this.trajet
    const fait = smootherstep(Math.abs(this.part - depart) / Math.abs(this.but - depart), 0, 1)
    this.placer(cibles[0].clone().lerp(cibles[1], fait), distances[0] + (distances[1] - distances[0]) * fait)
    if (this.part === this.but) this.trajet = null
  }

  private readonly appuyer = ({ clientX, clientY, isPrimary }: PointerEvent) => {
    this.appui = isPrimary ? { x: clientX, y: clientY } : null
  }

  private readonly relacher = ({ clientX, clientY }: PointerEvent) => {
    const { appui } = this
    this.appui = null
    if (!appui || Math.hypot(clientX - appui.x, clientY - appui.y) > TOLERANCE) return
    const zone = this.toile.getBoundingClientRect()
    const viseur = new Raycaster()
    viseur.setFromCamera(
      new Vector2(((clientX - zone.left) / zone.width) * 2 - 1, 1 - ((clientY - zone.top) / zone.height) * 2),
      this.camera,
    )
    const [touche] = viseur.intersectObjects(this.montees.map(({ surface }) => surface), false)
    this.choisir(this.montees.find(({ surface }) => surface === touche?.object) ?? null)
  }

  private choisir(piece: PieceEnScene | null) {
    if (this.choisie?.aretes) this.choisie.aretes.material = this.trait
    if (piece?.aretes) piece.aretes.material = this.traitVif
    this.choisie = piece
    this.onPiece(piece?.nom ?? '')
    this.aRedessiner = true
  }

  private ajusterTaille() {
    const { clientWidth: largeur, clientHeight: hauteur } = this.toile
    if (!largeur || !hauteur) return
    this.rendu.setPixelRatio(Math.min(devicePixelRatio, 2))
    this.rendu.setSize(largeur, hauteur, false)
    this.camera.aspect = largeur / hauteur
    this.camera.updateProjectionMatrix()
    if (this.trajet) this.viser(this.but)
    else if (!this.libre) this.cadrer()
    this.aRedessiner = true
  }

  private readonly boucler = (maintenant: number) => {
    this.trame = requestAnimationFrame(this.boucler)
    const delta = Math.min((maintenant - this.precedent) / 1000, 0.1)
    this.precedent = maintenant

    if (this.part !== this.but) this.avancer(delta)
    this.controles.update()

    if (!this.aRedessiner) return
    this.aRedessiner = false
    this.lampe.position.copy(this.camera.position).add(new Vector3(300, -200, 900))
    this.lampe.target.position.copy(this.controles.target)
    this.rendu.render(this.scene, this.camera)
  }

  detruire() {
    cancelAnimationFrame(this.trame)
    this.tailles.disconnect()
    this.toile.removeEventListener('pointerdown', this.appuyer)
    this.toile.removeEventListener('pointerup', this.relacher)
    this.controles.dispose()
    this.scene.traverse((objet) => {
      if (objet instanceof Mesh || objet instanceof LineSegments) objet.geometry.dispose()
      if (objet instanceof Mesh) (objet.material as MeshStandardMaterial).dispose()
    })
    this.trait.dispose()
    this.traitVif.dispose()
    this.rendu.dispose()
  }
}
