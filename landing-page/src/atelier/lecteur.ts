import {
  Box3,
  CatmullRomCurve3,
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
  Scene,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { t } from '../langue/langue.ts'
import {
  decrire,
  deroule,
  estSticker,
  ETAPE_AILES,
  ETAPE_GOUVERNES,
  ETAPE_OUVERTURE,
  gestes,
  pieces,
  vueEtape,
} from './deroule.ts'
import { lireAretes, lireSurface } from './geometrie.ts'
import type { Temps, Triplet } from './types.ts'

const { clamp, degToRad } = MathUtils

const ENCRE = 0x232a52
const ACCENT = 0xc3213f
/** Coques rendues transparentes par « Voir à travers ». */
const COQUES = /^(fuse_|canopy$|cowl|wing_|st_fus|st_verr|st_capot)/
/** Retirées pour l'essai des gouvernes : la verrière et le capot ne sont pas encore posés. */
const PAS_ENCORE_POSEES = /^(canopy(?!_keeper)|latch_box|st_verr|cowl|st_capot)/

const etapesCablees = gestes.flatMap((geste, index) => (geste.fils ? [index + 1] : []))
export const montreFils = (numero: number) =>
  numero >= Math.min(...etapesCablees) && numero <= Math.max(...etapesCablees)

interface PieceEnScene {
  noeud: Group
  surface: Mesh
  aretes: LineSegments | null
  plein: MeshStandardMaterial
  fantome: MeshStandardMaterial
  boite: Box3
}

interface TempsCale extends Temps {
  depart: number
  duree: number
  recul: Vector3
}

interface Cadrage {
  centre: Vector3
  direction: Vector3
  rayon: number
}

export interface EtatLecteur {
  lecture: boolean
  avancement: number
  geste: string
}

const vecteur = ([x, y, z]: Triplet) => new Vector3(x, y, z)
const adoucir = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
const rampe = (t: number, debut: number, fin: number) => {
  const x = clamp((t - debut) / (fin - debut), 0, 1)
  return x * x * (3 - 2 * x)
}

/** Lecteur des animations de montage. Unités du modèle : le millimètre, z vers le haut, nez vers -y. */
export class LecteurMontage {
  transparence = false
  anime = false

  private readonly rendu: WebGLRenderer
  private readonly scene = new Scene()
  private readonly camera = new PerspectiveCamera(24, 1, 10, 20000)
  private readonly lampe = new DirectionalLight(0xffffff, 2.2)
  private readonly controles: OrbitControls
  private readonly parPiece = new Map<string, PieceEnScene>()
  private readonly fils = new Group()
  private readonly traits = {
    normal: new LineBasicMaterial({ color: ENCRE }),
    vif: new LineBasicMaterial({ color: ACCENT }),
    leger: new LineBasicMaterial({ color: ENCRE, transparent: true, opacity: 0.28, depthWrite: false }),
  }
  private readonly observateurs: (ResizeObserver | IntersectionObserver)[] = []

  private numero = 1
  private vitesse = 1
  private temps: TempsCale[] = []
  private visibles = new Set<string>()
  private instant = 0
  private total = 1
  private lecture = false
  private tempsActif = -1
  private cleCadrage = -1
  private premierCadrage = true
  /** Vrai dès que le lecteur a pris la caméra en main. */
  private libre = false
  private enMouvement = false
  private aRedessiner = true
  private trame = 0
  private precedent = 0
  private readonly vise: Cadrage = { centre: new Vector3(), direction: new Vector3(0.6, -0.7, 0.4), rayon: 900 }
  private readonly actuel: Cadrage = {
    centre: new Vector3(),
    direction: new Vector3(0.6, -0.7, 0.4).normalize(),
    rayon: 900,
  }
  private readonly toile: HTMLCanvasElement
  private readonly onEtat: (etat: EtatLecteur) => void
  private readonly mouvementReduit: boolean

  constructor(
    toile: HTMLCanvasElement,
    tampon: ArrayBuffer,
    onEtat: (etat: EtatLecteur) => void,
    mouvementReduit: boolean,
  ) {
    this.toile = toile
    this.onEtat = onEtat
    this.mouvementReduit = mouvementReduit
    this.rendu = new WebGLRenderer({ canvas: toile, antialias: true, alpha: true })
    this.camera.up.set(0, 0, 1)
    this.scene.add(new HemisphereLight(0xffffff, 0xb9b2c8, 2.1), this.lampe, this.lampe.target, this.fils)

    this.controles = new OrbitControls(this.camera, toile)
    this.controles.enableDamping = !mouvementReduit
    this.controles.addEventListener('start', () => {
      this.libre = true
    })
    this.controles.addEventListener('change', () => {
      this.aRedessiner = true
    })
    // La molette seule fait défiler la page ; Ctrl + molette zoome sur le modèle.
    toile.parentElement?.addEventListener('wheel', this.filtrerMolette, { capture: true, passive: true })

    this.construire(tampon)

    const tailles = new ResizeObserver(() => this.ajusterTaille())
    tailles.observe(toile)
    const presence = new IntersectionObserver(([entree]) => {
      cancelAnimationFrame(this.trame)
      if (!entree.isIntersecting) return
      this.precedent = performance.now()
      this.trame = requestAnimationFrame(this.boucler)
    })
    presence.observe(toile)
    this.observateurs.push(tailles, presence)
    this.ajusterTaille()
  }

  private readonly filtrerMolette = (evenement: WheelEvent) => {
    if (!evenement.ctrlKey) evenement.stopPropagation()
  }

  private construire(tampon: ArrayBuffer) {
    for (const piece of pieces) {
      const sticker = estSticker(piece.id)
      const plein = new MeshStandardMaterial({
        color: new Color(piece.couleur),
        roughness: 0.72,
        side: DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: sticker ? -3 : 1,
        polygonOffsetUnits: sticker ? -6 : 1,
      })
      const fantome = new MeshStandardMaterial({
        color: new Color(piece.couleur),
        roughness: 0.8,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
        side: DoubleSide,
      })
      const noeud = new Group()
      const surface = new Mesh(lireSurface(tampon, piece), plein)
      noeud.add(surface)
      const lignes = lireAretes(tampon, piece)
      const aretes = lignes && new LineSegments(lignes, this.traits.normal)
      if (aretes) noeud.add(aretes)
      this.scene.add(noeud)
      const origine = vecteur(piece.origine)
      const boite = new Box3(origine, origine.clone().add(vecteur(piece.taille)))
      this.parPiece.set(piece.id, { noeud, surface, aretes, plein, fantome, boite })
    }
  }

  private piece(id: string): PieceEnScene {
    const piece = this.parPiece.get(id)
    if (!piece) throw new Error(`Pièce absente du modèle : ${id}`)
    return piece
  }

  private boite(ids: Iterable<string>): Box3 {
    const boite = new Box3()
    for (const id of ids) boite.union(this.piece(id).boite)
    return boite
  }

  private piecesVisibles(numero: number): Set<string> {
    const { temps, montees, ensembles } = deroule[numero - 1]
    const { montre } = gestes[numero - 1]
    const { seules } = vueEtape(numero)

    if (temps.length) {
      const visibles = new Set(temps.flatMap(({ mobiles, base }) => [...mobiles, ...base]))
      const avant = deroule[numero - 2]?.ensembles
      for (const id of [...visibles]) avant?.get(id)?.forEach((voisine) => visibles.add(voisine))
      return visibles
    }
    if (seules) return new Set(seules)
    if (numero === ETAPE_GOUVERNES) return new Set([...montees].filter((id) => !PAS_ENCORE_POSEES.test(id)))
    if (montre) return new Set(montre)
    return new Set(numero > ETAPE_AILES ? montees : ensembles.get('fuse_2'))
  }

  ouvrir(numero: number, jouer: boolean) {
    this.numero = numero
    this.libre = false
    this.transparence = vueEtape(numero).transparence ?? false
    this.visibles = this.piecesVisibles(numero)

    let depart = 0.25
    this.temps = deroule[numero - 1].temps.map((temps) => {
      const axe = 'xyz'.indexOf(temps.depuis[1])
      const longueur = this.boite(temps.mobiles).getSize(new Vector3()).getComponent(axe)
      const distance = estSticker(temps.ajout[0]) ? 130 : clamp(longueur * 1.05 + 45, 70, 620)
      const recul = new Vector3().setComponent(axe, temps.depuis[0] === '+' ? distance : -distance)
      const duree = temps.glisse.some(Boolean) ? 1.9 : 1.35
      const cale = { ...temps, depart, duree, recul }
      depart += duree + 0.35
      return cale
    })
    if (numero === ETAPE_GOUVERNES) depart = 6.3
    if (numero === ETAPE_OUVERTURE) depart = 5.4
    this.total = depart
    this.anime = this.temps.length > 0 || numero === ETAPE_GOUVERNES || numero === ETAPE_OUVERTURE

    this.tirerFils(numero)
    this.instant = this.anime && this.mouvementReduit ? this.total : 0
    this.lecture = jouer && this.anime && !this.mouvementReduit
    this.tempsActif = -1
    this.cadrer(0, true)
    this.appliquer()
  }

  lire() {
    if (this.lecture) this.lecture = false
    else {
      if (this.instant >= this.total) this.instant = 0
      this.lecture = true
    }
    this.appliquer()
  }

  /** Avancement de 0 à 1. */
  aller(avancement: number) {
    this.lecture = false
    this.instant = avancement * this.total
    this.appliquer()
  }

  reglerVitesse(vitesse: number) {
    this.vitesse = vitesse
  }

  rendreTransparent(actif: boolean) {
    this.transparence = actif
    this.appliquer()
  }

  recadrer() {
    this.libre = false
    this.cadrer(Math.max(this.tempsActif, 0), true)
  }

  private tirerFils(numero: number) {
    for (const fil of [...this.fils.children] as Mesh<TubeGeometry, MeshStandardMaterial>[]) {
      fil.geometry.dispose()
      fil.material.dispose()
      this.fils.remove(fil)
    }
    if (!montreFils(numero)) return

    for (const { fils = [] } of gestes.slice(0, numero)) {
      for (const { couleurs, diametre, de, vers, par = [] } of fils) {
        de.forEach((point, rang) => {
          const ecart = rang - (de.length - 1) / 2
          const debut = vecteur(point)
          const fin = vecteur(vers[rang])
          const passage = par.map((p) => vecteur(p).add(new Vector3(ecart * diametre * 1.6, 0, 0)))
          if (!passage.length) {
            passage.push(debut.clone().lerp(fin, 0.5).add(new Vector3(ecart * 6, 0, 12 + rang * 3)))
          }
          const couleur = new Color(couleurs[rang % couleurs.length])
          if (couleur.getHex() === 0xff0000) couleur.set('#d8344f')
          if (couleur.getHex() === 0) couleur.set('#2b2f45')
          const courbe = new CatmullRomCurve3([debut, ...passage, fin])
          this.fils.add(
            new Mesh(
              new TubeGeometry(courbe, 40, diametre / 2, 8),
              new MeshStandardMaterial({ color: couleur, roughness: 0.6 }),
            ),
          )
        })
      }
    }
  }

  /** Cadre les pièces des poses partageant le même point de vue. */
  private cadrer(indexTemps: number, force: boolean) {
    const { cameras, cadre } = vueEtape(this.numero)
    const rang = this.temps[indexTemps]?.rang ?? 0
    const cles = Object.keys(cameras).map(Number)
    const cle = Math.max(...cles.filter((c) => c <= rang))
    if (!force && this.cleCadrage === cle) return
    this.cleCadrage = cle
    const suivante = Math.min(...cles.filter((c) => c > cle), Infinity)

    const zone = new Box3()
    if (this.temps.length) {
      for (const { rang: r, ajout, mobiles, recul } of this.temps) {
        if (r < cle || r >= suivante) continue
        const boite = this.boite(estSticker(ajout[0]) ? ajout : mobiles)
        zone.union(boite).union(boite.clone().translate(recul.clone().multiplyScalar(0.45)))
      }
    } else if (this.fils.children.length) {
      zone.copy(this.boite(['esc', 'bec', 'plug_socket', 'flight_board']))
    } else {
      zone.copy(this.boite(cadre ?? gestes[this.numero - 1].montre ?? this.visibles))
    }

    const direction = vecteur(cameras[cle]).normalize()
    const droite = new Vector3(0, 0, 1).cross(direction).normalize()
    const haut = direction.clone().cross(droite)
    const centre = zone.getCenter(new Vector3())
    const { aspect } = this.camera
    let rayon = 0
    for (let coin = 0; coin < 8; coin++) {
      const point = new Vector3(
        coin & 1 ? zone.max.x : zone.min.x,
        coin & 2 ? zone.max.y : zone.min.y,
        coin & 4 ? zone.max.z : zone.min.z,
      ).sub(centre)
      rayon = Math.max(
        rayon,
        Math.abs(point.dot(haut)) * Math.min(1, aspect),
        Math.abs(point.dot(droite)) / Math.max(aspect, 1),
      )
    }
    const ensemble = this.boite(this.visibles).getSize(new Vector3()).length()
    this.vise.centre.copy(centre)
    this.vise.direction.copy(direction)
    this.vise.rayon = Math.max(rayon * 1.2, Math.min(ensemble * 0.45, 105))

    if (this.premierCadrage || this.mouvementReduit) {
      this.premierCadrage = false
      this.actuel.centre.copy(this.vise.centre)
      this.actuel.direction.copy(this.vise.direction)
      this.actuel.rayon = this.vise.rayon
    }
    this.enMouvement = true
    this.aRedessiner = true
  }

  private placerCamera() {
    const { aspect, fov } = this.camera
    const vertical = degToRad(fov / 2)
    const angle = aspect < 1 ? Math.atan(Math.tan(vertical) * aspect) : vertical
    const { centre, direction, rayon } = this.actuel
    this.camera.position.copy(centre).addScaledVector(direction, rayon / Math.sin(angle))
    this.controles.target.copy(centre)
    this.camera.lookAt(centre)
  }

  /** Place chaque pièce pour l'instant courant. */
  private appliquer() {
    const actif = this.temps.findLastIndex(({ depart }) => this.instant >= depart)
    const cachees = new Set<string>()
    this.temps.slice(actif + 1).forEach(({ mobiles }) => mobiles.forEach((id) => cachees.add(id)))
    this.temps.slice(0, actif + 1).forEach(({ mobiles, base }) => {
      mobiles.forEach((id) => cachees.delete(id))
      base.forEach((id) => cachees.delete(id))
    })
    if (actif < 0) this.temps[0]?.base.forEach((id) => cachees.delete(id))

    for (const [id, { noeud }] of this.parPiece) {
      noeud.position.set(0, 0, 0)
      noeud.rotation.set(0, 0, 0)
      noeud.visible = this.visibles.has(id) && !cachees.has(id)
    }

    const vives = new Set<string>()
    for (const { depart, duree, glisse, recul, mobiles } of this.temps.slice(0, actif + 1)) {
      const part = clamp((this.instant - depart) / duree, 0, 1)
      if (part >= 1) continue
      const lateral = vecteur(glisse)
      const decalage = new Vector3()
      if (lateral.lengthSq() === 0) decalage.copy(recul).multiplyScalar(1 - adoucir(part))
      else if (part < 0.62) decalage.copy(recul).multiplyScalar(1 - adoucir(part / 0.62)).add(lateral)
      else decalage.copy(lateral).multiplyScalar(1 - adoucir((part - 0.62) / 0.38))
      mobiles.forEach((id) => {
        this.piece(id).noeud.position.copy(decalage)
        vives.add(id)
      })
    }

    if (this.numero === ETAPE_GOUVERNES) {
      this.battreGouvernes()
      gestes[this.numero - 1].montre?.forEach((id) => vives.add(id))
    }
    if (this.numero === ETAPE_OUVERTURE) this.ouvrirVerriere()

    for (const [id, { noeud, surface, aretes, plein, fantome }] of this.parPiece) {
      if (!noeud.visible) continue
      const enPose = vives.has(id) && this.temps[actif]?.ajout.includes(id)
      const voile = this.transparence && COQUES.test(id) && !enPose
      surface.material = voile ? fantome : plein
      surface.renderOrder = voile ? 2 : 0
      if (aretes) aretes.material = vives.has(id) ? this.traits.vif : voile ? this.traits.leger : this.traits.normal
    }

    if (this.temps.length && actif !== this.tempsActif) {
      this.tempsActif = actif
      if (!this.libre) this.cadrer(Math.max(actif, 0), false)
    }
    this.aRedessiner = true
    this.onEtat({ lecture: this.lecture, avancement: this.instant / this.total, geste: this.geste(actif) })
  }

  private geste(actif: number): string {
    const { instant } = this
    if (this.temps[actif]) return decrire(this.temps[actif])
    if (this.numero === ETAPE_GOUVERNES) return t(instant < 2.1 ? 'Ailerons' : instant < 4.2 ? 'Profondeur' : 'Direction')
    if (this.numero === ETAPE_OUVERTURE) {
      return t(
        instant < 1.6
          ? 'Tirer les 2 goupilles'
          : instant < 3.7
            ? 'Lever l’arrière, dégager la verrière'
            : 'Sortir la batterie',
      )
    }
    return ''
  }

  private tourner(ids: Iterable<string>, pivot: Triplet, axe: Vector3, angle: number) {
    const centre = vecteur(pivot)
    for (const id of ids) {
      const { noeud } = this.piece(id)
      noeud.setRotationFromAxisAngle(axe, angle)
      noeud.position.copy(centre).sub(centre.clone().applyAxisAngle(axe, angle))
    }
  }

  private idsSelon(motif: RegExp) {
    return [...this.parPiece.keys()].filter((id) => motif.test(id))
  }

  /** Débattement de chaque gouverne, avec sa tringle et son palonnier. */
  private battreGouvernes() {
    const angle = (debut: number) =>
      this.instant > debut && this.instant < debut + 2 ? Math.sin((this.instant - debut) * Math.PI) * degToRad(16) : 0
    const bras = (id: string, axe: number, pivot: number) => {
      const { min, max } = this.piece(id).boite
      const [bas, haut] = [min.getComponent(axe) - pivot, max.getComponent(axe) - pivot]
      return Math.abs(bas) > Math.abs(haut) ? bas : haut
    }
    const palonnier = (course: number, id: string) => Math.asin(clamp(-course / bras(id, 2, 12), -0.9, 0.9))

    const aileron = angle(0)
    const axeGauche = new Vector3(732, -46, 0).normalize()
    const axeDroit = new Vector3(-732, -46, 0).normalize()
    this.tourner(this.idsSelon(/^aileron_.*_r$|^st_aileron_.*g_/), [76, 155.5, -20], axeGauche, aileron)
    this.tourner(this.idsSelon(/^aileron_.*_l$|^st_aileron_.*d_/), [-76, 155.5, -20], axeDroit, aileron)

    const x = new Vector3(1, 0, 0)
    const profondeur = angle(2.1)
    this.tourner(this.idsSelon(/^elevator_|^joiner_tube$|^st_volet/), [0, 735, 10], x, profondeur)
    const courseProfondeur = -bras('elevator_horn', 2, 10) * 0.8 * Math.sin(profondeur)
    this.piece('rod_elev').noeud.position.y = courseProfondeur
    this.tourner(['arm_elev'], [45.2, 422, 12], x, palonnier(courseProfondeur, 'arm_elev'))

    const direction = angle(4.2)
    this.tourner(this.idsSelon(/^rudder|^st_direction/), [0, 800, 0], new Vector3(0, 0, 1), direction)
    const courseDirection = bras('rudder_horn', 0, 0) * 0.8 * Math.sin(direction)
    this.piece('rod_rudd').noeud.position.y = courseDirection
    this.tourner(['arm_rudd'], [-45.2, 422, 12], x, palonnier(courseDirection, 'arm_rudd'))
  }

  /** Ouverture d'urgence : goupilles, verrière, batterie. */
  private ouvrirVerriere() {
    const t = this.instant
    for (const [cote, sens] of [['r', 1], ['l', -1]] as const) {
      for (const id of [`latch_pin_${cote}`, `latch_flag_${cote}`]) {
        const { noeud } = this.piece(id)
        noeud.position.x = sens * 90 * rampe(t, 0.3, 1.3)
        if (t > 1.5) noeud.visible = false
      }
    }
    const verriere = this.idsSelon(/^canopy$|^canopy_hook|^latch_box|^st_verriere/)
    this.tourner(verriere, [0, -212, 53], new Vector3(1, 0, 0), degToRad(40) * rampe(t, 1.6, 2.7))
    const sortie = rampe(t, 2.7, 3.6)
    for (const id of verriere) {
      const { noeud } = this.piece(id)
      noeud.position.z += 170 * sortie
      noeud.position.y -= 60 * sortie
      if (t > 3.65) noeud.visible = false
    }
    this.piece('battery').noeud.position.z = 190 * rampe(t, 3.7, 5)
  }

  private ajusterTaille() {
    const { clientWidth: largeur, clientHeight: hauteur } = this.toile
    if (!largeur || !hauteur) return
    this.rendu.setPixelRatio(Math.min(devicePixelRatio, 2))
    this.rendu.setSize(largeur, hauteur, false)
    this.camera.aspect = largeur / hauteur
    this.camera.updateProjectionMatrix()
    if (!this.libre) this.placerCamera()
    this.aRedessiner = true
  }

  private readonly boucler = (maintenant: number) => {
    this.trame = requestAnimationFrame(this.boucler)
    const delta = Math.min((maintenant - this.precedent) / 1000, 0.1)
    this.precedent = maintenant

    if (this.lecture) {
      this.instant = Math.min(this.instant + delta * this.vitesse, this.total)
      if (this.instant >= this.total) this.lecture = false
      this.appliquer()
    }
    if (this.enMouvement && !this.libre) this.suivreCadrage(delta)
    this.controles.update()

    if (!this.aRedessiner) return
    this.aRedessiner = false
    this.lampe.position.copy(this.camera.position).add(new Vector3(300, -200, 900))
    this.lampe.target.position.copy(this.controles.target)
    this.rendu.render(this.scene, this.camera)
  }

  private suivreCadrage(delta: number) {
    const part = this.mouvementReduit ? 1 : 1 - Math.exp(-delta * 5)
    const { actuel, vise } = this
    actuel.centre.lerp(vise.centre, part)
    actuel.direction.lerp(vise.direction, part)
    // Deux vues opposées : on évite de passer par une direction nulle.
    if (actuel.direction.lengthSq() < 0.05) actuel.direction.x += 0.4
    actuel.direction.normalize()
    actuel.rayon += (vise.rayon - actuel.rayon) * part
    this.placerCamera()
    this.aRedessiner = true
    this.enMouvement = !(
      actuel.centre.distanceTo(vise.centre) < 0.3 &&
      actuel.direction.distanceTo(vise.direction) < 0.002 &&
      Math.abs(actuel.rayon - vise.rayon) < 0.3
    )
  }

  detruire() {
    cancelAnimationFrame(this.trame)
    this.observateurs.forEach((observateur) => observateur.disconnect())
    this.toile.parentElement?.removeEventListener('wheel', this.filtrerMolette, { capture: true })
    this.controles.dispose()
    this.tirerFils(0)
    for (const { surface, aretes, plein, fantome } of this.parPiece.values()) {
      surface.geometry.dispose()
      aretes?.geometry.dispose()
      plein.dispose()
      fantome.dispose()
    }
    Object.values(this.traits).forEach((trait) => trait.dispose())
    this.rendu.dispose()
  }
}
