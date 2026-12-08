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
  getTotalExp,
  MAX_POKEMON_LEVEL,
  MINI_CANDY_BOOST_CANDIES_PER_WEEK,
  MINI_CANDY_BOOST_SHARD_MULTIPLIER,
  uuid,
  type ExpCurve,
  type PokemonInstance
} from 'sleepapi-common'

export type ExpPlanStepType = 'candy' | 'napIsland' | 'sleepExp'

export type CandyKind = 'full' | 'mini' | 'normal'

export type CandyBoostKind = Exclude<CandyKind, 'normal'>

// boosted candy first: its extra shard cost is smallest at low levels, and full costs the most extra
export const CANDY_KINDS_IN_ORDER: CandyKind[] = ['full', 'mini', 'normal']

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
  quantity?: number // days (nap island) / nights (sleep exp)
  candies?: Partial<Record<CandyKind, number>> // candy; in target mode only the boost rows are used
  candyLimit?: number // candy on hand; unset means unlimited
  sleepScore?: number // sleepExp only, 1-100, default 100
  sleepExpBonusCount?: number // sleepExp only
  napIslandTicket?: boolean // napIsland only
}

export interface ExpStepResult {
  step: ExpPlanStep
  startingLevel: number
  startExpToNextLevel?: number // EXP still needed at startingLevel when this step begins
  target?: number // step.target (or the next milestone) raised to at least the level after startingLevel
  resultingLevel: number
  exp: number // EXP that counts toward levels; anything past the level cap is not counted
  candies: number
  shards: number
  units?: number // days/nights a target-mode nap island or sleep EXP step needs
  candyRows?: CandyRowResult[] // candy only, one per kind in CANDY_KINDS_IN_ORDER
  shortfall?: number // candy target mode: candies missing from candyLimit to reach the target
}

export interface CandyRowResult {
  kind: CandyKind
  candies: number
  shards: number
  startingLevel: number
  resultingLevel: number
  exp: number
  weeks?: number // boost rows, when over one week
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
  candyRows?: CandyRowResult[]
  shortfall?: number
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

const CANDY_BOOSTS: Record<CandyBoostKind, CandyBoost> = {
  mini: { candiesPerWeek: MINI_CANDY_BOOST_CANDIES_PER_WEEK, shardMultiplier: MINI_CANDY_BOOST_SHARD_MULTIPLIER },
  full: { candiesPerWeek: FULL_CANDY_BOOST_CANDIES_PER_WEEK, shardMultiplier: FULL_CANDY_BOOST_SHARD_MULTIPLIER }
}

type CandySplit = Partial<Record<CandyKind, number>>

interface CandyContext {
  curve: ExpCurve
  natureExpModifier: number
}

function candyParams(kind: CandyKind, start: LevelProgress, context: CandyContext) {
  const boost = kind === 'normal' ? undefined : CANDY_BOOSTS[kind]
  return {
    startingLevel: start.level,
    expToNextLevel: start.expToNextLevel,
    ...context,
    candyExpMultiplier: boost ? CANDY_BOOST_EXP_MULTIPLIER : 1,
    shardMultiplier: boost?.shardMultiplier ?? 1
  }
}

function candiesToTarget(kind: CandyKind, start: LevelProgress, target: number, context: CandyContext): number {
  if (start.level >= target) {
    return 0
  }
  return calculateCandiesToLevel({ ...candyParams(kind, start, context), targetLevel: target }).candies
}

function expBetween(start: LevelProgress, end: LevelProgress, curve: ExpCurve): number {
  return getTotalExp(end.level, curve, end.expToNextLevel) - getTotalExp(start.level, curve, start.expToNextLevel)
}

function spendCandies(kind: CandyKind, candies: number, start: LevelProgress, context: CandyContext) {
  const result = calculateLevelFromCandies({ ...candyParams(kind, start, context), candies })
  const boost = kind === 'normal' ? undefined : CANDY_BOOSTS[kind]
  const row: CandyRowResult = {
    kind,
    candies: result.candiesUsed,
    shards: result.shardsUsed,
    startingLevel: start.level,
    resultingLevel: result.level,
    exp: expBetween(start, result, context.curve)
  }
  if (boost && row.candies > boost.candiesPerWeek) {
    row.weeks = Math.ceil(row.candies / boost.candiesPerWeek)
  }
  return { row, progress: { level: result.level, expToNextLevel: result.expToNextLevel } }
}

function progressAfterBoosts(split: CandySplit, start: LevelProgress, context: CandyContext): LevelProgress {
  let progress = start
  for (const kind of CANDY_KINDS_IN_ORDER) {
    if (kind !== 'normal') {
      progress = spendCandies(kind, split[kind] ?? 0, progress, context).progress
    }
  }
  return progress
}

// typed boost candy is spent first; normal candy makes up the rest of the way to the target
function planCandyToTarget(step: ExpPlanStep, start: LevelProgress, target: number, context: CandyContext): CandySplit {
  const boosts: CandySplit = { full: step.candies?.full ?? 0, mini: step.candies?.mini ?? 0 }
  return { ...boosts, normal: candiesToTarget('normal', progressAfterBoosts(boosts, start, context), target, context) }
}

function smallestMatching(low: number, high: number, matches: (value: number) => boolean): number {
  while (low < high) {
    const mid = Math.floor((low + high) / 2)
    if (matches(mid)) {
      high = mid
    } else {
      low = mid + 1
    }
  }
  return high
}

// fewest candies of one boost (other boost row kept) that reach the target alone, or within the candy on hand once topped up with normal candy
export function candiesToFill(
  kind: CandyBoostKind,
  step: ExpPlanStep,
  start: LevelProgress,
  target: number,
  context: CandyContext
): number {
  const planWith = (amount: number) =>
    planCandyToTarget({ ...step, candies: { ...step.candies, [kind]: amount } }, start, target, context)
  const totalWith = (amount: number) => {
    const split = planWith(amount)
    return (split.full ?? 0) + (split.mini ?? 0) + (split.normal ?? 0)
  }

  // past this amount, more boost only adds candy
  const boostAlone = smallestMatching(
    0,
    candiesToTarget(kind, start, target, context),
    (amount) => planWith(amount).normal === 0
  )
  const limit = step.candyLimit
  if (limit == null || totalWith(boostAlone) > limit) {
    return boostAlone
  }
  return smallestMatching(0, boostAlone, (amount) => totalWith(amount) <= limit)
}

function simulateCandyStep(
  step: ExpPlanStep,
  target: number | undefined,
  start: LevelProgress,
  context: CandyContext
): StepOutcome {
  const split = target != null ? planCandyToTarget(step, start, target, context) : (step.candies ?? {})

  const candyRows: CandyRowResult[] = []
  let progress = start
  for (const kind of CANDY_KINDS_IN_ORDER) {
    const spent = spendCandies(kind, split[kind] ?? 0, progress, context)
    candyRows.push(spent.row)
    progress = spent.progress
  }

  const candies = candyRows.reduce((sum, row) => sum + row.candies, 0)
  const limit = step.candyLimit
  return {
    ...progress,
    candies,
    shards: candyRows.reduce((sum, row) => sum + row.shards, 0),
    candyRows,
    shortfall: limit != null && candies > limit ? candies - limit : undefined
  }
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
    case 'candy':
      return simulateCandyStep(step, target, start, { curve, natureExpModifier })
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
        const end = { level: outcome.level, expToNextLevel: outcome.expToNextLevel }
        results.push({
          step,
          startingLevel: progress.level,
          startExpToNextLevel: progress.expToNextLevel,
          target: effectiveTarget(step, progress.level),
          resultingLevel: outcome.level,
          exp: expBetween(progress, end, this.effectiveCurve),
          candies: outcome.candies,
          shards: outcome.shards,
          units: outcome.units,
          candyRows: outcome.candyRows,
          shortfall: outcome.shortfall
        })
        progress = end
      }

      return results
    },
    totalExp(): number {
      return this.stepResults.reduce((sum, result) => sum + result.exp, 0)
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
    fillCandyToTarget(id: string, kind: CandyBoostKind) {
      const result = this.stepResults.find((r) => r.step.id === id)
      if (!result || result.target == null) {
        return
      }
      const start = { level: result.startingLevel, expToNextLevel: result.startExpToNextLevel }
      const context = { curve: this.effectiveCurve, natureExpModifier: this.effectiveNatureModifier }
      const amount = candiesToFill(kind, result.step, start, result.target, context)
      this.updateStep(id, { candies: { ...result.step.candies, [kind]: amount } })
    },
    setExpToNextLevel(exp?: number) {
      this.expToNextLevel = exp
    },
    seedPlan() {
      if (this.planSteps.length === 0) {
        this.addStep({ type: 'candy', mode: 'target' })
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
