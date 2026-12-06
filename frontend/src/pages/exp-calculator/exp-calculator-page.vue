<template>
  <v-container class="exp-calculator-container">
    <ExpCalculatorSettings />
    <ExpPlan />
  </v-container>
</template>

<script lang="ts">
import ExpCalculatorSettings from '@/components/exp-calculator/exp-calculator-settings.vue'
import ExpPlan from '@/components/exp-calculator/exp-plan.vue'
import { useExpCalculatorStore } from '@/stores/exp-calculator-store/exp-calculator-store'
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'ExpCalculatorPage',
  components: {
    ExpCalculatorSettings,
    ExpPlan
  },
  created() {
    useExpCalculatorStore().seedPlan()
  }
})
</script>

<style lang="scss">
.exp-calculator-container {
  max-width: 100%;
  padding: 8px;
}

@media (min-width: $desktop) {
  .exp-calculator-container {
    max-width: 90dvw;
    padding: 16px;
  }
}
</style>
