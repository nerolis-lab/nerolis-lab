import { nextMilestone } from '@/types/exp/exp-milestones'
import { defineStore } from 'pinia'
import {
  applyFixedExp,
  calculateCandiesToLevel,
  calculateLevelFromCandies,
  calculateNapIslandExp,
  calculateSleepExp,
  CANDY_BOOST_EXP_MULTIPLIER,
  FULL_CANDY_BOOST_CANDIES_PER_WEEK,
  FULL_CANDY_BOOST_SHARD_MULTIPLIER,
  getExpCurve,
  getExpToNextLevel,
  MAX_POKEMON_LEVEL,
  MINI_CANDY_BOOST_CANDIES_PER_WEEK,
  MINI_CANDY_BOOST_SHARD_MULTIPLIER,
  uuid,
  type ExpCurve,
  type PokemonInstance
} from 'sleepapi-common'

export type ExpPlanStepType = 'candySpend' | 'miniCandyBoost' | 'fullCandyBoost' | 'napIsland' | 'sleepExp'

export type ExpPlanStepMode = 'target' | 'quantity'

const DEFAULT_QUANTITIES: Partial<Record<ExpPlanStepType, number>> = { napIsland: 7 }

export function defaultQuantity(type: ExpPlanStepType): number {
  return DEFAULT_QUANTITIES[type] ?? 1
}

export interface ExpPlanStep {
  id: string
  type: ExpPlanStepType
  mode: ExpPlanStepMode
  target?: number // user-entered; unset means the next level milestone
  quantity?: number // candies (candy steps) / days (nap island) / nights (sleep exp)
  sleepScore?: number // sleepExp only, 1-100, default 100
  sleepExpBonusCount?: number // sleepExp only
  napIslandTicket?: boolean // napIsland only
}

export interface ExpStepResult {
  step: ExpPlanStep
  startingLevel: number
  target?: number // step.target (or the next milestone) raised to at least the level after startingLevel
  resultingLevel: number
  candies: number
  shards: number
  units?: number // weeks a candy boost step takes (when over one week), or days/nights a target-mode nap island or sleep EXP step needs
}

export interface ExpCalculatorState {
  pokemonInstance?: PokemonInstance
  manualNatureModifier: number
  manualExpCurve: ExpCurve
  startingLevel: number
  expToNextLevel?: number // EXP still needed for startingLevel + 1; unset means a fresh level
  planSteps: ExpPlanStep[]
}

const defaultState = (attrs?: Partial<ExpCalculatorState>): ExpCalculatorState => ({
  pokemonInstance: undefined,
  manualNatureModifier: 1,
  manualExpCurve: 'normal',
  startingLevel: 15, // most Pokemon are caught around level 15
  expToNextLevel: undefined,
  planSteps: [],
  ...attrs
})

interface LevelProgress {
  level: number
  expToNextLevel?: number
}

interface StepOutcome extends LevelProgress {
  candies: number
  shards: number
  units?: number
}

function effectiveTarget(step: ExpPlanStep, startingLevel: number): number | undefined {
  if (step.mode !== 'target') {
    return undefined
  }
  const target = step.target ?? nextMilestone(startingLevel)
  return Math.min(Math.max(target, startingLevel + 1), MAX_POKEMON_LEVEL)
}

// smallest number of days/nights whose EXP gets from the starting progress to targetLevel
function unitsToReachLevel(
  expForUnits: (units: number) => number,
  start: LevelProgress,
  targetLevel: number,
  curve: ExpCurve
): number {
  if (start.level >= targetLevel) {
    return 0
  }
  const reaches = (units: number) =>
    applyFixedExp({
      startingLevel: start.level,
      expToNextLevel: start.expToNextLevel,
      curve,
      expGained: expForUnits(units)
    }).level >= targetLevel

  let high = 1
  while (!reaches(high)) {
    high *= 2
  }
  let low = Math.floor(high / 2) + 1
  while (low < high) {
    const mid = Math.floor((low + high) / 2)
    if (reaches(mid)) {
      high = mid
    } else {
      low = mid + 1
    }
  }
  return high
}

interface CandyBoost {
  candiesPerWeek: number
  shardMultiplier: number
}

const CANDY_BOOSTS: Partial<Record<ExpPlanStepType, CandyBoost>> = {
  miniCandyBoost: {
    candiesPerWeek: MINI_CANDY_BOOST_CANDIES_PER_WEEK,
    shardMultiplier: MINI_CANDY_BOOST_SHARD_MULTIPLIER
  },
  fullCandyBoost: {
    candiesPerWeek: FULL_CANDY_BOOST_CANDIES_PER_WEEK,
    shardMultiplier: FULL_CANDY_BOOST_SHARD_MULTIPLIER
  }
}

function simulateCandyStep(
  step: ExpPlanStep,
  target: number | undefined,
  start: LevelProgress,
  curve: ExpCurve,
  natureExpModifier: number
): StepOutcome {
  const boost = CANDY_BOOSTS[step.type]
  const common = {
    startingLevel: start.level,
    expToNextLevel: start.expToNextLevel,
    curve,
    natureExpModifier,
    candyExpMultiplier: boost ? CANDY_BOOST_EXP_MULTIPLIER : 1,
    shardMultiplier: boost?.shardMultiplier ?? 1
  }

  const candies =
    target != null
      ? calculateCandiesToLevel({ ...common, targetLevel: target }).candies
      : (step.quantity ?? defaultQuantity(step.type))
  const result = calculateLevelFromCandies({ ...common, candies })

  const outcome: StepOutcome = {
    level: result.level,
    expToNextLevel: result.expToNextLevel,
    candies: result.candiesUsed,
    shards: result.shardsUsed
  }
  if (boost && outcome.candies > boost.candiesPerWeek) {
    outcome.units = Math.ceil(outcome.candies / boost.candiesPerWeek)
  }
  return outcome
}

function simulateFixedExpStep(
  expForUnits: (units: number) => number,
  step: ExpPlanStep,
  target: number | undefined,
  start: LevelProgress,
  curve: ExpCurve
): StepOutcome {
  const units =
    target != null
      ? unitsToReachLevel(expForUnits, start, target, curve)
      : (step.quantity ?? defaultQuantity(step.type))
  const result = applyFixedExp({
    startingLevel: start.level,
    expToNextLevel: start.expToNextLevel,
    curve,
    expGained: expForUnits(units)
  })
  return {
    level: result.level,
    expToNextLevel: result.expToNextLevel,
    candies: 0,
    shards: 0,
    units: target != null ? units : undefined
  }
}

function simulateStep(
  step: ExpPlanStep,
  start: LevelProgress,
  curve: ExpCurve,
  natureExpModifier: number
): StepOutcome {
  const target = effectiveTarget(step, start.level)
  switch (step.type) {
    case 'candySpend':
    case 'miniCandyBoost':
    case 'fullCandyBoost':
      return simulateCandyStep(step, target, start, curve, natureExpModifier)
    case 'napIsland':
      return simulateFixedExpStep(
        (days) => calculateNapIslandExp({ days, useTicket: step.napIslandTicket, natureExpModifier }),
        step,
        target,
        start,
        curve
      )
    case 'sleepExp':
      return simulateFixedExpStep(
        (nights) =>
          calculateSleepExp({
            nights,
            natureExpModifier,
            sleepScore: step.sleepScore,
            sleepExpBonusCount: step.sleepExpBonusCount
          }),
        step,
        target,
        start,
        curve
      )
  }
}

export const useExpCalculatorStore = defineStore('expCalculator', {
  state: (): ExpCalculatorState => defaultState(),
  getters: {
    effectiveNatureModifier: (state): number =>
      state.pokemonInstance ? state.pokemonInstance.nature.exp : state.manualNatureModifier,
    effectiveCurve: (state): ExpCurve =>
      state.pokemonInstance ? getExpCurve(state.pokemonInstance.pokemon) : state.manualExpCurve,
    canSaveSteps: (state): boolean => state.pokemonInstance?.saved === true,
    fullExpToNextLevel(): number {
      return this.startingLevel < MAX_POKEMON_LEVEL ? getExpToNextLevel(this.startingLevel, this.effectiveCurve) : 0
    },
    effectiveExpToNextLevel(): number | undefined {
      if (this.expToNextLevel == null || this.fullExpToNextLevel === 0) {
        return undefined
      }
      return Math.min(Math.max(this.expToNextLevel, 1), this.fullExpToNextLevel)
    },
    stepResults(): ExpStepResult[] {
      const results: ExpStepResult[] = []
      let progress: LevelProgress = { level: this.startingLevel, expToNextLevel: this.effectiveExpToNextLevel }

      for (const step of this.planSteps) {
        const outcome = simulateStep(step, progress, this.effectiveCurve, this.effectiveNatureModifier)
        results.push({
          step,
          startingLevel: progress.level,
          target: effectiveTarget(step, progress.level),
          resultingLevel: outcome.level,
          candies: outcome.candies,
          shards: outcome.shards,
          units: outcome.units
        })
        progress = { level: outcome.level, expToNextLevel: outcome.expToNextLevel }
      }

      return results
    },
    totalCandies(): number {
      return this.stepResults.reduce((sum, result) => sum + result.candies, 0)
    },
    totalShards(): number {
      return this.stepResults.reduce((sum, result) => sum + result.shards, 0)
    },
    finalLevel(): number {
      const results = this.stepResults
      return results.length ? results[results.length - 1].resultingLevel : this.startingLevel
    }
  },
  actions: {
    setPokemonInstance(instance?: PokemonInstance) {
      this.pokemonInstance = instance
      if (instance) {
        this.setStartingLevel(instance.level)
      }
    },
    setStartingLevel(level: number) {
      const clamped = Math.min(Math.max(level, 1), MAX_POKEMON_LEVEL)
      if (clamped !== this.startingLevel) {
        this.expToNextLevel = undefined
      }
      this.startingLevel = clamped
    },
    setExpToNextLevel(exp?: number) {
      this.expToNextLevel = exp
    },
    seedPlan() {
      if (this.planSteps.length === 0) {
        this.addStep({ type: 'candySpend', mode: 'target' })
      }
    },
    addStep(step: Omit<ExpPlanStep, 'id'>) {
      this.planSteps.push({ ...step, id: uuid.v4() })
    },
    updateStep(id: string, changes: Partial<Omit<ExpPlanStep, 'id'>>) {
      const step = this.planSteps.find((s) => s.id === id)
      if (step) {
        Object.assign(step, changes)
      }
    },
    removeStep(id: string) {
      this.planSteps = this.planSteps.filter((step) => step.id !== id)
    },
    moveStepUp(id: string) {
      const index = this.planSteps.findIndex((step) => step.id === id)
      if (index > 0) {
        const steps = [...this.planSteps]
        ;[steps[index - 1], steps[index]] = [steps[index], steps[index - 1]]
        this.planSteps = steps
      }
    },
    moveStepDown(id: string) {
      const index = this.planSteps.findIndex((step) => step.id === id)
      if (index !== -1 && index < this.planSteps.length - 1) {
        const steps = [...this.planSteps]
        ;[steps[index], steps[index + 1]] = [steps[index + 1], steps[index]]
        this.planSteps = steps
      }
    }
  }
})
