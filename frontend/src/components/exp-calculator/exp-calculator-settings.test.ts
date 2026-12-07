import ExpCalculatorSettings from '@/components/exp-calculator/exp-calculator-settings.vue'
import { useDialogStore } from '@/stores/dialog-store/dialog-store'
import { useExpCalculatorStore } from '@/stores/exp-calculator-store/exp-calculator-store'
import { mocks } from '@/vitest'
import type { VueWrapper } from '@vue/test-utils'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { MAX_POKEMON_LEVEL } from 'sleepapi-common'
import { nextTick } from 'vue'
import { VBtn } from 'vuetify/components'

describe('ExpCalculatorSettings', () => {
  let wrapper: VueWrapper<InstanceType<typeof ExpCalculatorSettings>>

  beforeEach(() => {
    wrapper = mount(ExpCalculatorSettings)
  })

  afterEach(() => {
    wrapper.unmount()
  })

  it('renders the manual-entry toggles when no Pokemon is selected', () => {
    expect(wrapper.findComponent({ name: 'ExpNatureToggle' }).exists()).toBe(true)
    expect(wrapper.findComponent({ name: 'ExpCurveToggle' }).exists()).toBe(true)
  })

  it('opens the pokemon search dialog when "Add a mon" is clicked', async () => {
    await wrapper.find('.mon-tile').trigger('click')

    const dialogStore = useDialogStore()
    expect(dialogStore.pokemonSearchDialog).toBe(true)
  })

  it('shows read-only nature/curve once a Pokemon is selected, instead of the manual toggles', async () => {
    const store = useExpCalculatorStore()
    const pokemonInstance = mocks.createMockPokemon()
    store.setPokemonInstance(pokemonInstance)
    await nextTick()

    expect(wrapper.findComponent({ name: 'ExpNatureToggle' }).exists()).toBe(false)
    expect(wrapper.findComponent({ name: 'ExpCurveToggle' }).exists()).toBe(false)
    expect(wrapper.text()).toContain(pokemonInstance.nature.name)
  })

  it('clears the selected Pokemon and returns to manual entry', async () => {
    const store = useExpCalculatorStore()
    store.setPokemonInstance(mocks.createMockPokemon())
    await nextTick()

    const clear = wrapper.findAllComponents(VBtn).find((btn) => btn.props('icon') === 'mdi-close')
    await clear?.trigger('click')

    expect(store.pokemonInstance).toBeUndefined()
  })

  it('updates the starting level from the level button', async () => {
    const store = useExpCalculatorStore()

    const level = wrapper.findComponent({ name: 'PresetNumberInput' })
    expect(level.props()).toMatchObject({
      presets: [10, 25, 30, 50, 60, 70],
      max: MAX_POKEMON_LEVEL,
      label: 'Starting level'
    })
    await level.vm.$emit('update:modelValue', 12)

    expect(store.startingLevel).toEqual(12)
  })

  it('shows the full EXP for the level as a placeholder until remaining EXP is entered', async () => {
    const store = useExpCalculatorStore()
    const expInput = wrapper.findComponent({ name: 'NumberInput' })

    expect(expInput.props('modelValue')).toBeUndefined()
    expect(expInput.find('input').attributes('placeholder')).toEqual(String(store.fullExpToNextLevel))

    await expInput.vm.$emit('update-number', 20)
    expect(store.expToNextLevel).toEqual(20)
  })
})
