import ExpCalculatorPage from '@/pages/exp-calculator/exp-calculator-page.vue'
import { useExpCalculatorStore } from '@/stores/exp-calculator-store/exp-calculator-store'
import type { VueWrapper } from '@vue/test-utils'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

describe('ExpCalculatorPage', () => {
  let wrapper: VueWrapper<InstanceType<typeof ExpCalculatorPage>>

  beforeEach(() => {
    wrapper = mount(ExpCalculatorPage)
  })

  afterEach(() => {
    wrapper.unmount()
  })

  it('renders the settings and plan sections', () => {
    expect(wrapper.findComponent({ name: 'ExpCalculatorSettings' }).exists()).toBe(true)
    expect(wrapper.findComponent({ name: 'ExpPlan' }).exists()).toBe(true)
  })

  it('seeds the plan with a default candy step on load', () => {
    const store = useExpCalculatorStore()

    expect(store.planSteps).toHaveLength(1)
    expect(store.stepResults[0]).toMatchObject({ startingLevel: 15, target: 25, resultingLevel: 25 })
  })
})
