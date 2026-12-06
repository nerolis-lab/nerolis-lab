<template>
  <v-card class="pa-3 mb-2" variant="tonal">
    <v-row dense class="align-center">
      <v-col cols="12" sm="3">
        <v-select v-model="stepType" :items="stepTypeItems" label="Step type" density="compact" hide-details></v-select>
      </v-col>

      <v-col v-if="supportsTarget" cols="auto">
        <v-btn-toggle v-model="inputMode" mandatory density="compact">
          <v-btn value="target" size="small">Target level</v-btn>
          <v-btn value="quantity" size="small">Fixed amount</v-btn>
        </v-btn-toggle>
      </v-col>

      <v-col cols="auto" style="width: 140px">
        <v-text-field
          v-if="supportsTarget && inputMode === 'target'"
          v-model.number="targetValue"
          type="number"
          label="Target level"
          density="compact"
          hide-details
        ></v-text-field>
        <v-text-field v-else v-model.number="quantityValue" type="number" :label="quantityLabel" density="compact" hide-details></v-text-field>
      </v-col>

      <template v-if="result.step.type === 'sleepExp'">
        <v-col cols="auto" style="width: 120px">
          <v-text-field
            v-model.number="sleepScoreValue"
            type="number"
            min="1"
            max="100"
            label="Sleep score"
            density="compact"
            hide-details
          ></v-text-field>
        </v-col>
        <v-col cols="auto" style="width: 160px">
          <v-text-field
            v-model.number="sleepExpBonusCountValue"
            type="number"
            min="0"
            max="5"
            label="Sleep EXP Bonus teammates"
            density="compact"
            hide-details
          ></v-text-field>
        </v-col>
      </template>

      <v-spacer></v-spacer>

      <v-col cols="auto" class="flex-center">
        <span class="text-caption mr-2">Lv.{{ result.startingLevel }} -&gt; Lv.{{ result.resultingLevel }}</span>
        <template v-if="result.candies > 0">
          <span class="text-caption mr-1">{{ result.candies.toLocaleString() }}</span>
          <v-img src="/images/misc/candy.png" height="18" width="18" alt="candies" title="candies"></v-img>
        </template>
        <template v-if="result.shards > 0">
          <span class="text-caption mr-1 ml-2">{{ result.shards.toLocaleString() }}</span>
          <v-img src="/images/unit/shard.png" height="16" width="16" alt="dream shards" title="dream shards"></v-img>
        </template>
        <v-btn icon="mdi-arrow-up" :disabled="isFirst" size="small" variant="text" @click="$emit('move-up')"></v-btn>
        <v-btn icon="mdi-arrow-down" :disabled="isLast" size="small" variant="text" @click="$emit('move-down')"></v-btn>
        <v-btn icon="mdi-delete" size="small" variant="text" @click="$emit('remove')"></v-btn>
      </v-col>
    </v-row>
  </v-card>
</template>

<script lang="ts">
import type { ExpPlanStep, ExpPlanStepType, ExpStepResult } from '@/stores/exp-calculator-store/exp-calculator-store'
import type { PropType } from 'vue'

const STEP_TYPE_ITEMS: { value: ExpPlanStepType; title: string }[] = [
  { value: 'candySpend', title: 'Spend candy normally' },
  { value: 'miniCandyBoost', title: 'Mini candy boost' },
  { value: 'fullCandyBoost', title: 'Full candy boost' },
  { value: 'napIsland', title: 'Nap island' },
  { value: 'sleepExp', title: 'Sleep EXP' }
]

const QUANTITY_LABELS: Record<ExpPlanStepType, string> = {
  candySpend: 'Candies to spend',
  miniCandyBoost: 'Weeks',
  fullCandyBoost: 'Weeks',
  napIsland: 'Days',
  sleepExp: 'Nights'
}

const TARGET_SUPPORTING_TYPES: ExpPlanStepType[] = ['candySpend', 'miniCandyBoost', 'fullCandyBoost']

export default {
  name: 'ExpPlanStep',
  props: {
    result: {
      type: Object as PropType<ExpStepResult>,
      required: true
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
  emits: ['move-up', 'move-down', 'remove', 'update'],
  data: () => ({
    stepTypeItems: STEP_TYPE_ITEMS
  }),
  computed: {
    supportsTarget(): boolean {
      return TARGET_SUPPORTING_TYPES.includes(this.result.step.type)
    },
    quantityLabel(): string {
      return QUANTITY_LABELS[this.result.step.type as ExpPlanStepType]
    },
    stepType: {
      get(): ExpPlanStepType {
        return this.result.step.type
      },
      set(value: ExpPlanStepType) {
        this.emitUpdate({ type: value })
      }
    },
    inputMode: {
      get(): 'target' | 'quantity' {
        return this.result.step.target != null ? 'target' : 'quantity'
      },
      set(value: 'target' | 'quantity') {
        if (value === 'target') {
          this.emitUpdate({ target: this.result.startingLevel + 1, quantity: undefined })
        } else {
          this.emitUpdate({ target: undefined, quantity: 1 })
        }
      }
    },
    targetValue: {
      get(): number | undefined {
        return this.result.step.target
      },
      set(value: number) {
        this.emitUpdate({ target: value })
      }
    },
    quantityValue: {
      get(): number | undefined {
        return this.result.step.quantity
      },
      set(value: number) {
        this.emitUpdate({ quantity: value })
      }
    },
    sleepScoreValue: {
      get(): number {
        return this.result.step.sleepScore ?? 100
      },
      set(value: number) {
        this.emitUpdate({ sleepScore: value })
      }
    },
    sleepExpBonusCountValue: {
      get(): number {
        return this.result.step.sleepExpBonusCount ?? 0
      },
      set(value: number) {
        this.emitUpdate({ sleepExpBonusCount: value })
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
