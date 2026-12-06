<template>
  <v-btn-toggle v-model="internalValue" class="nature-toggle" mandatory color="primary" rounded="xl" base-color="surface">
    <v-btn :value="1.18" class="nature-toggle-btn">
      <v-icon color="natureUp">mdi-triangle</v-icon>
      Exp
    </v-btn>
    <v-btn :value="1" class="nature-toggle-btn">Neutral</v-btn>
    <v-btn :value="0.82" class="nature-toggle-btn">
      <v-icon color="natureDown">mdi-triangle-down</v-icon>
      Exp
    </v-btn>
  </v-btn-toggle>
</template>

<script lang="ts">
export default {
  name: 'ExpNatureToggle',
  props: {
    modelValue: {
      type: Number,
      required: true
    }
  },
  emits: ['update:modelValue'],
  computed: {
    internalValue: {
      get(): number {
        return this.modelValue
      },
      set(value: number) {
        this.$emit('update:modelValue', value)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.nature-toggle {
  height: 32px;
  width: 100%;
  max-width: 300px;
}

.nature-toggle-btn {
  width: 33.33%;
  min-width: 0;
  padding: 0 8px;
}
</style>
