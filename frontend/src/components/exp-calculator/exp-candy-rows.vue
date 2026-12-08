<template>
  <div>
    <div v-for="row in rows" :key="row.kind" class="candy-row">
      <div class="flex-between flex-nowrap">
        <div class="flex-column">
          <div class="flex-left flex-nowrap">
            <span class="text-body-1 text-no-wrap">{{ KIND_LABELS[row.kind] }}</span>
            <span
              v-if="row.kind !== 'normal'"
              class="flex-center boost-cost text-caption text-medium-emphasis ml-2"
              :title="`${shardMultiplier(row.kind)}x dream shards per candy`"
              :aria-label="`${shardMultiplier(row.kind)}x dream shards per candy`"
            >
              <v-img src="/images/unit/shard.png" alt="" class="boost-cost-icon" />
              ×{{ shardMultiplier(row.kind) }}
            </span>
          </div>
          <span v-if="row.weeks" class="text-x-small text-medium-emphasis">{{ row.weeks }} weeks</span>
        </div>

        <div class="flex-right flex-nowrap">
          <span
            v-if="!isTypeable(row.kind)"
            class="row-amount text-body-1 font-weight-medium"
            :class="{ 'text-disabled': row.candies === 0 }"
          >
            {{ row.candies.toLocaleString() }}
          </span>
          <NumberInput
            v-else
            :model-value="result.step.candies?.[row.kind] ?? 0"
            class="number-field"
            density="compact"
            :show-status="false"
            :min="0"
            :aria-label="`${KIND_LABELS[row.kind]} candies`"
            @update-number="(value: number) => updateCandies(row.kind, value)"
          />
          <template v-if="isTarget">
            <v-btn
              v-if="row.kind !== 'normal'"
              size="small"
              variant="tonal"
              class="auto-btn ml-1"
              :aria-label="`auto ${KIND_LABELS[row.kind]} to target`"
              @click="$emit('fill', row.kind)"
            >
              Auto
            </v-btn>
            <span v-else class="auto-btn ml-1"></span>
          </template>
          <v-btn
            v-if="isTypeable(row.kind)"
            icon="mdi-restore"
            size="32"
            variant="plain"
            :disabled="!result.step.candies?.[row.kind]"
            :aria-label="`reset ${KIND_LABELS[row.kind]} candies`"
            @click="resetCandies(row.kind)"
          ></v-btn>
          <span v-else class="reset-spacer"></span>
        </div>
      </div>

      <div v-if="row.candies > 0" class="flex-right flex-wrap row-result text-body-2">
        <span class="text-no-wrap text-medium-emphasis">+{{ row.exp.toLocaleString() }} EXP</span>
        <span class="text-no-wrap">Lv.{{ row.startingLevel }} → Lv.{{ row.resultingLevel }}</span>
        <span class="flex-center text-no-wrap">
          <v-img src="/images/unit/shard.png" alt="dream shards" title="dream shards" class="cost-icon mr-1" />
          {{ row.shards.toLocaleString() }}
        </span>
      </div>
    </div>

    <div v-if="result.shortfall" class="text-strength text-body-2 mt-1">
      {{ result.shortfall.toLocaleString() }} more candies needed than you have
    </div>
  </div>
</template>

<script lang="ts">
import NumberInput from '@/components/custom-components/input/number-input/number-input.vue'
import type {
  CandyBoostKind,
  CandyKind,
  CandyRowResult,
  ExpPlanStep,
  ExpStepResult
} from '@/stores/exp-calculator-store/exp-calculator-store'
import {
  FULL_CANDY_BOOST_SHARD_MULTIPLIER,
  MINI_CANDY_BOOST_SHARD_MULTIPLIER
} from 'sleepapi-common'
import type { PropType } from 'vue'

const BOOST_SHARD_MULTIPLIERS: Record<CandyBoostKind, number> = {
  full: FULL_CANDY_BOOST_SHARD_MULTIPLIER,
  mini: MINI_CANDY_BOOST_SHARD_MULTIPLIER
}

const KIND_LABELS: Record<CandyKind, string> = {
  full: 'Full boost',
  mini: 'Mini boost',
  normal: 'Normal'
}

export default {
  name: 'ExpCandyRows',
  components: {
    NumberInput
  },
  props: {
    result: {
      type: Object as PropType<ExpStepResult>,
      required: true
    }
  },
  emits: ['update', 'fill'],
  setup() {
    return { KIND_LABELS }
  },
  computed: {
    isTarget(): boolean {
      return this.result.step.mode === 'target'
    },
    rows(): CandyRowResult[] {
      return this.result.candyRows ?? []
    }
  },
  methods: {
    emitUpdate(changes: Partial<Omit<ExpPlanStep, 'id'>>) {
      this.$emit('update', changes)
    },
    shardMultiplier(kind: CandyKind): number {
      return BOOST_SHARD_MULTIPLIERS[kind as CandyBoostKind]
    },
    isTypeable(kind: CandyKind): boolean {
      return !this.isTarget || kind !== 'normal'
    },
    updateCandies(kind: CandyKind, value: number) {
      this.emitUpdate({ candies: { ...this.result.step.candies, [kind]: value } })
    },
    resetCandies(kind: CandyKind) {
      const { [kind]: _, ...rest } = this.result.step.candies ?? {}
      this.emitUpdate({ candies: rest })
    }
  }
}
</script>

<style lang="scss" scoped>
.candy-row {
  padding: 8px 0;
}

.candy-row + .candy-row {
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.boost-cost {
  gap: 2px;
}

.boost-cost-icon {
  flex: none;
  width: 12px;
  height: 12px;
  opacity: var(--v-medium-emphasis-opacity);
}

.row-result {
  gap: 4px 16px;
  margin-top: 2px;
}

.auto-btn {
  flex: none;
  width: 52px;
  min-width: 52px;
}

.reset-spacer {
  flex: none;
  width: 32px;
}

.row-amount {
  flex: none;
  width: 72px;
  padding-left: 12px;
}

.number-field {
  flex: none;
  width: 72px;
  max-width: 72px;
}

.cost-icon {
  flex: none;
  width: 16px;
  height: 16px;
}
</style>
