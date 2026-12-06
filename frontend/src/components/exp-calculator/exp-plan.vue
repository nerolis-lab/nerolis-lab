<template>
  <v-card class="pa-4 mt-4 frosted-glass" rounded="lg">
    <div class="flex-between align-center">
      <span class="text-h6">Plan</span>
      <v-btn color="primary" @click="addStep">Add step</v-btn>
    </div>
    <div v-if="store.stepResults.length > 0 && !store.canSaveSteps" class="text-caption">
      Save this Pokemon to your box to save this plan for it.
    </div>

    <ExpPlanStep
      v-for="(result, index) in store.stepResults"
      :key="result.step.id"
      :result="result"
      :is-first="index === 0"
      :is-last="index === store.stepResults.length - 1"
      @move-up="store.moveStepUp(result.step.id)"
      @move-down="store.moveStepDown(result.step.id)"
      @remove="store.removeStep(result.step.id)"
      @update="(changes) => store.updateStep(result.step.id, changes)"
    />
  </v-card>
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
      this.store.addStep({ type: 'candySpend', quantity: 1 })
    }
  }
}
</script>
