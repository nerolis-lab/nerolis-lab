import { nextMilestone } from '@/types/exp/exp-milestones'
import { defineStore } from 'pinia'
import {
  applyFixedExp,
  calculateCandiesToLevel,
  calculateLevelFromCandies,
  calculateNapIslandExp,
  calculateSleepExp,
  FULL_CANDY_BOOST_CANDIES_PER_WEEK,
  getExpCurve,
  MAX_POKEMON_LEVEL,
  MINI_CANDY_BOOST_CANDIES_PER_WEEK,
  uuid,
  type ExpCurve,
  type PokemonInstance
} from 'sleepapi-common'

export type ExpPlanStepType = 'candySpend' | 'miniCandyBoost' | 'fullCandyBoost' | 'napIsland' | 'sleepExp'

export type ExpPlanStepMode = 'target' | 'quantity'

export interface ExpPlanStep {
  id: string
  type: ExpPlanStepType
  mode: ExpPlanStepMode
  target?: number // user-entered; unset means the next level milestone
  quantity?: number // candies (candy steps) / days (nap island) / nights (sleep exp)
  sleepScore?: number // sleepExp only, 1-100, default 100
  sleepExpBonusCount?: number // sleepExp only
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
  planSteps: ExpPlanStep[]
}

const defaultState = (attrs?: Partial<ExpCalculatorState>): ExpCalculatorState => ({
  pokemonInstance: undefined,
  manualNatureModifier: 1,
  manualExpCurve: 'normal',
  startingLevel: 1,
  planSteps: [],
  ...attrs
})

function effectiveTarget(step: ExpPlanStep, startingLevel: number): number | undefined {
  if (step.mode !== 'target') {
    return undefined
  }
  const target = step.target ?? nextMilestone(startingLevel)
  return Math.min(Math.max(target, startingLevel + 1), MAX_POKEMON_LEVEL)
}

// smallest number of days/nights whose EXP gets from startingLevel to targetLevel
function unitsToReachLevel(
  expForUnits: (units: number) => number,
  startingLevel: number,
  targetLevel: number,
  curve: ExpCurve
): number {
  if (startingLevel >= targetLevel) {
    return 0
  }
  const reaches = (units: number) =>
    applyFixedExp({ startingLevel, curve, expGained: expForUnits(units) }).level >= targetLevel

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

interface StepOutcome {
  resultingLevel: number
  candies: number
  shards: number
  units?: number
}

const BOOST_CANDIES_PER_WEEK: Partial<Record<ExpPlanStepType, number>> = {
  miniCandyBoost: MINI_CANDY_BOOST_CANDIES_PER_WEEK,
  fullCandyBoost: FULL_CANDY_BOOST_CANDIES_PER_WEEK
}

function simulateCandyStep(
  step: ExpPlanStep,
  target: number | undefined,
  startingLevel: number,
  curve: ExpCurve,
  natureExpModifier: number
): StepOutcome {
  const candiesPerWeek = BOOST_CANDIES_PER_WEEK[step.type]
  const candyExpMultiplier = candiesPerWeek ? 2 : 1

  let outcome: StepOutcome
  if (target != null) {
    const result = calculateCandiesToLevel({
      startingLevel,
      targetLevel: target,
      curve,
      natureExpModifier,
      candyExpMultiplier
    })
    outcome = { resultingLevel: Math.max(target, startingLevel), candies: result.candies, shards: result.shards }
  } else {
    const result = calculateLevelFromCandies({
      startingLevel,
      curve,
      natureExpModifier,
      candyExpMultiplier,
      candies: step.quantity ?? 1
    })
    outcome = { resultingLevel: result.level, candies: result.candiesUsed, shards: result.shardsUsed }
  }

  if (candiesPerWeek && outcome.candies > candiesPerWeek) {
    outcome.units = Math.ceil(outcome.candies / candiesPerWeek)
  }
  return outcome
}

function simulateFixedExpStep(
  expForUnits: (units: number) => number,
  step: ExpPlanStep,
  target: number | undefined,
  startingLevel: number,
  curve: ExpCurve
): StepOutcome {
  const units = target != null ? unitsToReachLevel(expForUnits, startingLevel, target, curve) : (step.quantity ?? 1)
  const result = applyFixedExp({ startingLevel, curve, expGained: expForUnits(units) })
  return { resultingLevel: result.level, candies: 0, shards: 0, units: target != null ? units : undefined }
}

function simulateStep(
  step: ExpPlanStep,
  startingLevel: number,
  curve: ExpCurve,
  natureExpModifier: number
): StepOutcome {
  const target = effectiveTarget(step, startingLevel)
  switch (step.type) {
    case 'candySpend':
    case 'miniCandyBoost':
    case 'fullCandyBoost':
      return simulateCandyStep(step, target, startingLevel, curve, natureExpModifier)
    case 'napIsland':
      return simulateFixedExpStep(
        (days) => calculateNapIslandExp({ days, natureExpModifier }),
        step,
        target,
        startingLevel,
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
        startingLevel,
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
    stepResults(): ExpStepResult[] {
      const results: ExpStepResult[] = []
      let level = this.startingLevel

      for (const step of this.planSteps) {
        const startingLevel = level
        const { resultingLevel, candies, shards, units } = simulateStep(
          step,
          startingLevel,
          this.effectiveCurve,
          this.effectiveNatureModifier
        )
        results.push({
          step,
          startingLevel,
          target: effectiveTarget(step, startingLevel),
          resultingLevel,
          candies,
          shards,
          units
        })
        level = resultingLevel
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
      this.startingLevel = level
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
