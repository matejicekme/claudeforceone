import textes from './en.json'
import { parlerAnglais } from './langue.ts'

// La page se charge ensuite seulement : ses modules trouvent le dictionnaire en place.
parlerAnglais(textes)
void import('../maquette/main.tsx')
