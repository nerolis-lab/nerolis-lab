<template>
  <v-btn-toggle
    v-model="internalValue"
    style="height: 32px; width: 100%; max-width: 300px"
    mandatory
    color="primary"
    rounded="xl"
    base-color="surface"
  >
    <v-btn :value="1.18" style="width: 33.33%">
      <v-icon color="natureUp">mdi-triangle</v-icon>
      Exp
    </v-btn>
    <v-btn :value="1" style="width: 33.33%">Neutral</v-btn>
    <v-btn :value="0.82" style="width: 33.33%">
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
