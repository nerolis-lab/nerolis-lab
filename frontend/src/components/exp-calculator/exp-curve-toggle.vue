<template>
  <v-select
    v-if="isMobile"
    v-model="internalValue"
    :items="EXP_CURVES"
    item-title="label"
    item-value="curve"
    variant="outlined"
    density="compact"
    hide-details
  >
    <template #prepend-inner>
      <v-img
        :src="avatarImage({ pokemonName: selectedCurveInfo.exampleSpecies, shiny: false, happy: false })"
        alt=""
        class="curve-avatar"
      />
    </template>
    <template #item="{ item, props }">
      <v-list-item v-bind="props" :title="item.raw.label">
        <template #prepend>
          <v-img
            :src="avatarImage({ pokemonName: item.raw.exampleSpecies, shiny: false, happy: false })"
            alt=""
            class="curve-avatar mr-2"
          />
        </template>
      </v-list-item>
    </template>
  </v-select>

  <v-btn-toggle v-else v-model="internalValue" class="curve-toggle" mandatory color="primary" rounded="xl" base-color="surface">
    <v-btn v-for="curveInfo in EXP_CURVES" :key="curveInfo.curve" :value="curveInfo.curve" class="curve-toggle-btn">
      <v-img
        :src="avatarImage({ pokemonName: curveInfo.exampleSpecies, shiny: false, happy: false })"
        alt=""
        class="curve-avatar mr-1"
      />
      {{ curveInfo.label }}
    </v-btn>
  </v-btn-toggle>
</template>

<script lang="ts">
import { useBreakpoint } from '@/composables/use-breakpoint/use-breakpoint'
import { avatarImage } from '@/services/utils/image-utils'
import { EXP_CURVES } from '@/types/exp/exp-curves'

export default {
  name: 'ExpCurveToggle',
  props: {
    modelValue: {
      type: String,
      required: true
    }
  },
  emits: ['update:modelValue'],
  setup() {
    const { isMobile } = useBreakpoint()
    return { avatarImage, EXP_CURVES, isMobile }
  },
  computed: {
    internalValue: {
      get(): string {
        return this.modelValue
      },
      set(value: string) {
        this.$emit('update:modelValue', value)
      }
    },
    selectedCurveInfo() {
      return this.EXP_CURVES.find((c) => c.curve === this.modelValue) ?? this.EXP_CURVES[0]
    }
  }
}
</script>

<style lang="scss" scoped>
.curve-toggle {
  height: 32px;
  width: 100%;
}

.curve-toggle-btn {
  width: 25%;
}

.curve-avatar {
  flex: none;
  width: 24px;
  height: 24px;
}
</style>
