<template>
  <v-menu v-model="menu" :close-on-content-click="true" offset-y>
    <template #activator="{ props: menuProps }">
      <v-text-field
        v-bind="{ ...$attrs, ...menuProps }"
        v-model.number="customValue"
        class="text-center"
        :label="label"
        density="compact"
        variant="outlined"
        hide-details
        hide-spin-buttons
        type="number"
        autocomplete="off"
        :placeholder="placeholderText"
        :rules="[(v: any) => isEmpty(v) || isValid(v) || rangeMessage]"
        @focus="clearForInput"
        @blur="restoreIfEmpty"
        @keydown.enter="menu = false"
      ></v-text-field>
    </template>

    <v-sheet rounded class="preset-sheet">
      <v-btn-toggle v-for="(row, index) in presetRows" :key="index" v-model="customValue" class="preset-row" rounded="0">
        <v-btn v-for="value in row" :key="value" :value="value" color="primary" class="preset-btn" @click="selectValue(value)">
          {{ value }}
        </v-btn>
      </v-btn-toggle>
    </v-sheet>
  </v-menu>
</template>

<script lang="ts">
import type { PropType } from 'vue'

const MAX_SINGLE_ROW = 3

export default {
  name: 'PresetNumberInput',
  inheritAttrs: false,
  props: {
    modelValue: {
      type: Number,
      default: undefined
    },
    placeholder: {
      type: String,
      default: undefined
    },
    presets: {
      type: Array as PropType<number[]>,
      required: true
    },
    label: {
      type: String,
      default: undefined
    },
    min: {
      type: Number,
      default: 1
    },
    max: {
      type: Number,
      default: undefined
    }
  },
  emits: ['update:modelValue'],
  data() {
    return {
      menu: false,
      customValue: (this.modelValue ?? null) as number | string | null
    }
  },
  computed: {
    placeholderText(): string | undefined {
      return this.placeholder ?? (this.modelValue != null ? String(this.modelValue) : undefined)
    },
    // one row up to 3, otherwise two balanced rows (5 splits 3 + 2)
    presetRows(): number[][] {
      if (this.presets.length <= MAX_SINGLE_ROW) {
        return [this.presets]
      }
      const split = Math.ceil(this.presets.length / 2)
      return [this.presets.slice(0, split), this.presets.slice(split)]
    },
    rangeMessage(): string {
      const name = this.label ?? 'Value'
      return this.max != null ? `${name} must be ${this.min}-${this.max}` : `${name} must be at least ${this.min}`
    }
  },
  watch: {
    modelValue(newValue?: number) {
      this.customValue = newValue ?? null
    },
    customValue(value: number | string | null) {
      if (typeof value === 'number' && this.isValid(value) && value !== this.modelValue) {
        this.$emit('update:modelValue', value)
      }
    }
  },
  methods: {
    isEmpty(value: unknown): boolean {
      return value === '' || value == null
    },
    isValid(value: number): boolean {
      return value >= this.min && (this.max == null || value <= this.max)
    },
    selectValue(value: number) {
      this.customValue = value
      this.menu = false
    },
    // the current value shows as the placeholder while typing a new one
    clearForInput() {
      this.customValue = null
    },
    restoreIfEmpty() {
      if (this.isEmpty(this.customValue)) {
        this.customValue = this.modelValue ?? null
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.preset-row {
  display: flex;
  justify-content: center;
  height: 48px;
}

.preset-btn {
  width: 64px;
  min-width: 64px;
}
</style>
