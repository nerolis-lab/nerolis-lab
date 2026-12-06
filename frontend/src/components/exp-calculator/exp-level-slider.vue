<template>
  <div>
    <span class="text-caption">{{ label }}</span>
    <v-slider
      v-model="internalValue"
      min="1"
      :max="max"
      :ticks="tickLabels"
      show-ticks="always"
      step="1"
      color="primary"
      thumb-label
    ></v-slider>
  </div>
</template>

<script lang="ts">
export default {
  name: 'ExpLevelSlider',
  props: {
    modelValue: {
      type: Number,
      required: true
    },
    label: {
      type: String,
      required: true
    },
    max: {
      type: Number,
      default: 70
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
    },
    tickLabels(): Record<number, string> {
      return [1, 10, 25, 30, 50, 60, this.max]
        .filter((level) => level <= this.max)
        .reduce(
          (acc, level) => {
            acc[level] = level.toString()
            return acc
          },
          {} as Record<number, string>
        )
    }
  }
}
</script>
