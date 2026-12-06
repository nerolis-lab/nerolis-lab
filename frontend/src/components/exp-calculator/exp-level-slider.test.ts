import ExpLevelSlider from '@/components/exp-calculator/exp-level-slider.vue'
import type { VueWrapper } from '@vue/test-utils'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

describe('ExpLevelSlider', () => {
  let wrapper: VueWrapper<InstanceType<typeof ExpLevelSlider>>

  beforeEach(() => {
    wrapper = mount(ExpLevelSlider, {
      props: {
        modelValue: 25,
        label: 'Starting level'
      }
    })
  })

  afterEach(() => {
    wrapper.unmount()
  })

  it('renders correctly', () => {
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.text()).toContain('Starting level')
  })

  it('emits update:modelValue when the slider changes', async () => {
    const slider = wrapper.findComponent({ name: 'VSlider' })
    await slider.vm.$emit('update:modelValue', 42)

    expect(wrapper.emitted('update:modelValue')).toEqual([[42]])
  })

  it('caps the tick labels at the provided max', () => {
    wrapper = mount(ExpLevelSlider, {
      props: {
        modelValue: 5,
        label: 'Target level',
        max: 20
      }
    })

    expect(wrapper.vm.tickLabels).toEqual({ 1: '1', 10: '10', 20: '20' })
  })
})
