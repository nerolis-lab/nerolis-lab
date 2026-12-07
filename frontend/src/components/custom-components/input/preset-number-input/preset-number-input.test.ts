import PresetNumberInput from '@/components/custom-components/input/preset-number-input/preset-number-input.vue'
import type { VueWrapper } from '@vue/test-utils'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

describe('PresetNumberInput', () => {
  let wrapper: VueWrapper<InstanceType<typeof PresetNumberInput>>

  beforeEach(() => {
    wrapper = mount(PresetNumberInput, {
      props: { modelValue: 7, presets: [7, 14, 21, 28, 35, 42], label: 'Days', max: 100 }
    })
  })

  afterEach(() => {
    wrapper.unmount()
  })

  it.each([
    [[25, 30, 50], [[25, 30, 50]]],
    [
      [25, 30, 50, 60],
      [
        [25, 30],
        [50, 60]
      ]
    ],
    [
      [25, 30, 50, 60, 70],
      [
        [25, 30, 50],
        [60, 70]
      ]
    ],
    [
      [7, 14, 21, 28, 35, 42],
      [
        [7, 14, 21],
        [28, 35, 42]
      ]
    ]
  ])('lays out %j as %j', async (presets, rows) => {
    await wrapper.setProps({ presets })
    await wrapper.setData({ menu: true })

    const rendered = wrapper.findAllComponents({ name: 'v-btn-toggle' })
    expect(rendered.map((row) => row.findAllComponents({ name: 'v-btn' }).map((btn) => Number(btn.text())))).toEqual(
      rows
    )
  })

  it('emits a picked preset', async () => {
    await wrapper.setData({ menu: true })
    const fourteen = wrapper.findAllComponents({ name: 'v-btn' }).find((btn) => btn.text() === '14')
    await fourteen?.trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([[14]])
  })

  it('emits a typed value within range', async () => {
    await wrapper.find('input').setValue('10')

    expect(wrapper.emitted('update:modelValue')).toEqual([[10]])
  })

  it('does not emit a value outside the range', async () => {
    await wrapper.find('input').setValue('0')
    await wrapper.find('input').setValue('101')

    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('does not emit on mount or when the model changes from outside', async () => {
    await wrapper.setProps({ modelValue: 21 })

    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
    expect((wrapper.find('input').element as HTMLInputElement).value).toEqual('21')
  })

  it('clears on focus with the current value as a placeholder, and restores it if left empty', async () => {
    const input = wrapper.find('input')
    await input.trigger('focus')

    expect((input.element as HTMLInputElement).value).toEqual('')
    expect(input.attributes('placeholder')).toEqual('7')

    await input.trigger('blur')
    expect((input.element as HTMLInputElement).value).toEqual('7')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('turns off browser autocomplete suggestions', () => {
    expect(wrapper.find('input').attributes('autocomplete')).toEqual('off')
  })

  it('applies classes to the text field rather than the menu', () => {
    const styled = mount(PresetNumberInput, { props: { modelValue: 7, presets: [7] }, attrs: { class: 'my-field' } })

    expect(styled.findComponent({ name: 'v-text-field' }).classes()).toContain('my-field')
    styled.unmount()
  })

  it('stays empty with a placeholder when there is no value yet', async () => {
    const unset = mount(PresetNumberInput, { props: { presets: [25, 30], placeholder: '25' } })
    const input = unset.find('input')

    expect((input.element as HTMLInputElement).value).toEqual('')
    expect(input.attributes('placeholder')).toEqual('25')

    await input.trigger('focus')
    await input.trigger('blur')
    expect((input.element as HTMLInputElement).value).toEqual('')
    expect(unset.emitted('update:modelValue')).toBeFalsy()
    unset.unmount()
  })
})
