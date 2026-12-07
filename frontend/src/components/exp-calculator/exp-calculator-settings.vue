<template>
  <v-card class="frosted-glass pa-2" elevation="0">
    <v-row dense :class="compactTile ? 'flex-wrap' : 'flex-nowrap'">
      <v-col :cols="compactTile ? 12 : 'auto'">
        <v-card
          v-if="store.pokemonInstance"
          class="mon-tile bg-surface flex-center"
          @click="openPokemonSearch"
        >
          <v-img :src="monImage" :alt="store.pokemonInstance.name" class="mon-tile-image" />
        </v-card>
        <v-card
          v-else
          :class="['mon-tile', 'frosted-glass', 'flex-center', compactTile ? 'mon-tile-compact' : 'flex-column']"
          @click="openPokemonSearch"
        >
          <v-icon :size="compactTile ? 32 : 48" color="secondary">mdi-plus</v-icon>
          <span class="text-body-2">Add a mon</span>
        </v-card>
      </v-col>

      <v-col v-if="store.pokemonInstance" class="flex-column justify-center d-flex">
        <v-row no-gutters class="flex-left flex-nowrap">
          <span class="text-h6 text-primary font-weight-medium text-truncate">{{ store.pokemonInstance.name }}</span>
          <v-btn
            icon="mdi-close"
            size="32"
            variant="plain"
            aria-label="use manual entry instead"
            title="Use manual entry instead"
            @click="clearPokemon"
          ></v-btn>
        </v-row>
        <v-row dense class="flex-left flex-wrap">
          <v-col cols="auto">
            <v-card class="info-pill text-center flex-center px-3" height="32px" rounded="pill" elevation="0">
              <v-icon v-if="natureExpIcon" :color="natureExpIcon.color" size="16" class="mr-1">
                {{ natureExpIcon.icon }}
              </v-icon>
              {{ store.pokemonInstance.nature.name }}
            </v-card>
          </v-col>
          <v-col cols="auto">
            <v-card class="info-pill text-center flex-center px-3" height="32px" rounded="pill" elevation="0">
              {{ curveLabel }} curve
            </v-card>
          </v-col>
        </v-row>
      </v-col>

      <v-col v-else :cols="compactTile ? 12 : undefined" class="flex-column justify-center d-flex text-body-1">
        <v-row no-gutters class="flex-left flex-nowrap">
          <v-col cols="auto" class="setting-label">Nature</v-col>
          <v-col>
            <ExpNatureToggle v-model="store.manualNatureModifier" />
          </v-col>
        </v-row>
        <v-row no-gutters class="flex-left flex-nowrap mt-2">
          <v-col cols="auto" class="setting-label">Curve</v-col>
          <v-col>
            <ExpCurveToggle v-model="store.manualExpCurve" />
          </v-col>
        </v-row>
      </v-col>
    </v-row>

    <v-row dense class="flex-nowrap mt-2">
      <v-col cols="5">
        <PresetNumberInput
          :model-value="store.startingLevel"
          :presets="STARTING_LEVEL_PRESETS"
          label="Starting level"
          :max="MAX_POKEMON_LEVEL"
          @update:model-value="store.setStartingLevel"
        />
      </v-col>
      <v-col cols="7">
        <NumberInput
          :model-value="store.effectiveExpToNextLevel"
          label="EXP to next level"
          :placeholder="String(store.fullExpToNextLevel)"
          persistent-placeholder
          allow-empty
          class="exp-input"
          density="compact"
          :show-status="false"
          :min="1"
          :max="store.fullExpToNextLevel"
          :disabled="store.fullExpToNextLevel === 0"
          @update-number="store.setExpToNextLevel"
        />
      </v-col>
    </v-row>
  </v-card>
</template>

<script lang="ts">
import ExpCurveToggle from '@/components/exp-calculator/exp-curve-toggle.vue'
import ExpNatureToggle from '@/components/exp-calculator/exp-nature-toggle.vue'
import NumberInput from '@/components/custom-components/input/number-input/number-input.vue'
import PresetNumberInput from '@/components/custom-components/input/preset-number-input/preset-number-input.vue'
import { useBreakpoint } from '@/composables/use-breakpoint/use-breakpoint'
import { avatarImage } from '@/services/utils/image-utils'
import { useDialogStore } from '@/stores/dialog-store/dialog-store'
import { useExpCalculatorStore } from '@/stores/exp-calculator-store/exp-calculator-store'
import { EXP_CURVES } from '@/types/exp/exp-curves'
import { MAX_POKEMON_LEVEL, type PokemonInstance } from 'sleepapi-common'

const STARTING_LEVEL_PRESETS = [10, 25, 30, 50, 60, 70]

export default {
  name: 'ExpCalculatorSettings',
  components: {
    ExpCurveToggle,
    ExpNatureToggle,
    NumberInput,
    PresetNumberInput
  },
  setup() {
    const store = useExpCalculatorStore()
    const dialogStore = useDialogStore()
    const { isMobile } = useBreakpoint()
    return { store, dialogStore, isMobile, MAX_POKEMON_LEVEL, STARTING_LEVEL_PRESETS }
  },
  computed: {
    compactTile(): boolean {
      return this.isMobile && !this.store.pokemonInstance
    },
    curveLabel(): string {
      const curveInfo = EXP_CURVES.find((c) => c.curve === this.store.effectiveCurve)
      return curveInfo?.label ?? 'Normal'
    },
    natureExpIcon(): { icon: string; color: string } | undefined {
      const exp = this.store.pokemonInstance?.nature.exp ?? 1
      if (exp > 1) return { icon: 'mdi-triangle', color: 'natureUp' }
      if (exp < 1) return { icon: 'mdi-triangle-down', color: 'natureDown' }
      return undefined
    },
    monImage(): string {
      const instance = this.store.pokemonInstance
      return instance ? avatarImage({ pokemonName: instance.pokemon.name, shiny: instance.shiny, happy: true }) : ''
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

<style lang="scss" scoped>
.mon-tile {
  width: 96px;
  height: 96px;
}

.mon-tile-compact {
  width: 100%;
  height: 48px;
}

.mon-tile-image {
  width: 80px;
  height: 80px;
}

.info-pill {
  max-width: 220px;
}

.exp-input :deep(input::placeholder) {
  opacity: var(--v-medium-emphasis-opacity);
}

.setting-label {
  width: 56px;
}

@media (min-width: $desktop) {
  .mon-tile {
    width: 120px;
    height: 120px;
  }

  .mon-tile-image {
    width: 100px;
    height: 100px;
  }
}
</style>
