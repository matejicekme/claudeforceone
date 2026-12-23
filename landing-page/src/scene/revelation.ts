import {
  AmbientLight,
  Color,
  DirectionalLight,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { lireModele } from './modele.ts'

const { clamp, lerp, smoothstep, smootherstep, damp } = MathUtils

/** Déroulé, en secondes. */
const ASSEMBLAGE = { debut: 0.9, fin: 3.1 }
const LUMIERE = 2.95
const FIN = 4.6
/** Les stickers apparaissent en fondu, une fois l'avion blanc assemblé et éclairé. */
const STICKERS = { debut: LUMIERE + 0.25, fin: LUMIERE + 1.15 }

/** Part du défilement consacrée au démontage ; le reste fait tourner l'éclaté, de TOUR radians. */
const PART_DEMONTAGE = 0.55
const TOUR = 2.6

const COULEURS_STICKERS = new Set([0xd8344f, 0xf5b731, 0x6644b5, 0x434a72, 0x3fbfa6])
const COULEUR_CONE = 0xff5a47

interface Vue {
  azimut: number
  hauteur: number
  /** Multiplie la distance qui cadre l'avion entier. */
  recul: number
}

const VUE_DEPART: Vue = { azimut: -0.4, hauteur: 0.06, recul: 0.5 }
const VUE_FINALE: Vue = { azimut: 0.74, hauteur: 0.5, recul: 1 }

export interface Options {
  toile: HTMLCanvasElement
  /** Boîte que l'avion occupe une fois le film fini. */
  cadre: HTMLElement
  /** Bloc dont le défilement démonte l'avion : la scène y reste collée le temps de la course. */
  course: HTMLElement
  urlModele: string
  film: boolean
  onLumiere: () => void
}

export interface Revelation {
  rejouer: () => void
  detruire: () => void
}

/** Monte la scène et la lance. Rejette si WebGL ou le modèle manque : l'image fixe prend alors le relais. */
export async function creerRevelation({ toile, cadre, course, urlModele, film, onLumiere }: Options): Promise<Revelation> {
  const rendu = new WebGLRenderer({ canvas: toile, alpha: true, antialias: true })
  rendu.toneMapping = NeutralToneMapping
  rendu.setPixelRatio(Math.min(devicePixelRatio, 2))

  const pieces = await lireModele(urlModele)

  const scene = new Scene()
  const pmrem = new PMREMGenerator(rendu)
  const environnement = pmrem.fromScene(new RoomEnvironment(), 0.03)
  scene.environment = environnement.texture
  pmrem.dispose()

  const ambiance = new AmbientLight(0xffffff)
  const principale = new DirectionalLight(0xffffff)
  principale.position.set(1.8, 3, 2)
  const contreViolet = new DirectionalLight(0x9a7bff)
  contreViolet.position.set(-2.5, 1.4, -1.5)
  const contreRouge = new DirectionalLight(0xff3b5c)
  contreRouge.position.set(3, 0.4, -1.8)
  scene.add(ambiance, principale, contreViolet, contreRouge)

  // Le modèle a z vers le haut et le nez vers -y ; three.js a y vers le haut.
  const avion = new Group()
  const repere = new Group()
  repere.rotation.x = -Math.PI / 2
  avion.add(repere)
  scene.add(avion)

  const materiaux = new Map<number, MeshStandardMaterial>()
  const materiau = (couleur: number) => {
    const existant = materiaux.get(couleur)
    if (existant) return existant
    const sticker = COULEURS_STICKERS.has(couleur)
    const nouveau = new MeshStandardMaterial({
      color: new Color(couleur),
      roughness: sticker ? 0.5 : 0.36,
      metalness: 0,
      polygonOffset: sticker,
      polygonOffsetFactor: -6,
      polygonOffsetUnits: -120,
    })
    materiaux.set(couleur, nouveau)
    return nouveau
  }

  // L'hélice et son cône tournent ensemble autour de l'axe moteur.
  const [cone] = pieces.filter(({ couleur }) => couleur === COULEUR_CONE).sort((a, b) => a.centre.y - b.centre.y)
  const axe = cone?.centre ?? new Vector3()
  const helice = new Group()
  helice.position.set(axe.x, axe.y, axe.z)
  repere.add(helice)

  const morceaux: { objet: Mesh; base: Vector3; ecart: Vector3; retard: number; rotation: number }[] = []
  const stickers: Mesh[] = []

  pieces.forEach(({ couleur, geometrie, centre }, index) => {
    const objet = new Mesh(geometrie, materiau(couleur))
    const estHelice = centre.distanceTo(axe) < 0.055
    const base = estHelice ? axe.clone().negate() : new Vector3()
    objet.position.copy(base)
    ;(estHelice ? helice : repere).add(objet)

    // Un sticker n'est pas une pièce : il reste en place et passe en fondu.
    if (COULEURS_STICKERS.has(couleur)) {
      stickers.push(objet)
      return
    }

    // Éclaté : chaque pièce s'écarte du centre.
    const ecart = centre.clone().multiply(new Vector3(0.75, 1.15, 1.6))
    ecart.z += (centre.z >= 0 ? 1 : -1) * (0.05 + (index % 5) * 0.035)
    // Du centre vers les bouts.
    const retard = clamp(centre.length() / 0.85, 0, 1) * 0.55
    morceaux.push({ objet, base, ecart, retard, rotation: ((index % 7) - 3) * 0.12 })
  })
  const encres = [...materiaux].filter(([couleur]) => COULEURS_STICKERS.has(couleur)).map(([, m]) => m)

  const camera = new PerspectiveCamera(26, 1, 0.3, 30)
  const cible = new Vector3()

  let largeur = 1
  let hauteur = 1
  let recul = 4
  let centreFinal = { x: 0, y: 0 }

  const mesurer = () => {
    const zone = toile.getBoundingClientRect()
    const boite = cadre.getBoundingClientRect()
    if (zone.width === 0 || zone.height === 0) return
    largeur = zone.width
    hauteur = zone.height
    rendu.setSize(largeur, hauteur, false)
    camera.aspect = largeur / hauteur
    // Distance à laquelle l'avion (environ 1,42 m vu de trois quarts) remplit la largeur du cadre.
    const demiAngle = Math.tan(MathUtils.degToRad(camera.fov / 2))
    recul = (1.42 * hauteur) / (2 * demiAngle * boite.width)
    centreFinal = {
      x: boite.left + boite.width / 2 - zone.left - largeur / 2,
      y: boite.top + boite.height / 2 - zone.top - hauteur / 2,
    }
  }

  let temps = film ? 0 : FIN
  let allume = false
  let azimutLibre = 0
  let azimutVoulu = 0
  let attente = 0
  let trame = 0
  let precedent = 0
  let demontage = 0
  let visible = true

  const dessiner = (instant: number) => {
    trame = requestAnimationFrame(dessiner)
    const delta = Math.min((instant - precedent) / 1000, 0.1)
    precedent = instant
    temps += delta

    if (!allume && temps >= LUMIERE) {
      allume = true
      onLumiere()
    }

    // La molette avance par crans : l'amortissement en fait un mouvement continu.
    const voulu = damp(demontage, defilement(), 9, delta)
    if (Math.abs(voulu - demontage) > 0.0004) {
      demontage = voulu
      document.documentElement.style.setProperty('--demontage', clamp(demontage / PART_DEMONTAGE, 0, 1).toFixed(3))
      course.toggleAttribute('data-demonte', demontage > 0.1)
    }
    // Le défilement démonte d'abord l'avion, puis la caméra tourne autour de l'éclaté.
    const ouverture = Math.min(1, demontage / PART_DEMONTAGE)
    const tour = smoothstep(demontage, PART_DEMONTAGE * 0.85, 1) * TOUR

    for (const { objet, base, ecart, retard, rotation } of morceaux) {
      const duree = ASSEMBLAGE.fin - ASSEMBLAGE.debut
      const debut = ASSEMBLAGE.debut + retard * duree
      const film = 1 - smootherstep(temps, debut, debut + duree * 0.42)
      // Démontage dans l'ordre inverse, une fois les stickers effacés : les bouts partent en premier.
      const depart = 0.1 + (0.55 - retard) * 0.55
      const reste = Math.max(film, smootherstep(ouverture, depart, depart + 0.58) * 0.8)
      objet.position.copy(base).addScaledVector(ecart, reste)
      objet.rotation.y = rotation * reste
    }

    const encre = smoothstep(temps, STICKERS.debut, STICKERS.fin) * (1 - smoothstep(ouverture, 0.01, 0.13))
    for (const m of encres) {
      m.opacity = encre
      m.transparent = encre < 1
    }
    for (const sticker of stickers) sticker.visible = encre > 0.01

    const lumiere = smoothstep(temps, LUMIERE - 0.1, LUMIERE + 0.5)
    const eclat = lumiere * (1 - smoothstep(temps, LUMIERE + 0.3, LUMIERE + 1.3))
    const apparition = smoothstep(temps, 0, 0.9)
    ambiance.intensity = lerp(0, 0.25, lumiere)
    principale.intensity = lerp(0.05, 1.15, lumiere) + eclat * 2
    contreViolet.intensity = lerp(5 * apparition, 0.7, lumiere)
    contreRouge.intensity = lerp(4 * apparition, 0.4, lumiere)
    scene.environmentIntensity = lerp(0.05 * apparition, 0.42, lumiere)

    const approche = smootherstep(temps, 0.4, FIN - 0.4)
    const repos = smoothstep(temps, FIN - 0.6, FIN + 1)
    attente += delta * repos
    azimutLibre = damp(azimutLibre, azimutVoulu, 7, delta)
    const azimut = lerp(VUE_DEPART.azimut, VUE_FINALE.azimut, approche) + Math.sin(attente * 0.45) * 0.13 + azimutLibre + ouverture * 0.9 + tour
    // Démontage : léger recul pour laisser partir les pièces, puis plongée sur le fuselage ouvert.
    const plongee = smootherstep(ouverture, 0.3, 1)
    const elevation = lerp(VUE_DEPART.hauteur, VUE_FINALE.hauteur, approche) + plongee * 0.12
    // De face ou de dos, l'envergure prend toute la largeur : la caméra recule pour dégager le texte.
    const degagement = 1 + 0.26 * Math.min(1, 2 * Math.sin(azimutLibre) ** 2)
    const distance = recul * lerp(VUE_DEPART.recul, VUE_FINALE.recul, approche) * degagement * lerp(1 + smoothstep(ouverture, 0, 0.4) * 0.15, largeur > hauteur ? 0.62 : 0.95, plongee)

    avion.position.y = Math.sin(attente * 1.1) * 0.012
    avion.rotation.z = Math.sin(attente * 0.8) * 0.03
    helice.rotation.y +=
      delta * 16 * smoothstep(temps, ASSEMBLAGE.fin - 0.2, FIN) * (1 - smoothstep(ouverture, 0, 0.12))

    // Le fuselage éclaté s'étire vers la queue : on vise la partie avant, où sont la batterie et l'électronique.
    cible.set(0, plongee * 0.06, plongee * 0.12)
    camera.position.set(
      Math.sin(azimut) * Math.cos(elevation) * distance,
      Math.sin(elevation) * distance,
      Math.cos(azimut) * Math.cos(elevation) * distance,
    )
    camera.position.add(cible)
    camera.lookAt(cible)
    // Décale l'image, pas la caméra : la perspective reste celle d'un plan centré.
    const decalage = approche * (1 - smootherstep(ouverture, 0, 0.7))
    camera.setViewOffset(largeur, hauteur, -centreFinal.x * decalage, -centreFinal.y * decalage, largeur, hauteur)
    rendu.render(scene, camera)
  }

  const lancer = () => {
    cancelAnimationFrame(trame)
    if (!visible || document.hidden) return
    precedent = performance.now()
    trame = requestAnimationFrame(dessiner)
  }

  /** 0 en haut de page, 1 quand la course est finie. */
  const defilement = () => {
    const collee = course.firstElementChild
    if (!collee) return 0
    const bloc = course.getBoundingClientRect()
    const libre = bloc.height - collee.getBoundingClientRect().height
    const haut = parseFloat(getComputedStyle(collee).top) || 0
    return libre > 0 ? clamp((haut - bloc.top) / libre, 0, 1) : 0
  }

  let saisie: { id: number; x: number; depart: number } | null = null
  const saisir = (e: PointerEvent) => {
    if (temps < FIN) return
    saisie = { id: e.pointerId, x: e.clientX, depart: azimutVoulu }
    toile.setPointerCapture(e.pointerId)
  }
  const tourner = (e: PointerEvent) => {
    if (saisie?.id === e.pointerId) azimutVoulu = saisie.depart - (e.clientX - saisie.x) * 0.008
  }
  const lacher = () => {
    saisie = null
  }
  toile.addEventListener('pointerdown', saisir)
  toile.addEventListener('pointermove', tourner)
  toile.addEventListener('pointerup', lacher)
  toile.addEventListener('pointercancel', lacher)

  const tailles = new ResizeObserver(mesurer)
  tailles.observe(toile)
  tailles.observe(cadre)
  // Hors de l'écran, la scène ne consomme rien.
  const presence = new IntersectionObserver(([entree]) => {
    visible = entree.isIntersecting
    lancer()
  })
  presence.observe(toile)
  document.addEventListener('visibilitychange', lancer)

  mesurer()
  lancer()

  return {
    rejouer() {
      temps = 0
      attente = 0
      azimutLibre = 0
      azimutVoulu = 0
      allume = false
      lancer()
    },
    detruire() {
      cancelAnimationFrame(trame)
      document.documentElement.style.removeProperty('--demontage')
      tailles.disconnect()
      presence.disconnect()
      document.removeEventListener('visibilitychange', lancer)
      toile.removeEventListener('pointerdown', saisir)
      toile.removeEventListener('pointermove', tourner)
      toile.removeEventListener('pointerup', lacher)
      toile.removeEventListener('pointercancel', lacher)
      pieces.forEach(({ geometrie }) => geometrie.dispose())
      materiaux.forEach((m) => m.dispose())
      environnement.dispose()
      rendu.dispose()
    },
  }
}
