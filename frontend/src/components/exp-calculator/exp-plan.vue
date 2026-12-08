<template>
  <div>
    <v-row no-gutters class="flex-between flex-nowrap mt-3">
      <span v-if="store.stepResults.length > 0 && !store.canSaveSteps" class="text-strength text-body-1 mr-2">
        Save this mon to your box to save this plan for it
      </span>
      <v-btn color="primary" rounded="pill" prepend-icon="mdi-plus" class="ml-auto" @click="addStep">Add step</v-btn>
    </v-row>

    <ExpPlanStep
      v-for="(result, index) in store.stepResults"
      :key="result.step.id"
      :result="result"
      :step-number="index + 1"
      :is-first="index === 0"
      :is-last="index === store.stepResults.length - 1"
      @move-up="store.moveStepUp(result.step.id)"
      @move-down="store.moveStepDown(result.step.id)"
      @remove="store.removeStep(result.step.id)"
      @update="(changes) => store.updateStep(result.step.id, changes)"
      @fill="(kind) => store.fillCandyToTarget(result.step.id, kind)"
    />

    <v-card v-if="store.stepResults.length > 0" class="frosted-glass pa-3 mt-2 plan-total" elevation="0">
      <v-row no-gutters class="flex-center text-body-1 text-medium-emphasis">
        +{{ store.totalExp.toLocaleString() }} EXP
      </v-row>
      <v-row no-gutters class="flex-center flex-nowrap">
        <span class="text-h5">Lv.{{ store.startingLevel }}</span>
        <v-icon size="24" class="mx-2">mdi-arrow-right</v-icon>
        <span class="text-h4 font-weight-medium text-primary">Lv.{{ store.finalLevel }}</span>
      </v-row>
      <v-row no-gutters class="flex-center flex-nowrap mt-2">
        <div v-if="store.totalCandies > 0" class="flex-center mx-3">
          <v-img src="/images/misc/candy.png" alt="candies" title="candies" class="total-icon" />
          <span class="text-h6 font-weight-medium ml-1">{{ store.totalCandies.toLocaleString() }}</span>
        </div>
        <div v-if="store.totalShards > 0" class="flex-center mx-3">
          <v-img src="/images/unit/shard.png" alt="dream shards" title="dream shards" class="total-icon" />
          <span class="text-h6 font-weight-medium ml-1">{{ store.totalShards.toLocaleString() }}</span>
        </div>
      </v-row>
    </v-card>
  </div>
</template>

<script lang="ts">
import ExpPlanStep from '@/components/exp-calculator/exp-plan-step.vue'
import { useExpCalculatorStore } from '@/stores/exp-calculator-store/exp-calculator-store'

export default {
  name: 'ExpPlan',
  components: {
    ExpPlanStep
  },
  setup() {
    const store = useExpCalculatorStore()
    return { store }
  },
  methods: {
    addStep() {
      this.store.addStep({ type: 'candy', mode: 'target' })
    }
  }
}
</script>

<style lang="scss" scoped>
.total-icon {
  flex: none;
  width: 28px;
  height: 28px;
}
</style>
