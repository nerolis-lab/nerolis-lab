import ExpPlan from '@/components/exp-calculator/exp-plan.vue'
import { useExpCalculatorStore } from '@/stores/exp-calculator-store/exp-calculator-store'
import { mocks } from '@/vitest'
import type { VueWrapper } from '@vue/test-utils'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'

describe('ExpPlan', () => {
  let wrapper: VueWrapper<InstanceType<typeof ExpPlan>>

  beforeEach(() => {
    wrapper = mount(ExpPlan)
  })

  afterEach(() => {
    wrapper.unmount()
  })

  it('shows "Add step" even with no Pokemon selected, so a plan can be started without saving one', () => {
    expect(wrapper.text()).toContain('Add step')
    expect(wrapper.text()).not.toContain('Save this mon to your box')
  })

  it('prompts to save the Pokemon once steps exist for an unsaved one', async () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'napIsland', mode: 'quantity', quantity: 7 })
    await nextTick()

    expect(wrapper.text()).toContain('Add step')
    expect(wrapper.text()).toContain('Save this mon to your box')
  })

  it('does not prompt to save once a saved Pokemon is selected', async () => {
    const store = useExpCalculatorStore()
    store.setPokemonInstance(mocks.createMockPokemon({ saved: true }))
    store.addStep({ type: 'napIsland', mode: 'quantity', quantity: 7 })
    await nextTick()

    expect(wrapper.text()).not.toContain('Save this mon to your box')
  })

  it('adds a default candy step directly, with no intermediate dialog', async () => {
    const store = useExpCalculatorStore()

    await wrapper.find('button').trigger('click')

    expect(wrapper.findComponent({ name: 'VDialog' }).exists()).toBe(false)
    expect(store.planSteps).toHaveLength(1)
    expect(store.planSteps[0]).toMatchObject({ type: 'candy', mode: 'target' })
  })

  it('shows the total EXP gained across the plan', async () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'napIsland', mode: 'quantity', quantity: 7 })
    store.addStep({ type: 'sleepExp', mode: 'quantity', quantity: 2 })
    await nextTick()

    expect(wrapper.find('.plan-total').text()).toContain(`+${store.totalExp.toLocaleString()} EXP`)
  })

  it('fills a candy step boost to its target when asked', async () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'target', target: 30 })
    await nextTick()

    await wrapper.findComponent({ name: 'ExpPlanStep' }).vm.$emit('fill', 'mini')

    expect(store.planSteps[0].candies?.mini).toBeGreaterThan(0)
    expect(store.stepResults[0].candyRows![2].candies).toEqual(0)
  })

  it('updates a step in place and reorders it alongside the others', async () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'napIsland', mode: 'quantity', quantity: 7 })
    store.addStep({ type: 'sleepExp', mode: 'quantity', quantity: 3 })
    await nextTick()

    const steps = wrapper.findAllComponents({ name: 'ExpPlanStep' })
    await steps[1].vm.$emit('move-up')

    expect(store.planSteps[0].type).toEqual('sleepExp')
    expect(store.planSteps[1].type).toEqual('napIsland')

    const [firstStep] = wrapper.findAllComponents({ name: 'ExpPlanStep' })
    await firstStep.vm.$emit('update', { quantity: 5 })

    expect(store.planSteps[0]).toMatchObject({ type: 'sleepExp', mode: 'quantity', quantity: 5 })
  })

  it('renders one ExpPlanStep per step in the store', async () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'napIsland', mode: 'quantity', quantity: 7 })
    store.addStep({ type: 'sleepExp', mode: 'quantity', quantity: 3 })
    await nextTick()

    expect(wrapper.findAllComponents({ name: 'ExpPlanStep' })).toHaveLength(2)
  })

  it('has no totals callout without steps', () => {
    expect(wrapper.find('.plan-total').exists()).toBe(false)
  })

  it('shows the final level and total candy and shards across all steps', async () => {
    const store = useExpCalculatorStore()
    store.addStep({ type: 'candy', mode: 'target', target: 10 })
    store.addStep({ type: 'candy', mode: 'target', target: 20 })
    await nextTick()

    const [first, second] = store.stepResults
    const total = wrapper.find('.plan-total').text()
    expect(total).toContain('Lv.1')
    expect(total).toContain('Lv.20')
    expect(total).toContain((first.candies + second.candies).toLocaleString())
    expect(total).toContain((first.shards + second.shards).toLocaleString())
  })
})
