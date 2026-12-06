<template>
  <v-card class="pa-4 frosted-glass">
    <v-row dense class="flex-center">
      <v-col cols="12" class="flex-center">
        <v-btn color="primary" @click="openPokemonSearch">
          {{ store.pokemonInstance ? store.pokemonInstance.name : 'Add a mon' }}
        </v-btn>
        <v-btn v-if="store.pokemonInstance" class="ml-2" variant="text" @click="clearPokemon">
          Use manual entry instead
        </v-btn>
      </v-col>
    </v-row>

    <v-row v-if="store.pokemonInstance" dense>
      <v-col cols="6">
        <span class="text-caption">Nature</span>
        <div>{{ store.pokemonInstance.nature.prettyName }}</div>
      </v-col>
      <v-col cols="6">
        <span class="text-caption">Exp curve</span>
        <div>{{ curveLabel }}</div>
      </v-col>
    </v-row>
    <v-row v-else dense>
      <v-col cols="12">
        <span class="text-caption">Nature</span>
        <ExpNatureToggle v-model="store.manualNatureModifier" />
      </v-col>
      <v-col cols="12">
        <span class="text-caption">Exp curve</span>
        <ExpCurveToggle v-model="store.manualExpCurve" />
      </v-col>
    </v-row>

    <ExpLevelSlider :model-value="store.startingLevel" label="Starting level" :max="MAX_POKEMON_LEVEL" @update:model-value="store.setStartingLevel" />

    <v-checkbox v-model="noTarget" label="Not sure; how far can I get?" density="compact" hide-details />

    <ExpLevelSlider
      v-if="!noTarget"
      :model-value="store.targetLevel ?? store.startingLevel"
      label="Target level"
      :max="MAX_POKEMON_LEVEL"
      @update:model-value="store.setTargetLevel"
    />
  </v-card>
</template>

<script lang="ts">
import ExpCurveToggle from '@/components/exp-calculator/exp-curve-toggle.vue'
import ExpLevelSlider from '@/components/exp-calculator/exp-level-slider.vue'
import ExpNatureToggle from '@/components/exp-calculator/exp-nature-toggle.vue'
import { useDialogStore } from '@/stores/dialog-store/dialog-store'
import { useExpCalculatorStore } from '@/stores/exp-calculator-store/exp-calculator-store'
import { EXP_CURVES } from '@/types/exp/exp-curves'
import { MAX_POKEMON_LEVEL, type PokemonInstance } from 'sleepapi-common'

export default {
  name: 'ExpCalculatorSettings',
  components: {
    ExpCurveToggle,
    ExpLevelSlider,
    ExpNatureToggle
  },
  setup() {
    const store = useExpCalculatorStore()
    const dialogStore = useDialogStore()
    return { store, dialogStore, MAX_POKEMON_LEVEL }
  },
  computed: {
    curveLabel(): string {
      const curveInfo = EXP_CURVES.find((c) => c.curve === this.store.effectiveCurve)
      return curveInfo?.label ?? 'Normal'
    },
    noTarget: {
      get(): boolean {
        return this.store.targetLevel == null
      },
      set(value: boolean) {
        this.store.setTargetLevel(value ? undefined : this.store.startingLevel)
      }
    }
  },
  methods: {
    openPokemonSearch() {
      this.dialogStore.openPokemonSearch((pokemonInstance: PokemonInstance) => {
        this.store.setPokemonInstance(pokemonInstance)
      }, this.store.pokemonInstance)
    },
    clearPokemon() {
      this.store.setPokemonInstance(undefined)
    }
  }
}
</script>
