import { defaultQuantity, useExpCalculatorStore } from '@/stores/exp-calculator-store/exp-calculator-store'
import { mocks } from '@/vitest'
import { MAX_POKEMON_LEVEL } from 'sleepapi-common'
import { describe, expect, it } from 'vitest'

describe('effectiveNatureModifier / effectiveCurve', () => {
  it('uses manual values when no Pokemon is selected', () => {
    const store = useExpCalculatorStore()
    store.manualNatureModifier = 1.18
    store.manualExpCurve = 'legendary'

    expect(store.effectiveNatureModifier).toEqual(1.18)
    expect(store.effectiveCurve).toEqual('legendary')
  })

  it('uses the Pokemon instance values when one is selected, ignoring manual state', () => {
    const store = useExpCalculatorStore()
    store.manualNatureModifier = 1.18
    store.manualExpCurve = 'legendary'
    store.setPokemonInstance(mocks.createMockPokemon())

    // createMockPokemon defaults to BASHFUL (neutral, exp: 1), overriding the manual 1.18
    expect(store.effectiveNatureModifier).toEqual(1)
    expect(store.effectiveCurve).toEqual('normal')
  })
})

describe('canSaveSteps', () => {
  it('is false with no Pokemon selected', () => {
    const store = useExpCalculatorStore()
    expect(store.canSaveSteps).toBe(false)
  })

  it('is false for an unsaved ad-hoc instance', () => {
    const store = useExpCalculatorStore()
    store.setPokemonInstance(mocks.createMockPokemon({ saved: false }))
    expect(store.canSaveSteps).toBe(false)
  })

  it('is true once the instance is saved', () => {
    const store = useExpCalculatorStore()
    store.setPokemonInstance(mocks.createMockPokemon({ saved: true }))
    expect(store.canSaveSteps).toBe(true)
  })
})

describe('seedPlan', () => {
  it('seeds an empty plan with a target-mode candy step', () => {
    const store = useExpCalculatorStore()
    store.seedPlan()

    expect(store.planSteps).toHaveLength(1)
    expect(store.planSteps[0]).toMatchObject({ type: 'candySpend', mode: 'target' })
    expect(store.planSteps[0].target).toBeUndefined()
  })

  it('leaves an existing plan alone', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'napIsland', mode: 'quantity', quantity: 7 })
    store.seedPlan()

    expect(store.planSteps).toHaveLength(1)
    expect(store.planSteps[0].type).toEqual('napIsland')
  })
})

describe('milestone targets', () => {
  it('targets the next milestone above the starting level when no target was entered', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candySpend', mode: 'target' })

    expect(store.stepResults[0]).toMatchObject({ startingLevel: 15, target: 25, resultingLevel: 25 })
  })

  it('follows the starting level to the next milestone instead of the level after it', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candySpend', mode: 'target' })
    store.setStartingLevel(25)

    expect(store.stepResults[0].target).toEqual(30)
  })

  it('uses the level the previous step reached', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candySpend', mode: 'target', target: 40 })
    store.addStep({ type: 'candySpend', mode: 'target' })

    expect(store.stepResults[1]).toMatchObject({ startingLevel: 40, target: 50 })
  })

  it('keeps an entered target instead of the milestone', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candySpend', mode: 'target', target: 20 })

    expect(store.stepResults[0].target).toEqual(20)
  })

  it('has no target for amount-mode steps', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candySpend', mode: 'quantity', target: 15, quantity: 3 })

    expect(store.stepResults[0].target).toBeUndefined()
  })
})

describe('stepResults / reordering', () => {
  it('feeds each step output level into the next step, recalculating on reorder', () => {
    const store = useExpCalculatorStore()
    store.startingLevel = 1
    store.manualNatureModifier = 1
    store.manualExpCurve = 'normal'

    store.addStep({ type: 'candySpend', mode: 'target', target: 5 })
    store.addStep({ type: 'sleepExp', mode: 'quantity', quantity: 2 })

    const [first, second] = store.stepResults
    expect(first.startingLevel).toEqual(1)
    expect(first.resultingLevel).toEqual(5)
    expect(second.startingLevel).toEqual(5)

    const sleepStepId = store.planSteps[1].id
    store.moveStepUp(sleepStepId)

    const [reorderedFirst, reorderedSecond] = store.stepResults
    expect(reorderedFirst.step.type).toEqual('sleepExp')
    expect(reorderedFirst.startingLevel).toEqual(1)
    expect(reorderedSecond.startingLevel).toEqual(reorderedFirst.resultingLevel)
  })

  it('removes a step', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'napIsland', mode: 'quantity', quantity: 7 })
    const id = store.planSteps[0].id

    store.removeStep(id)

    expect(store.planSteps).toHaveLength(0)
  })

  it('updates a step in place, recalculating downstream results', () => {
    const store = useExpCalculatorStore()
    store.startingLevel = 1
    store.manualNatureModifier = 1
    store.manualExpCurve = 'normal'
    store.addStep({ type: 'napIsland', mode: 'quantity', quantity: 7 })
    const id = store.planSteps[0].id

    store.updateStep(id, { type: 'candySpend', mode: 'target', target: 5, quantity: undefined })

    expect(store.planSteps[0]).toMatchObject({ type: 'candySpend', mode: 'target', target: 5, quantity: undefined })
    expect(store.stepResults[0].resultingLevel).toEqual(5)
  })

  it('raises a target that has fallen behind to the level after the one reached so far', () => {
    const store = useExpCalculatorStore()
    store.setStartingLevel(30)
    store.addStep({ type: 'candySpend', mode: 'target', target: 20 })

    const [result] = store.stepResults
    expect(result).toMatchObject({ target: 31, resultingLevel: 31 })
    expect(result.candies).toBeGreaterThan(0)
  })

  it('lets a raised target return to its own value once the starting level drops again', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candySpend', mode: 'target', target: 20 })
    store.setStartingLevel(30)
    store.setStartingLevel(5)

    expect(store.stepResults[0]).toMatchObject({ target: 20, resultingLevel: 20 })
  })

  it('caps a raised target at the level cap', () => {
    const store = useExpCalculatorStore()
    store.setStartingLevel(MAX_POKEMON_LEVEL)
    store.addStep({ type: 'candySpend', mode: 'target', target: 20 })

    expect(store.stepResults[0]).toMatchObject({
      target: MAX_POKEMON_LEVEL,
      resultingLevel: MAX_POKEMON_LEVEL,
      candies: 0
    })
  })

  it('does nothing when updating a step id that does not exist', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'napIsland', mode: 'quantity', quantity: 7 })

    store.updateStep('missing-id', { quantity: 99 })

    expect(store.planSteps[0].quantity).toEqual(7)
  })
})

describe('candy boosts', () => {
  it('spends the entered amount of candy at double EXP', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candySpend', mode: 'quantity', quantity: 100 })
    store.addStep({ type: 'miniCandyBoost', mode: 'quantity', quantity: 100 })
    const normal = store.stepResults[0]

    store.removeStep(store.planSteps[0].id)
    const boosted = store.stepResults[0]

    expect(boosted.candies).toEqual(100)
    expect(boosted.resultingLevel).toBeGreaterThan(normal.resultingLevel)
  })

  it('reports the weeks of boost the candy takes once it is more than one week', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'miniCandyBoost', mode: 'quantity', quantity: 351 })

    expect(store.stepResults[0].units).toEqual(2)
  })

  it('does not report weeks when the candy fits within one week', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'miniCandyBoost', mode: 'quantity', quantity: 350 })

    expect(store.stepResults[0].units).toBeUndefined()
  })

  it('does not report weeks for normal candy', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candySpend', mode: 'quantity', quantity: 100 })

    expect(store.stepResults[0].units).toBeUndefined()
  })
})

describe('nap island and sleep EXP targets', () => {
  it.each(['napIsland', 'sleepExp'] as const)('%s finds the fewest days/nights that reach the target', (type) => {
    const store = useExpCalculatorStore()
    store.addStep({ type, mode: 'target', target: 20 })
    const [result] = store.stepResults

    expect(result.resultingLevel).toBeGreaterThanOrEqual(20)
    expect(result.units).toBeGreaterThan(0)

    store.updateStep(store.planSteps[0].id, { mode: 'quantity', quantity: result.units! - 1 })
    expect(store.stepResults[0].resultingLevel).toBeLessThan(20)
  })

  it('needs no nights when already at the level cap', () => {
    const store = useExpCalculatorStore()
    store.setStartingLevel(MAX_POKEMON_LEVEL)
    store.addStep({ type: 'sleepExp', mode: 'target' })

    expect(store.stepResults[0]).toMatchObject({ units: 0, resultingLevel: MAX_POKEMON_LEVEL })
  })

  it('does not report days/nights in amount mode', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'napIsland', mode: 'quantity', quantity: 3 })

    expect(store.stepResults[0].units).toBeUndefined()
  })
})

describe('remaining EXP to next level', () => {
  it('needs fewer candies when part of the level is already done', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candySpend', mode: 'target', target: 10 })
    const fresh = store.stepResults[0].candies

    store.setExpToNextLevel(1)

    expect(store.stepResults[0].candies).toBeLessThan(fresh)
  })

  it('clamps the entered EXP to what the level needs', () => {
    const store = useExpCalculatorStore()
    store.setExpToNextLevel(999999)

    expect(store.effectiveExpToNextLevel).toEqual(store.fullExpToNextLevel)
  })

  it('resets when the starting level changes', () => {
    const store = useExpCalculatorStore()
    store.setExpToNextLevel(10)
    store.setStartingLevel(15)
    expect(store.expToNextLevel).toEqual(10)

    store.setStartingLevel(5)
    expect(store.expToNextLevel).toBeUndefined()
  })

  it('carries leftover EXP from one step into the next', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candySpend', mode: 'quantity', quantity: 3 })
    store.addStep({ type: 'candySpend', mode: 'quantity', quantity: 3 })
    const split = store.stepResults[1].resultingLevel

    store.removeStep(store.planSteps[1].id)
    store.updateStep(store.planSteps[0].id, { quantity: 6 })

    expect(store.stepResults[0].resultingLevel).toEqual(split)
  })

  it('caps the starting level at the level cap', () => {
    const store = useExpCalculatorStore()
    store.setStartingLevel(80)

    expect(store.startingLevel).toEqual(MAX_POKEMON_LEVEL)
    expect(store.fullExpToNextLevel).toEqual(0)
  })
})

describe('nap island ticket', () => {
  it('reaches a higher level with a ticket', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'napIsland', mode: 'quantity', quantity: 7 })
    const without = store.stepResults[0].resultingLevel

    store.updateStep(store.planSteps[0].id, { napIslandTicket: true })

    expect(store.stepResults[0].resultingLevel).toBeGreaterThan(without)
  })
})

describe('default amounts', () => {
  it('spends a week on nap island when no amount was entered', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'napIsland', mode: 'quantity' })
    const byDefault = store.stepResults[0].resultingLevel

    store.updateStep(store.planSteps[0].id, { quantity: 7 })

    expect(store.stepResults[0].resultingLevel).toEqual(byDefault)
    expect(defaultQuantity('napIsland')).toEqual(7)
    expect(defaultQuantity('candySpend')).toEqual(1)
  })
})

describe('candy boost costs', () => {
  it.each([
    ['miniCandyBoost', 2],
    ['fullCandyBoost', 2.5]
  ] as const)('%s takes about half the candies and %sx the shards to reach a target', (type, shardRatio) => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candySpend', mode: 'target', target: 50 })
    store.addStep({ type, mode: 'target', target: 50 })
    store.setStartingLevel(30)
    const [normal] = store.stepResults

    store.removeStep(store.planSteps[0].id)
    const [boosted] = store.stepResults

    expect(boosted.candies / normal.candies).toBeCloseTo(0.5, 1)
    expect(boosted.shards / normal.shards).toBeCloseTo(shardRatio, 1)
  })
})
