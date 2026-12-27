import type { Triplet } from '../atelier/types.ts'

/**
 * Déplacement de chaque pièce dans la vue éclatée, en millimètres : x vers l'aile gauche, y vers la queue, z vers le haut.
 * Une pièce paire (suffixe _r ou _l) est décrite une fois, côté gauche de l'avion ; l'autre côté est son miroir.
 */
const ECARTS: Readonly<Record<string, Triplet>> = {
  // Nez, en file vers l'avant.
  fuse_1: [0, -130, 0],
  nut_ring: [0, 110, 0],
  spacer_1: [0, -165, 0],
  spacer_2: [0, -165, 0],
  spacer_3: [0, -165, 0],
  spacer_4: [0, -165, 0],
  firewall: [0, -200, 0],
  motor_shim: [0, -210, 0],
  motor: [0, -240, 0],
  cowl: [0, -380, 0],
  prop: [0, -395, 0],
  spinner_hub: [0, -420, 0],
  spinner: [0, -470, 0],

  // Fuselage central, électronique et verrière, empilés vers le haut.
  fuse_2: [0, 0, 0],
  bec: [0, 0, 155],
  esc: [0, 0, 155],
  battery_tray: [0, 0, 165],
  avionics_tray: [0, 0, 165],
  flight_board: [0, 0, 195],
  receiver: [0, 0, 195],
  battery: [0, 0, 200],
  canopy: [0, 0, 260],
  canopy_keeper: [0, 0, 20],
  canopy_hook: [0, 0, 190],
  latch_box: [60, 0, 190],
  latch_pin: [130, 0, 190],
  latch_flag: [150, 0, 190],
  latch_anchor: [30, 0, 85],
  eye_bolt: [30, 0, 120],
  plug_mount: [60, 0, 110],
  plug_socket: [95, 0, 110],
  arming_plug: [130, 0, 110],

  // Train, vers le bas.
  gear_plate: [0, 0, -150],
  gear_shim: [0, 0, -190],
  gear: [0, 0, -225],
  wheel_pant: [60, 0, -225],
  wheel: [110, 0, -225],
  tyre: [150, 0, -225],

  // Ailes, vers les bouts ; les tubes et les servos sortent par-dessous, les ailerons par l'arrière.
  main_tube: [0, 0, -75],
  wing_rib: [90, 0, 0],
  wing_inner: [140, 0, 0],
  wing_mid: [200, 0, 0],
  wing_outer: [260, 0, 0],
  wing_tip: [320, 0, 0],
  rear_tube: [220, 0, -75],
  servo_wing: [200, 0, -60],
  servo_hatch: [200, 0, -110],
  aileron_inner: [140, 90, 0],
  aileron_mid: [200, 90, 0],
  aileron_outer: [260, 90, 0],
  aileron_horn: [200, 90, -60],
  aileron_rod: [200, 250, 0],

  // Queue, vers l'arrière.
  fuse_3: [0, 130, 0],
  servo_elev: [60, 130, 0],
  arm_elev: [75, 130, 0],
  rod_elev: [105, 130, 0],
  servo_rudd: [-60, 130, 0],
  arm_rudd: [-75, 130, 0],
  rod_rudd: [-115, 130, 0],
  fuse_4: [0, 260, 0],
  stab: [110, 260, 0],
  stab_tube: [0, 260, -60],
  stab_pin: [0, 260, -60],
  elevator: [110, 330, 0],
  elevator_horn: [110, 330, -50],
  joiner_tube: [0, 360, 0],
  fin_tube: [0, 150, 120],
  fin: [0, 260, 120],
  rudder: [0, 340, 120],
  rudder_horn: [-45, 340, 120],
  tail_wheel: [0, 300, -90],
  tail_rim: [40, 300, -90],
  tail_tyre: [70, 300, -90],
}

/** Rend null pour une pièce sans place dans l'éclaté : les stickers, qui s'effacent. */
export function ecartDe(id: string): Triplet | null {
  if (id in ECARTS) return ECARTS[id]
  const [, base, cote] = /^(.+)_([rl])$/.exec(id) ?? []
  const ecart = ECARTS[base]
  if (!ecart) return null
  return cote === 'l' ? [-ecart[0], ecart[1], ecart[2]] : ecart
}
