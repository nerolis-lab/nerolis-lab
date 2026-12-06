import type { ExpCurve } from 'sleepapi-common'

export interface ExpCurveInfo {
  curve: ExpCurve
  label: string
  exampleSpecies: string
}

export const EXP_CURVES: ExpCurveInfo[] = [
  { curve: 'normal', label: 'Normal', exampleSpecies: 'BULBASAUR' },
  { curve: 'pseudo', label: 'Pseudo-legendary', exampleSpecies: 'LARVITAR' },
  { curve: 'legendary', label: 'Legendary', exampleSpecies: 'RAIKOU' },
  { curve: 'mythical', label: 'Mythical', exampleSpecies: 'DARKRAI' }
]
