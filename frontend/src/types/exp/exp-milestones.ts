import { MAX_POKEMON_LEVEL } from 'sleepapi-common'

export const EXP_LEVEL_MILESTONES = [10, 25, 30, 50, 60, MAX_POKEMON_LEVEL]

export function nextMilestone(level: number): number {
  return EXP_LEVEL_MILESTONES.find((milestone) => milestone > level) ?? MAX_POKEMON_LEVEL
}
