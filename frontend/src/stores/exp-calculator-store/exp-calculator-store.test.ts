import { useExpCalculatorStore } from '@/stores/exp-calculator-store/exp-calculator-store'
import { mocks } from '@/vitest'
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

describe('syncFirstStep', () => {
  it('creates a target-based candySpend step when none exists and a target is set', () => {
    const store = useExpCalculatorStore()
    store.setTargetLevel(10)

    expect(store.planSteps).toHaveLength(1)
    expect(store.planSteps[0]).toMatchObject({ type: 'candySpend', target: 10, quantity: undefined })
  })

  it('creates a fixed-amount candySpend step when none exists and there is no target', () => {
    const store = useExpCalculatorStore()
    store.setTargetLevel(undefined)

    expect(store.planSteps).toHaveLength(1)
    expect(store.planSteps[0].target).toBeUndefined()
    expect(store.planSteps[0]).toMatchObject({ type: 'candySpend', quantity: 1 })
  })

  it('keeps the first step in sync with the target level as it changes', () => {
    const store = useExpCalculatorStore()
    store.setTargetLevel(10)
    store.setTargetLevel(20)

    expect(store.planSteps).toHaveLength(1)
    expect(store.planSteps[0]).toMatchObject({ target: 20 })
  })

  it('switches the first step to fixed-amount mode without creating a second step', () => {
    const store = useExpCalculatorStore()
    store.setTargetLevel(10)
    store.setTargetLevel(undefined)

    expect(store.planSteps).toHaveLength(1)
    expect(store.planSteps[0]).toMatchObject({ type: 'candySpend', target: undefined, quantity: 1 })
  })

  it('preserves a manually-edited fixed amount instead of resetting it to the default', () => {
    const store = useExpCalculatorStore()
    store.setTargetLevel(undefined)
    store.updateStep(store.planSteps[0].id, { quantity: 500 })

    store.setStartingLevel(2) // any unrelated settings change re-triggers the sync

    expect(store.planSteps[0].quantity).toEqual(500)
  })

  it('does not touch steps added after the first one', () => {
    const store = useExpCalculatorStore()
    store.setTargetLevel(10)
    store.addStep({ type: 'napIsland', quantity: 7 })

    store.setTargetLevel(20)

    expect(store.planSteps).toHaveLength(2)
    expect(store.planSteps[1]).toMatchObject({ type: 'napIsland', quantity: 7 })
  })
})

describe('setStartingLevel / setTargetLevel', () => {
  it('raises the target level if it would otherwise fall to or below the new starting level', () => {
    const store = useExpCalculatorStore()
    store.setTargetLevel(10)
    store.setStartingLevel(20)

    expect(store.startingLevel).toEqual(20)
    expect(store.targetLevel).toEqual(21)
  })

  it('leaves the target level alone when it is still above the new starting level', () => {
    const store = useExpCalculatorStore()
    store.setTargetLevel(30)
    store.setStartingLevel(20)

    expect(store.targetLevel).toEqual(30)
  })

  it('does not allow the target level to go to or below the starting level', () => {
    const store = useExpCalculatorStore()
    store.setStartingLevel(20)
    store.setTargetLevel(20)

    expect(store.targetLevel).toEqual(21)
  })

  it('does not allow the target level to go below the starting level', () => {
    const store = useExpCalculatorStore()
    store.setStartingLevel(20)
    store.setTargetLevel(10)

    expect(store.targetLevel).toEqual(21)
  })

  it('setting a Pokemon instance clamps the target level to above its starting level', () => {
    const store = useExpCalculatorStore()
    store.setTargetLevel(5)
    store.setPokemonInstance(mocks.createMockPokemon({ level: 15 }))

    expect(store.startingLevel).toEqual(15)
    expect(store.targetLevel).toEqual(16)
  })

  it('clears the target when the starting level is raised to the level cap', () => {
    const store = useExpCalculatorStore()
    store.setTargetLevel(50)
    store.setStartingLevel(70)

    expect(store.targetLevel).toBeUndefined()
  })

  it('refuses to set a target when the starting level is already at the level cap', () => {
    const store = useExpCalculatorStore()
    store.setStartingLevel(70)
    store.setTargetLevel(70)

    expect(store.targetLevel).toBeUndefined()
  })
})

describe('stepResults / reordering', () => {
  it('feeds each step output level into the next step, recalculating on reorder', () => {
    const store = useExpCalculatorStore()
    store.startingLevel = 1
    store.manualNatureModifier = 1
    store.manualExpCurve = 'normal'

    store.addStep({ type: 'candySpend', target: 5 })
    store.addStep({ type: 'sleepExp', quantity: 2 })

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
    store.addStep({ type: 'napIsland', quantity: 7 })
    const id = store.planSteps[0].id

    store.removeStep(id)

    expect(store.planSteps).toHaveLength(0)
  })

  it('updates a step in place, recalculating downstream results', () => {
    const store = useExpCalculatorStore()
    store.startingLevel = 1
    store.manualNatureModifier = 1
    store.manualExpCurve = 'normal'
    store.addStep({ type: 'napIsland', quantity: 7 })
    const id = store.planSteps[0].id

    store.updateStep(id, { type: 'candySpend', target: 5, quantity: undefined })

    expect(store.planSteps[0]).toMatchObject({ type: 'candySpend', target: 5, quantity: undefined })
    expect(store.stepResults[0].resultingLevel).toEqual(5)
  })

  it('does nothing when updating a step id that does not exist', () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'napIsland', quantity: 7 })

    store.updateStep('missing-id', { quantity: 99 })

    expect(store.planSteps[0].quantity).toEqual(7)
  })
})
