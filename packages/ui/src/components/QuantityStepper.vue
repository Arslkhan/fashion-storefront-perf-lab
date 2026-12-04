<script setup lang="ts">
import AppIcon from './AppIcon.vue'

const props = withDefaults(
  defineProps<{
    min?: number
    max?: number
    label?: string
    decreaseLabel?: string
    increaseLabel?: string
  }>(),
  {
    min: 1,
    max: 10,
    label: 'Quantity',
    decreaseLabel: 'Decrease quantity',
    increaseLabel: 'Increase quantity',
  },
)
const model = defineModel<number>({ required: true })

const set = (n: number) => {
  model.value = Math.min(props.max, Math.max(props.min, Math.round(n) || props.min))
}
const btn =
  'inline-flex size-(--min-target) items-center justify-center hover:bg-subtle disabled:cursor-not-allowed disabled:text-muted'
</script>

<template>
  <div
    class="inline-flex items-center rounded-md border border-line"
    role="group"
    :aria-label="label"
  >
    <button
      type="button"
      :class="btn"
      :aria-label="decreaseLabel"
      :disabled="model <= min"
      @click="set(model - 1)"
    >
      <AppIcon name="minus" :size="16" />
    </button>
    <input
      :value="model"
      type="number"
      inputmode="numeric"
      :min="min"
      :max="max"
      :aria-label="label"
      class="h-(--min-target) w-12 [appearance:textfield] border-x border-line text-center text-sm [&::-webkit-inner-spin-button]:appearance-none"
      @change="set(Number(($event.target as HTMLInputElement).value))"
    />
    <button
      type="button"
      :class="btn"
      :aria-label="increaseLabel"
      :disabled="model >= max"
      @click="set(model + 1)"
    >
      <AppIcon name="plus" :size="16" />
    </button>
  </div>
</template>
