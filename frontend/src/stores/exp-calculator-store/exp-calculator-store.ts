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

export interface ExpPlanStep {
  id: string
  type: ExpPlanStepType
  target?: number
  quantity?: number // weeks (boosts) / days (nap island) / nights (sleep exp) / candies (candySpend by quantity)
  sleepScore?: number // sleepExp only, 1-100, default 100
  sleepExpBonusCount?: number // sleepExp only
}

export interface ExpStepResult {
  step: ExpPlanStep
  startingLevel: number
  resultingLevel: number
  candies: number
  shards: number
}

export interface ExpCalculatorState {
  pokemonInstance?: PokemonInstance
  manualNatureModifier: number
  manualExpCurve: ExpCurve
  startingLevel: number
  targetLevel?: number // undefined means "how far can I get?" - the first plan step takes a fixed candy amount instead
  planSteps: ExpPlanStep[]
}

const defaultState = (attrs?: Partial<ExpCalculatorState>): ExpCalculatorState => ({
  pokemonInstance: undefined,
  manualNatureModifier: 1,
  manualExpCurve: 'normal',
  startingLevel: 1,
  targetLevel: 25,
  planSteps: [],
  ...attrs
})

function simulateStep(step: ExpPlanStep, startingLevel: number, curve: ExpCurve, natureExpModifier: number) {
  switch (step.type) {
    case 'candySpend': {
      if (step.target != null) {
        const result = calculateCandiesToLevel({
          startingLevel,
          targetLevel: step.target,
          curve,
          natureExpModifier
        })
        return { resultingLevel: step.target, candies: result.candies, shards: result.shards }
      }
      const result = calculateLevelFromCandies({
        startingLevel,
        curve,
        natureExpModifier,
        candies: step.quantity ?? 0
      })
      return { resultingLevel: result.level, candies: result.candiesUsed, shards: result.shardsUsed }
    }
    case 'miniCandyBoost':
    case 'fullCandyBoost': {
      const candyExpMultiplier = 2
      const weeklyAllotment =
        step.type === 'miniCandyBoost' ? MINI_CANDY_BOOST_CANDIES_PER_WEEK : FULL_CANDY_BOOST_CANDIES_PER_WEEK

      if (step.target != null) {
        const result = calculateCandiesToLevel({
          startingLevel,
          targetLevel: step.target,
          curve,
          natureExpModifier,
          candyExpMultiplier
        })
        return { resultingLevel: step.target, candies: result.candies, shards: result.shards }
      }
      const candies = (step.quantity ?? 1) * weeklyAllotment
      const result = calculateLevelFromCandies({
        startingLevel,
        curve,
        natureExpModifier,
        candyExpMultiplier,
        candies
      })
      return { resultingLevel: result.level, candies: result.candiesUsed, shards: result.shardsUsed }
    }
    case 'napIsland': {
      const expGained = calculateNapIslandExp({ days: step.quantity ?? 1, natureExpModifier })
      const result = applyFixedExp({ startingLevel, curve, expGained })
      return { resultingLevel: result.level, candies: 0, shards: 0 }
    }
    case 'sleepExp': {
      const expGained = calculateSleepExp({
        nights: step.quantity ?? 1,
        natureExpModifier,
        sleepScore: step.sleepScore,
        sleepExpBonusCount: step.sleepExpBonusCount
      })
      const result = applyFixedExp({ startingLevel, curve, expGained })
      return { resultingLevel: result.level, candies: 0, shards: 0 }
    }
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
        const { resultingLevel, candies, shards } = simulateStep(
          step,
          startingLevel,
          this.effectiveCurve,
          this.effectiveNatureModifier
        )
        results.push({ step, startingLevel, resultingLevel, candies, shards })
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
      if (this.targetLevel != null) {
        this.targetLevel = level >= MAX_POKEMON_LEVEL ? undefined : Math.max(this.targetLevel, level + 1)
      }
      this.syncFirstStep()
    },
    setTargetLevel(level?: number) {
      this.targetLevel =
        level == null || this.startingLevel >= MAX_POKEMON_LEVEL ? undefined : Math.max(level, this.startingLevel + 1)
      this.syncFirstStep()
    },
    // keeps the plan's first step (the settings "result") matching the target level, or in fixed-candy mode when there is none
    syncFirstStep() {
      const first = this.planSteps[0]

      if (this.targetLevel != null) {
        const changes = { type: 'candySpend' as const, target: this.targetLevel, quantity: undefined }
        if (first) {
          this.updateStep(first.id, changes)
        } else {
          this.addStep(changes)
        }
        return
      }

      if (!first) {
        this.addStep({ type: 'candySpend', quantity: 1 })
      } else if (first.type !== 'candySpend' || first.target != null) {
        this.updateStep(first.id, { type: 'candySpend', target: undefined, quantity: first.quantity ?? 1 })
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
