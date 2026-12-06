import ExpNatureToggle from '@/components/exp-calculator/exp-nature-toggle.vue'
import type { VueWrapper } from '@vue/test-utils'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

describe('ExpNatureToggle', () => {
  let wrapper: VueWrapper<InstanceType<typeof ExpNatureToggle>>

  beforeEach(() => {
    wrapper = mount(ExpNatureToggle, {
      props: {
        modelValue: 1
      }
    })
  })

  afterEach(() => {
    wrapper.unmount()
  })

  it('renders correctly with the three options', () => {
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.findAllComponents({ name: 'VBtn' })).toHaveLength(3)
  })

  it('emits update:modelValue with the exp-up multiplier', async () => {
    const buttons = wrapper.findAllComponents({ name: 'VBtn' })
    await buttons[0].trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([[1.18]])
  })

  it('emits update:modelValue with the exp-down multiplier', async () => {
    const buttons = wrapper.findAllComponents({ name: 'VBtn' })
    await buttons[2].trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([[0.82]])
  })
})
