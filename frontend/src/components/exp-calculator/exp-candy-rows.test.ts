import NumberInput from '@/components/custom-components/input/number-input/number-input.vue'
import ExpCandyRows from '@/components/exp-calculator/exp-candy-rows.vue'
import type { CandyRowResult, ExpPlanStep, ExpStepResult } from '@/stores/exp-calculator-store/exp-calculator-store'
import type { VueWrapper } from '@vue/test-utils'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'

const row = (attrs: Partial<CandyRowResult> & Pick<CandyRowResult, 'kind'>): CandyRowResult => ({
  candies: 0,
  shards: 0,
  startingLevel: 15,
  resultingLevel: 15,
  exp: 0,
  ...attrs
})

const result = (step: Partial<ExpPlanStep>, attrs?: Partial<ExpStepResult>): ExpStepResult => ({
  step: { id: 'step-1', type: 'candy', mode: 'target', ...step },
  startingLevel: 15,
  resultingLevel: 50,
  exp: 1234,
  candies: 700,
  shards: 220987,
  candyRows: [
    row({ kind: 'full' }),
    row({ kind: 'mini', candies: 400, shards: 150000, resultingLevel: 40, exp: 4321, weeks: 2 }),
    row({ kind: 'normal', candies: 300, shards: 70987, startingLevel: 40, resultingLevel: 50 })
  ],
  ...attrs
})

describe('ExpCandyRows', () => {
  let wrapper: VueWrapper<InstanceType<typeof ExpCandyRows>>

  afterEach(() => {
    wrapper.unmount()
  })

  it('shows a row per candy kind with the levels, weeks and shards each one covers', () => {
    wrapper = mount(ExpCandyRows, { props: { result: result({}) } })
    const rows = wrapper.findAll('.candy-row')

    const results = rows.map((r) => r.find('.row-result'))

    expect(results[0].exists()).toBe(false)
    expect(results[1].text()).toMatch(/^\+4,321 EXP\s*Lv\.15 → Lv\.40/)
    expect(results[1].text()).toContain('150,000')
    expect(rows[1].text()).toContain('2 weeks')
    expect(results[2].text()).not.toContain('weeks')
  })

  it('notes the higher shard cost of each boost', () => {
    wrapper = mount(ExpCandyRows, { props: { result: result({}) } })
    const costs = wrapper.findAll('.boost-cost')

    expect(costs.map((cost) => cost.text())).toEqual(['×5', '×4'])
    expect(costs.map((cost) => cost.attributes('title'))).toEqual([
      '5x dream shards per candy',
      '4x dream shards per candy'
    ])
  })

  it('in target mode, takes boost candy and works out normal candy', async () => {
    wrapper = mount(ExpCandyRows, { props: { result: result({ candies: { mini: 400 } }) } })
    const inputs = wrapper.findAllComponents(NumberInput)

    expect(inputs.map((input) => input.props('modelValue'))).toEqual([0, 400])
    expect(wrapper.findAll('.candy-row')[2].find('.row-amount').text()).toEqual('300')

    await inputs[0].vm.$emit('update-number', 500)
    expect(wrapper.emitted('update')).toEqual([[{ candies: { mini: 400, full: 500 } }]])
  })

  it('fills a boost row to the target on demand', async () => {
    wrapper = mount(ExpCandyRows, { props: { result: result({}) } })
    const fills = wrapper.findAll('.candy-row button').filter((button) => button.text() === 'Auto')

    expect(fills).toHaveLength(2)
    await fills[1].trigger('click')
    expect(wrapper.emitted('fill')).toEqual([['mini']])
  })

  it('in amount mode, takes candy for each row and keeps the other rows', async () => {
    wrapper = mount(ExpCandyRows, { props: { result: result({ mode: 'quantity', candies: { mini: 400 } }) } })
    const inputs = wrapper.findAllComponents(NumberInput)

    expect(wrapper.findAll('.candy-row button').filter((button) => button.text() === 'Auto')).toHaveLength(0)
    expect(inputs.map((input) => input.props('modelValue'))).toEqual([0, 400, 0])

    await inputs[2].vm.$emit('update-number', 300)
    expect(wrapper.emitted('update')).toEqual([[{ candies: { mini: 400, normal: 300 } }]])
  })

  it('flags candy missing to reach the target', () => {
    wrapper = mount(ExpCandyRows, { props: { result: result({ candyLimit: 300 }, { shortfall: 172 }) } })

    expect(wrapper.text()).toContain('172 more candies needed than you have')
  })

  it('resets a row back to no candy, keeping the other rows', async () => {
    wrapper = mount(ExpCandyRows, { props: { result: result({ candies: { full: 500, mini: 400 } }) } })

    await wrapper.find('[aria-label="reset Mini boost candies"]').trigger('click')

    expect(wrapper.emitted('update')).toEqual([[{ candies: { full: 500 } }]])
  })

  it('offers reset on rows that can be typed into, disabled while empty', () => {
    wrapper = mount(ExpCandyRows, { props: { result: result({ candies: { mini: 400 } }) } })
    const resets = () => wrapper.findAll('[aria-label^="reset"]')

    expect(resets().map((button) => button.attributes('aria-label'))).toEqual([
      'reset Full boost candies',
      'reset Mini boost candies'
    ])
    expect(resets().map((button) => button.attributes('disabled') != null)).toEqual([true, false])

    wrapper.unmount()
    wrapper = mount(ExpCandyRows, { props: { result: result({ mode: 'quantity', candies: { normal: 5 } }) } })
    expect(resets()).toHaveLength(3)
  })
})
