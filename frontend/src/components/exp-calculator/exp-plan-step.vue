<template>
  <v-card class="frosted-glass pa-2 mt-2" elevation="0">
    <v-row dense class="flex-left flex-wrap">
      <v-col :cols="isMobile && result.step.type !== 'candy' ? 12 : undefined" order="2">
        <v-select
          v-model="stepType"
          :items="stepTypeItems"
          class="step-type-select"
          aria-label="step type"
          variant="outlined"
          density="compact"
          hide-details
        ></v-select>
      </v-col>

      <v-col v-if="result.step.type === 'candy'" cols="auto" order="2">
        <NumberInput
          :model-value="result.step.candyLimit"
          label="Candy held"
          placeholder="any"
          persistent-placeholder
          allow-empty
          class="candy-limit-field"
          density="compact"
          :show-status="false"
          :min="0"
          @update-number="(value?: number) => emitUpdate({ candyLimit: value })"
        />
      </v-col>

      <v-col v-if="isMobile && result.step.type === 'candy'" cols="12" order="3" class="pa-0"></v-col>

      <v-col v-if="isMobile" order="8" class="flex-left">
        <span class="text-x-small text-medium-emphasis">Step {{ stepNumber }}</span>
      </v-col>
      <v-col cols="auto" :order="isMobile ? 8 : 12" class="flex-center">
        <v-btn
          icon="mdi-arrow-up"
          :disabled="isFirst"
          size="32"
          variant="plain"
          aria-label="move step up"
          @click="$emit('move-up')"
        ></v-btn>
        <v-btn
          icon="mdi-arrow-down"
          :disabled="isLast"
          size="32"
          variant="plain"
          aria-label="move step down"
          @click="$emit('move-down')"
        ></v-btn>
        <v-btn
          icon="mdi-delete"
          size="32"
          variant="text"
          color="error-3"
          aria-label="remove step"
          @click="$emit('remove')"
        ></v-btn>
      </v-col>

      <v-col cols="auto" order="4" class="flex-center">
        <v-btn-toggle
          v-model="inputMode"
          class="mode-toggle"
          mandatory
          color="primary"
          rounded="xl"
          base-color="surface"
        >
          <v-btn value="target" class="mode-toggle-btn">Target</v-btn>
          <v-btn value="quantity" class="mode-toggle-btn">Amount</v-btn>
        </v-btn-toggle>
      </v-col>

      <v-col cols="auto" order="5" class="flex-left text-body-1">
        <template v-if="inputMode === 'target'">
          <span class="mr-1">Lv.</span>
          <div class="number-field">
            <PresetNumberInput
              :model-value="result.step.target != null ? result.target : undefined"
              :placeholder="String(result.target ?? '')"
              :presets="targetPresets"
              :min="result.startingLevel + 1"
              :max="MAX_POKEMON_LEVEL"
              @update:model-value="(value: number) => emitUpdate({ target: value })"
            />
          </div>
        </template>
        <template v-else-if="result.step.type !== 'candy'">
          <div v-if="result.step.type === 'napIsland'" class="number-field">
            <PresetNumberInput
              :model-value="result.step.quantity ?? defaultQuantity(result.step.type)"
              :presets="NAP_ISLAND_DAY_PRESETS"
              @update:model-value="(value: number) => emitUpdate({ quantity: value })"
            />
          </div>
          <NumberInput
            v-else
            :model-value="result.step.quantity ?? defaultQuantity(result.step.type)"
            class="number-field"
            density="compact"
            :show-status="false"
            :min="0"
            @update-number="(value: number) => emitUpdate({ quantity: value })"
          />
          <span class="ml-1">{{ quantityLabel }}</span>
        </template>
      </v-col>

      <v-col v-if="result.step.type === 'candy'" cols="12" order="6">
        <ExpCandyRows :result="result" @update="emitUpdate" @fill="(kind: CandyBoostKind) => $emit('fill', kind)" />
      </v-col>

      <v-col v-if="result.step.type === 'napIsland'" cols="auto" order="6" class="flex-left">
        <v-checkbox
          :model-value="result.step.napIslandTicket ?? false"
          label="Use ticket"
          color="primary"
          density="compact"
          hide-details
          @update:model-value="(value: boolean | null) => emitUpdate({ napIslandTicket: !!value })"
        />
      </v-col>

      <template v-if="result.step.type === 'sleepExp'">
        <v-col cols="auto" order="6" class="flex-left text-body-1">
          <span class="mr-1">Score</span>
          <NumberInput
            :model-value="result.step.sleepScore ?? 100"
            class="number-field"
            density="compact"
            :show-status="false"
            :min="1"
            :max="100"
            @update-number="(value: number) => emitUpdate({ sleepScore: value })"
          />
        </v-col>
        <v-col cols="auto" order="6" class="flex-left text-body-1">
          <span class="mr-1">EXP bonus mons</span>
          <NumberInput
            :model-value="result.step.sleepExpBonusCount ?? 0"
            class="number-field"
            density="compact"
            :show-status="false"
            :min="0"
            :max="5"
            @update-number="(value: number) => emitUpdate({ sleepExpBonusCount: value })"
          />
        </v-col>
      </template>

      <v-spacer v-if="!isMobile" class="order-10"></v-spacer>

      <v-col :cols="isMobile ? 12 : 'auto'" :order="isMobile ? 7 : 11" class="flex-column result-col">
        <div class="flex-right flex-wrap">
          <span class="text-no-wrap text-medium-emphasis mr-3">+{{ result.exp.toLocaleString() }} EXP</span>
          <span class="text-no-wrap">Lv.{{ result.startingLevel }}</span>
          <v-icon size="18" class="mx-1">mdi-arrow-right</v-icon>
          <span class="text-no-wrap font-weight-medium">Lv.{{ result.resultingLevel }}</span>
        </div>
        <div v-if="hasCosts" class="flex-right flex-wrap result-costs">
          <span v-if="result.units != null" class="text-no-wrap font-weight-medium">
            {{ result.units.toLocaleString() }} {{ unitLabel }}
          </span>
          <div v-if="result.candies > 0" class="flex-center">
            <v-img src="/images/misc/candy.png" alt="candies" title="candies" class="cost-icon" />
            <span class="font-weight-medium ml-1">{{ result.candies.toLocaleString() }}</span>
          </div>
          <div v-if="result.shards > 0" class="flex-center">
            <v-img src="/images/unit/shard.png" alt="dream shards" title="dream shards" class="cost-icon" />
            <span class="font-weight-medium ml-1">{{ result.shards.toLocaleString() }}</span>
          </div>
        </div>
      </v-col>
    </v-row>
  </v-card>
</template>

<script lang="ts">
import ExpCandyRows from '@/components/exp-calculator/exp-candy-rows.vue'
import NumberInput from '@/components/custom-components/input/number-input/number-input.vue'
import PresetNumberInput from '@/components/custom-components/input/preset-number-input/preset-number-input.vue'
import { useBreakpoint } from '@/composables/use-breakpoint/use-breakpoint'
import {
  defaultQuantity,
  type CandyBoostKind,
  type ExpPlanStep,
  type ExpPlanStepMode,
  type ExpPlanStepType,
  type ExpStepResult
} from '@/stores/exp-calculator-store/exp-calculator-store'
import { EXP_LEVEL_MILESTONES } from '@/types/exp/exp-milestones'
import { MAX_POKEMON_LEVEL } from 'sleepapi-common'
import type { PropType } from 'vue'

const STEP_TYPE_ITEMS: { value: ExpPlanStepType; title: string }[] = [
  { value: 'candy', title: 'Use candy' },
  { value: 'napIsland', title: 'Nap island' },
  { value: 'sleepExp', title: 'Sleep EXP' }
]

const NAP_ISLAND_DAY_PRESETS = [7, 14, 21, 28, 35, 42]

const UNIT_LABELS: Record<ExpPlanStepType, string> = {
  candy: '',
  napIsland: 'day',
  sleepExp: 'night'
}

const QUANTITY_LABELS: Record<ExpPlanStepType, string> = {
  candy: 'candies',
  napIsland: 'days',
  sleepExp: 'nights'
}

export default {
  name: 'ExpPlanStep',
  components: {
    ExpCandyRows,
    NumberInput,
    PresetNumberInput
  },
  props: {
    result: {
      type: Object as PropType<ExpStepResult>,
      required: true
    },
    stepNumber: {
      type: Number,
      default: 1
    },
    isFirst: {
      type: Boolean,
      default: false
    },
    isLast: {
      type: Boolean,
      default: false
    }
  },
  emits: ['move-up', 'move-down', 'remove', 'update', 'fill'],
  setup() {
    const { isMobile } = useBreakpoint()
    return { defaultQuantity, isMobile, MAX_POKEMON_LEVEL, NAP_ISLAND_DAY_PRESETS }
  },
  data: () => ({
    stepTypeItems: STEP_TYPE_ITEMS
  }),
  computed: {
    hasCosts(): boolean {
      return this.result.units != null || this.result.candies > 0 || this.result.shards > 0
    },
    targetPresets(): number[] {
      return EXP_LEVEL_MILESTONES.filter((level) => level > this.result.startingLevel)
    },
    unitLabel(): string {
      const label = UNIT_LABELS[this.result.step.type]
      return this.result.units === 1 ? label : `${label}s`
    },
    quantityLabel(): string {
      return QUANTITY_LABELS[this.result.step.type as ExpPlanStepType]
    },
    stepType: {
      get(): ExpPlanStepType {
        return this.result.step.type
      },
      set(value: ExpPlanStepType) {
        this.emitUpdate({ type: value, quantity: undefined })
      }
    },
    inputMode: {
      get(): ExpPlanStepMode {
        return this.result.step.mode
      },
      set(value: ExpPlanStepMode) {
        this.emitUpdate({ mode: value })
      }
    }
  },
  methods: {
    emitUpdate(changes: Partial<Omit<ExpPlanStep, 'id'>>) {
      this.$emit('update', changes)
    }
  }
}
</script>

<style lang="scss" scoped>


@media (min-width: $desktop) {
  .step-type-select {
    min-width: 220px;
  }
}

.mode-toggle {
  height: 32px;
}

.mode-toggle-btn {
  min-width: 80px;
}

.candy-limit-field {
  width: 96px;
}

.candy-limit-field :deep(input::placeholder) {
  opacity: var(--v-medium-emphasis-opacity);
}

.number-field {
  width: 72px;
  max-width: 72px;
}

.number-field :deep(input::placeholder) {
  opacity: var(--v-medium-emphasis-opacity);
}

.cost-icon {
  flex: none;
  width: 20px;
  height: 20px;
}

.result-col {
  align-items: flex-end;
  min-height: 40px;
}

.result-costs {
  gap: 4px 12px;
}
</style>
