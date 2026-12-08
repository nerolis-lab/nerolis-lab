import { defaultQuantity, useExpCalculatorStore } from '@/stores/exp-calculator-store/exp-calculator-store'
import { mocks } from '@/vitest'
import { calculateNapIslandExp, getExpToNextLevel, MAX_POKEMON_LEVEL } from 'sleepapi-common'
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
    expect(store.planSteps[0]).toMatchObject({ type: 'candy', mode: 'target' })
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
    store.addStep({ type: 'candy', mode: 'target' })

    expect(store.stepResults[0]).toMatchObject({ startingLevel: 15, target: 25, resultingLevel: 25 })
  })

  it('follows the starting level to the next milestone instead of the level after it', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'target' })
    store.setStartingLevel(25)

    expect(store.stepResults[0].target).toEqual(30)
  })

  it('uses the level the previous step reached', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'target', target: 40 })
    store.addStep({ type: 'candy', mode: 'target' })

    expect(store.stepResults[1]).toMatchObject({ startingLevel: 40, target: 50 })
  })

  it('keeps an entered target instead of the milestone', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'target', target: 20 })

    expect(store.stepResults[0].target).toEqual(20)
  })

  it('has no target for amount-mode steps', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'quantity', target: 15, candies: { normal: 3 } })

    expect(store.stepResults[0].target).toBeUndefined()
  })
})

describe('stepResults / reordering', () => {
  it('feeds each step output level into the next step, recalculating on reorder', () => {
    const store = useExpCalculatorStore()
    store.startingLevel = 1
    store.manualNatureModifier = 1
    store.manualExpCurve = 'normal'

    store.addStep({ type: 'candy', mode: 'target', target: 5 })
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

    store.updateStep(id, { type: 'candy', mode: 'target', target: 5, quantity: undefined })

    expect(store.planSteps[0]).toMatchObject({ type: 'candy', mode: 'target', target: 5, quantity: undefined })
    expect(store.stepResults[0].resultingLevel).toEqual(5)
  })

  it('raises a target that has fallen behind to the level after the one reached so far', () => {
    const store = useExpCalculatorStore()
    store.setStartingLevel(30)
    store.addStep({ type: 'candy', mode: 'target', target: 20 })

    const [result] = store.stepResults
    expect(result).toMatchObject({ target: 31, resultingLevel: 31 })
    expect(result.candies).toBeGreaterThan(0)
  })

  it('lets a raised target return to its own value once the starting level drops again', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'target', target: 20 })
    store.setStartingLevel(30)
    store.setStartingLevel(5)

    expect(store.stepResults[0]).toMatchObject({ target: 20, resultingLevel: 20 })
  })

  it('caps a raised target at the level cap', () => {
    const store = useExpCalculatorStore()
    store.setStartingLevel(MAX_POKEMON_LEVEL)
    store.addStep({ type: 'candy', mode: 'target', target: 20 })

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
    store.addStep({ type: 'candy', mode: 'target', target: 10 })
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
    store.addStep({ type: 'candy', mode: 'quantity', candies: { normal: 3 } })
    store.addStep({ type: 'candy', mode: 'quantity', candies: { normal: 3 } })
    const split = store.stepResults[1].resultingLevel

    store.removeStep(store.planSteps[1].id)
    store.updateStep(store.planSteps[0].id, { candies: { normal: 6 } })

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
    expect(defaultQuantity('sleepExp')).toEqual(1)
  })
})

describe('use candy, amount mode', () => {
  it('spends full boost, then mini boost, then normal candy, whatever order they were entered in', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'quantity', candies: { normal: 50, mini: 30, full: 20 } })
    const [result] = store.stepResults
    const [full, mini, normal] = result.candyRows!

    expect(result.candyRows!.map((row) => row.kind)).toEqual(['full', 'mini', 'normal'])
    expect(full).toMatchObject({ candies: 20, startingLevel: 15 })
    expect(mini.startingLevel).toEqual(full.resultingLevel)
    expect(normal.startingLevel).toEqual(mini.resultingLevel)
    expect(result).toMatchObject({ candies: 100, resultingLevel: normal.resultingLevel })
    expect(result.shards).toEqual(full.shards + mini.shards + normal.shards)
  })

  it('reaches a higher level with boosted candy than the same amount of normal candy', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'quantity', candies: { normal: 100 } })
    store.addStep({ type: 'candy', mode: 'quantity', candies: { mini: 100 } })
    store.addStep({ type: 'candy', mode: 'quantity', candies: { full: 100 } })
    const [normal, mini, full] = store.stepResults.map((result) => result.candyRows!)

    expect(mini[1].resultingLevel - mini[1].startingLevel).toBeGreaterThan(
      normal[2].resultingLevel - normal[2].startingLevel
    )
    expect(full[0].candies).toEqual(100)
  })

  it('does nothing when no candy is entered', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'quantity' })

    expect(store.stepResults[0]).toMatchObject({ resultingLevel: 15, candies: 0, shards: 0 })
  })

  it('flags typed candy beyond the candy on hand', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'quantity', candies: { full: 100, normal: 50 }, candyLimit: 120 })

    expect(store.stepResults[0].shortfall).toEqual(30)
  })

  it.each([
    ['mini', 351, 2],
    ['mini', 350, undefined],
    ['mini', 701, 3]
  ] as const)('reports %s boost of %s candies as %s weeks', (kind, candies, weeks) => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'quantity', candies: { [kind]: candies } })

    expect(store.stepResults[0].candyRows!.find((row) => row.kind === kind)!.weeks).toEqual(weeks)
  })
})

describe('use candy, target mode', () => {
  const rows = (store: ReturnType<typeof useExpCalculatorStore>) =>
    Object.fromEntries(store.stepResults[0].candyRows!.map((row) => [row.kind, row.candies]))

  it('uses normal candy for the whole way when no boost is typed', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'target', target: 50 })

    expect(rows(store)).toMatchObject({ full: 0, mini: 0 })
    expect(store.stepResults[0]).toMatchObject({ resultingLevel: 50, shortfall: undefined })
  })

  it('spends typed boost candy first and fills the rest with normal candy', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'target', target: 70, candies: { full: 500, mini: 50, normal: 999 } })
    const [full, mini, normal] = store.stepResults[0].candyRows!

    expect(full).toMatchObject({ candies: 500, startingLevel: 15 })
    expect(mini).toMatchObject({ candies: 50, startingLevel: full.resultingLevel })
    expect(normal.startingLevel).toEqual(mini.resultingLevel)
    expect(normal.candies).toBeGreaterThan(0)
    expect(store.stepResults[0].resultingLevel).toEqual(70)
  })

  it('needs no normal candy when the typed boosts already reach the target', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'target', target: 25, candies: { full: 500 } })

    expect(rows(store).normal).toEqual(0)
    expect(store.stepResults[0].resultingLevel).toBeGreaterThan(25)
  })

  it.each([
    ['mini', 2],
    ['full', 2.5]
  ] as const)(
    'filling %s boost from nothing takes about half the candies and %sx the shards of normal',
    (kind, ratio) => {
      const store = useExpCalculatorStore()
      store.setStartingLevel(30)
      store.addStep({ type: 'candy', mode: 'target', target: 50 })
      const { candies, shards } = store.stepResults[0]

      store.fillCandyToTarget(store.planSteps[0].id, kind)
      const [result] = store.stepResults

      expect(rows(store).normal).toEqual(0)
      expect(result.resultingLevel).toEqual(50)
      expect(result.candies / candies).toBeCloseTo(0.5, 1)
      expect(result.shards / shards).toBeCloseTo(ratio, 1)
    }
  )

  it('fills one boost to the target on top of the other, with the fewest candies', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'target', target: 70, candies: { full: 500 } })
    const id = store.planSteps[0].id

    store.fillCandyToTarget(id, 'mini')
    const filled = store.planSteps[0].candies!.mini!

    expect(store.planSteps[0].candies!.full).toEqual(500)
    expect(rows(store).normal).toEqual(0)
    store.updateStep(id, { candies: { full: 500, mini: filled - 1 } })
    expect(rows(store).normal).toBeGreaterThan(0)
  })

  it('fills the fewest boosted candies that reach the target within the candy on hand', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'target', target: 70, candies: { full: 500 }, candyLimit: 2000 })
    const id = store.planSteps[0].id

    store.fillCandyToTarget(id, 'mini')
    const filled = store.planSteps[0].candies!.mini!

    expect(store.stepResults[0]).toMatchObject({ resultingLevel: 70, shortfall: undefined })
    expect(store.stepResults[0].candies).toBeLessThanOrEqual(2000)
    expect(rows(store).normal).toBeGreaterThan(0)

    store.updateStep(id, { candies: { full: 500, mini: filled - 1 } })
    expect(store.stepResults[0].shortfall).toBeGreaterThan(0)
  })

  it('boosts no candy when the candy on hand already reaches the target', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'target', target: 50, candyLimit: 5000 })

    store.fillCandyToTarget(store.planSteps[0].id, 'mini')

    expect(store.planSteps[0].candies!.mini).toEqual(0)
  })

  it('boosts the whole way and flags the shortfall when even that needs more candy than is on hand', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'target', target: 50, candyLimit: 300 })

    store.fillCandyToTarget(store.planSteps[0].id, 'mini')
    const [result] = store.stepResults

    expect(rows(store).normal).toEqual(0)
    expect(result).toMatchObject({ resultingLevel: 50, shortfall: result.candies - 300 })
  })

  it('flags the shortfall from candy actually used, not candy typed past the level cap', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'target', target: 70, candies: { mini: 99999 }, candyLimit: 1 })
    const [result] = store.stepResults

    expect(result.shortfall).toEqual(result.candies - 1)
    expect(result.candies).toBeLessThan(99999)
  })

  it('ignores fill requests for amount-mode steps', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'quantity', candies: { mini: 10 } })

    store.fillCandyToTarget(store.planSteps[0].id, 'mini')

    expect(store.planSteps[0].candies).toEqual({ mini: 10 })
  })
})

describe('EXP gained', () => {
  it('counts the EXP each step adds, carrying partial levels, and totals them', () => {
    const store = useExpCalculatorStore()
    store.setStartingLevel(1)
    store.addStep({ type: 'candy', mode: 'target', target: 2 })
    store.addStep({ type: 'napIsland', mode: 'quantity', quantity: 7 })
    const [candy, nap] = store.stepResults

    expect(candy.exp).toBeGreaterThanOrEqual(getExpToNextLevel(1, 'normal'))
    expect(nap.exp).toEqual(calculateNapIslandExp({ days: 7, natureExpModifier: 1 }))
    expect(store.totalExp).toEqual(candy.exp + nap.exp)
  })

  it('splits a candy step EXP across its rows', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'quantity', candies: { full: 20, mini: 20, normal: 20 } })
    const [result] = store.stepResults

    expect(result.candyRows!.every((row) => row.exp > 0)).toBe(true)
    expect(result.candyRows!.reduce((sum, row) => sum + row.exp, 0)).toEqual(result.exp)
  })

  it('counts EXP already into the starting level', () => {
    const store = useExpCalculatorStore()
    store.setStartingLevel(1)
    store.setExpToNextLevel(4)
    store.addStep({ type: 'candy', mode: 'target', target: 2 })

    expect(store.stepResults[0].exp).toBeGreaterThanOrEqual(4)
    expect(store.stepResults[0].exp).toBeLessThan(getExpToNextLevel(1, 'normal'))
  })

  it('does not count EXP past the level cap', () => {
    const store = useExpCalculatorStore()
    store.setStartingLevel(MAX_POKEMON_LEVEL)
    store.addStep({ type: 'sleepExp', mode: 'quantity', quantity: 30 })

    expect(store.stepResults[0].exp).toEqual(0)
    expect(store.totalExp).toEqual(0)
  })
})
