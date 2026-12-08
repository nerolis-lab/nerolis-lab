import ExpCandyRows from '@/components/exp-calculator/exp-candy-rows.vue'
import ExpPlanStep from '@/components/exp-calculator/exp-plan-step.vue'
import type { ExpStepResult } from '@/stores/exp-calculator-store/exp-calculator-store'
import type { VueWrapper } from '@vue/test-utils'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import NumberInput from '@/components/custom-components/input/number-input/number-input.vue'
import PresetNumberInput from '@/components/custom-components/input/preset-number-input/preset-number-input.vue'
import { VBtn, VSelect } from 'vuetify/components'

describe('ExpPlanStep', () => {
  let wrapper: VueWrapper<InstanceType<typeof ExpPlanStep>>

  const mockResult: ExpStepResult = {
    step: { id: 'step-1', type: 'candy', mode: 'target', target: 10 },
    startingLevel: 1,
    target: 10,
    resultingLevel: 10,
    exp: 1234,
    candies: 123,
    shards: 456
  }

  beforeEach(() => {
    wrapper = mount(ExpPlanStep, {
      props: {
        result: mockResult,
        isFirst: false,
        isLast: false
      }
    })
  })

  afterEach(() => {
    wrapper.unmount()
  })

  it('renders the step type and resulting levels', () => {
    expect(wrapper.findComponent(VSelect).props('modelValue')).toEqual('candy')
    expect(wrapper.text()).toContain('Lv.1')
    expect(wrapper.text()).toContain('Lv.10')
    expect(wrapper.text()).toContain('123')
  })

  it('shows the candy and dream shard cost of the step', () => {
    expect(wrapper.text()).toContain('123')
    expect(wrapper.text()).toContain('456')
  })

  it('shows the target level field with milestones above the starting level', () => {
    const fields = wrapper.findAllComponents(PresetNumberInput)
    expect(fields).toHaveLength(1)
    expect(fields[0].props()).toMatchObject({ modelValue: 10, min: 2, presets: [10, 25, 30, 50, 60, 70] })
  })

  it('only suggests targets above the starting level', () => {
    wrapper = mount(ExpPlanStep, { props: { result: { ...mockResult, startingLevel: 30 } } })

    expect(wrapper.findComponent(PresetNumberInput).props('presets')).toEqual([50, 60, 70])
  })

  it('shows an untouched target as a placeholder instead of a value', () => {
    wrapper = mount(ExpPlanStep, {
      props: {
        result: { ...mockResult, step: { id: 'step-1', type: 'candy', mode: 'target' }, target: 25 }
      }
    })

    const field = wrapper.findComponent(PresetNumberInput)
    expect(field.props('modelValue')).toBeUndefined()
    expect(field.find('input').attributes('placeholder')).toEqual('25')
  })

  it.each([
    ['napIsland', 'days'],
    ['sleepExp', 'nights']
  ] as const)('shows how long a %s step takes in %s', (type, label) => {
    wrapper = mount(ExpPlanStep, {
      props: { result: { ...mockResult, step: { id: 'step-1', type, mode: 'target' }, units: 3 } }
    })

    expect(wrapper.find('.result-col').text()).toContain(`3 ${label}`)
  })

  it('shows the EXP gained during the step', () => {
    expect(wrapper.find('.result-col').text()).toMatch(/^\+1,234 EXP\s*Lv\.1/)
  })

  it('uses the singular label for a single night', () => {
    wrapper = mount(ExpPlanStep, {
      props: { result: { ...mockResult, step: { id: 'step-1', type: 'sleepExp', mode: 'target' }, units: 1 } }
    })

    expect(wrapper.find('.result-col').text()).toContain('1 night')
    expect(wrapper.find('.result-col').text()).not.toContain('1 nights')
  })

  it('offers a ticket option only for nap island steps', async () => {
    expect(wrapper.findComponent({ name: 'VCheckbox' }).exists()).toBe(false)

    wrapper = mount(ExpPlanStep, {
      props: { result: { ...mockResult, step: { id: 'step-1', type: 'napIsland', mode: 'quantity', quantity: 7 } } }
    })
    await wrapper.findComponent({ name: 'VCheckbox' }).vm.$emit('update:modelValue', true)

    expect(wrapper.emitted('update')).toEqual([[{ napIslandTicket: true }]])
  })

  it('suggests weekly stays for nap island days', async () => {
    wrapper = mount(ExpPlanStep, {
      props: { result: { ...mockResult, step: { id: 'step-1', type: 'napIsland', mode: 'quantity', quantity: 7 } } }
    })
    const days = wrapper.findComponent(PresetNumberInput)

    expect(days.props('presets')).toEqual([7, 14, 21, 28, 35, 42])
    await days.vm.$emit('update:modelValue', 14)
    expect(wrapper.emitted('update')).toEqual([[{ quantity: 14 }]])
  })

  it('disables move-up when isFirst and move-down when isLast', async () => {
    await wrapper.setProps({ isFirst: true, isLast: true })

    const moveUp = wrapper.findAllComponents(VBtn).find((btn) => btn.props('icon') === 'mdi-arrow-up')
    const moveDown = wrapper.findAllComponents(VBtn).find((btn) => btn.props('icon') === 'mdi-arrow-down')
    expect(moveUp?.props('disabled')).toBe(true)
    expect(moveDown?.props('disabled')).toBe(true)
  })

  it('emits move-up, move-down and remove', async () => {
    const moveUp = wrapper.findAllComponents(VBtn).find((btn) => btn.props('icon') === 'mdi-arrow-up')
    const moveDown = wrapper.findAllComponents(VBtn).find((btn) => btn.props('icon') === 'mdi-arrow-down')
    const remove = wrapper.findAllComponents(VBtn).find((btn) => btn.props('icon') === 'mdi-delete')

    await moveUp?.trigger('click')
    await moveDown?.trigger('click')
    await remove?.trigger('click')

    expect(wrapper.emitted('move-up')).toHaveLength(1)
    expect(wrapper.emitted('move-down')).toHaveLength(1)
    expect(wrapper.emitted('remove')).toHaveLength(1)
  })

  it('resets the amount when the step type changes', async () => {
    await wrapper.findComponent(VSelect).setValue('napIsland')

    expect(wrapper.emitted('update')).toEqual([[{ type: 'napIsland', quantity: undefined }]])
  })

  it('takes the candy on hand next to the step type, only for candy steps', async () => {
    const candy = wrapper.findAllComponents(NumberInput).find((input) => input.classes().includes('candy-limit-field'))
    expect(candy?.text()).toContain('Candy held')

    await candy!.vm.$emit('update-number', 700)
    expect(wrapper.emitted('update')).toEqual([[{ candyLimit: 700 }]])

    wrapper = mount(ExpPlanStep, {
      props: { result: { ...mockResult, step: { id: 'step-1', type: 'sleepExp', mode: 'quantity' } } }
    })
    expect(wrapper.find('.candy-limit-field').exists()).toBe(false)
  })

  it('offers one candy option alongside nap island and sleep EXP', () => {
    const items = wrapper.findComponent(VSelect).props('items') as { title: string }[]

    expect(items.map((item) => item.title)).toEqual(['Use candy', 'Nap island', 'Sleep EXP'])
  })

  it('shows the candy rows only for candy steps, passing their updates through', async () => {
    const rows = wrapper.findComponent(ExpCandyRows)
    expect(rows.exists()).toBe(true)

    await rows.vm.$emit('update', { candyLimit: 700 })
    await rows.vm.$emit('fill', 'mini')
    expect(wrapper.emitted('update')).toEqual([[{ candyLimit: 700 }]])
    expect(wrapper.emitted('fill')).toEqual([['mini']])

    wrapper = mount(ExpPlanStep, {
      props: { result: { ...mockResult, step: { id: 'step-1', type: 'napIsland', mode: 'quantity' } } }
    })
    expect(wrapper.findComponent(ExpCandyRows).exists()).toBe(false)
  })

  it('emits an update with the new target when the target field changes', async () => {
    await wrapper.findComponent(PresetNumberInput).vm.$emit('update:modelValue', 20)

    expect(wrapper.emitted('update')).toEqual([[{ target: 20 }]])
  })

  it('switches from target to quantity mode', async () => {
    const quantityToggle = wrapper.findAllComponents(VBtn).find((btn) => btn.text() === 'Amount')
    await quantityToggle?.trigger('click')

    expect(wrapper.emitted('update')).toEqual([[{ mode: 'quantity' }]])
  })

  it('shows sleep-specific fields for a sleepExp step', () => {
    wrapper = mount(ExpPlanStep, {
      props: {
        result: {
          step: {
            id: 'step-2',
            type: 'sleepExp',
            mode: 'quantity',
            quantity: 3,
            sleepScore: 80,
            sleepExpBonusCount: 2
          },
          startingLevel: 5,
          resultingLevel: 6,
          exp: 1234,
          candies: 0,
          shards: 0
        },
        isFirst: false,
        isLast: false
      }
    })

    const values = wrapper.findAllComponents(NumberInput).map((field) => field.props('modelValue'))
    expect(values).toEqual([3, 80, 2])
    expect(wrapper.text()).toContain('nights')
  })
})
