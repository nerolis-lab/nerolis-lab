import ExpPlanStep from '@/components/exp-calculator/exp-plan-step.vue'
import type { ExpStepResult } from '@/stores/exp-calculator-store/exp-calculator-store'
import type { VueWrapper } from '@vue/test-utils'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import NumberInput from '@/components/custom-components/input/number-input/number-input.vue'
import { VBtn, VSelect } from 'vuetify/components'

describe('ExpPlanStep', () => {
  let wrapper: VueWrapper<InstanceType<typeof ExpPlanStep>>

  const mockResult: ExpStepResult = {
    step: { id: 'step-1', type: 'candySpend', mode: 'target', target: 10 },
    startingLevel: 1,
    target: 10,
    resultingLevel: 10,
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
    expect(wrapper.findComponent(VSelect).props('modelValue')).toEqual('candySpend')
    expect(wrapper.text()).toContain('Lv.1')
    expect(wrapper.text()).toContain('Lv.10')
    expect(wrapper.text()).toContain('123')
  })

  it('shows the candy and dream shard cost of the step', () => {
    expect(wrapper.text()).toContain('123')
    expect(wrapper.text()).toContain('456')
  })

  it('shows the target level field for a target-based step', () => {
    const fields = wrapper.findAllComponents(NumberInput)
    expect(fields).toHaveLength(1)
    expect(fields[0].props('modelValue')).toEqual(10)
    expect(fields[0].props('min')).toEqual(2)
  })

  it('shows an untouched target as a placeholder instead of a value', () => {
    wrapper = mount(ExpPlanStep, {
      props: {
        result: { ...mockResult, step: { id: 'step-1', type: 'candySpend', mode: 'target' }, target: 25 }
      }
    })

    const field = wrapper.findComponent(NumberInput)
    expect(field.props('modelValue')).toBeUndefined()
    expect(field.find('input').attributes('placeholder')).toEqual('25')
  })

  it('clears an entered target when the field is emptied', async () => {
    await wrapper.findComponent(NumberInput).vm.$emit('update-number', undefined)

    expect(wrapper.emitted('update')).toEqual([[{ target: undefined }]])
  })

  it.each([
    ['fullCandyBoost', 'weeks'],
    ['napIsland', 'days'],
    ['sleepExp', 'nights']
  ] as const)('shows how long a %s step takes in %s', (type, label) => {
    wrapper = mount(ExpPlanStep, {
      props: { result: { ...mockResult, step: { id: 'step-1', type, mode: 'target' }, units: 3 } }
    })

    expect(wrapper.find('.result-col').text()).toContain(`3 ${label}`)
  })

  it('uses the singular label for a single night', () => {
    wrapper = mount(ExpPlanStep, {
      props: { result: { ...mockResult, step: { id: 'step-1', type: 'sleepExp', mode: 'target' }, units: 1 } }
    })

    expect(wrapper.find('.result-col').text()).toContain('1 night')
    expect(wrapper.find('.result-col').text()).not.toContain('1 nights')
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

  it('emits an update when the step type changes', async () => {
    await wrapper.findComponent(VSelect).setValue('napIsland')

    expect(wrapper.emitted('update')).toEqual([[{ type: 'napIsland' }]])
  })

  it('emits an update with the new target when the target field changes', async () => {
    await wrapper.findComponent(NumberInput).vm.$emit('update-number', 20)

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
