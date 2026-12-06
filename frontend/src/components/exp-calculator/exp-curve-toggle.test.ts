import ExpCurveToggle from '@/components/exp-calculator/exp-curve-toggle.vue'
import type { VueWrapper } from '@vue/test-utils'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { VSelect } from 'vuetify/components'

describe('ExpCurveToggle - Desktop', () => {
  let wrapper: VueWrapper<InstanceType<typeof ExpCurveToggle>>

  beforeEach(() => {
    wrapper = mount(ExpCurveToggle, {
      props: {
        modelValue: 'normal'
      }
    })
  })

  afterEach(() => {
    wrapper.unmount()
  })

  it('renders one button per exp curve', () => {
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.findAllComponents({ name: 'VBtn' })).toHaveLength(4)
    expect(wrapper.text()).toContain('Normal')
    expect(wrapper.text()).toContain('Pseudo')
    expect(wrapper.text()).toContain('Legend')
    expect(wrapper.text()).toContain('Myth')
  })

  it('emits update:modelValue with the selected curve', async () => {
    const buttons = wrapper.findAllComponents({ name: 'VBtn' })
    await buttons[2].trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([['legendary']])
  })
})

describe('ExpCurveToggle - Mobile Viewport', () => {
  let wrapper: VueWrapper<InstanceType<typeof ExpCurveToggle>>
  const desktopWidth = window.innerWidth

  beforeEach(() => {
    window.innerWidth = 500 // below the useBreakpoint isMobile threshold (1000)

    wrapper = mount(ExpCurveToggle, {
      props: {
        modelValue: 'normal'
      }
    })
  })

  afterEach(() => {
    wrapper.unmount()
    window.innerWidth = desktopWidth
  })

  it('renders a select with one entry per exp curve instead of a button toggle', () => {
    const select = wrapper.findComponent(VSelect)
    expect(select.exists()).toBe(true)
    expect(select.props('items')).toHaveLength(4)
    expect(wrapper.findAllComponents({ name: 'VBtn' })).toHaveLength(0)
  })

  it('emits update:modelValue with the selected curve', async () => {
    await wrapper.findComponent(VSelect).setValue('legendary')

    expect(wrapper.emitted('update:modelValue')).toEqual([['legendary']])
  })
})
