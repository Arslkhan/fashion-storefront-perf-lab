<script setup lang="ts">
import { computed, ref, watch } from 'vue'

export interface PriceRange {
  min?: number
  max?: number
}

withDefaults(
  defineProps<{
    /** Bounds of the current result set, in cents. */
    bounds: { min: number; max: number }
    title?: string
    minLabel?: string
    maxLabel?: string
    currencySymbol?: string
  }>(),
  { title: 'Price', minLabel: 'Minimum price', maxLabel: 'Maximum price', currencySymbol: '€' },
)

/** Selected range in cents; `undefined` means unbounded. */
const model = defineModel<PriceRange>({ default: () => ({}) })

const toEuros = (cents?: number) => (cents === undefined ? '' : String(Math.round(cents / 100)))
// `v-model` on a number input yields a number (or '' when cleared), so accept both.
const minText = ref<string | number>(toEuros(model.value.min))
const maxText = ref<string | number>(toEuros(model.value.max))

watch(model, (v) => {
  minText.value = toEuros(v.min)
  maxText.value = toEuros(v.max)
})

const toCents = (value: string | number) => {
  const text = String(value).trim()
  const n = Number(text)
  return text === '' || !Number.isFinite(n) || n < 0 ? undefined : Math.round(n * 100)
}

const invalid = computed(() => {
  const min = toCents(minText.value)
  const max = toCents(maxText.value)
  return min !== undefined && max !== undefined && min > max
})

// Commit on `change` (blur/Enter), not on every keystroke, so typing never triggers a refetch.
function commit() {
  if (invalid.value) return
  model.value = { min: toCents(minText.value), max: toCents(maxText.value) }
}
</script>

<template>
  <fieldset class="min-w-0 border-0 p-0">
    <legend class="mb-1 text-sm font-semibold">{{ title }}</legend>
    <div class="flex items-center gap-2">
      <label class="flex-1 text-xs text-muted">
        <span class="sr-only">{{ minLabel }}</span>
        <input
          v-model="minText"
          type="number"
          inputmode="numeric"
          min="0"
          :placeholder="`${toEuros(bounds.min)} ${currencySymbol}`"
          :aria-invalid="invalid || undefined"
          class="min-h-(--min-target) w-full rounded-md border border-line px-3 text-sm text-ink"
          @change="commit"
        />
      </label>
      <span aria-hidden="true">–</span>
      <label class="flex-1 text-xs text-muted">
        <span class="sr-only">{{ maxLabel }}</span>
        <input
          v-model="maxText"
          type="number"
          inputmode="numeric"
          min="0"
          :placeholder="`${toEuros(bounds.max)} ${currencySymbol}`"
          :aria-invalid="invalid || undefined"
          class="min-h-(--min-target) w-full rounded-md border border-line px-3 text-sm text-ink"
          @change="commit"
        />
      </label>
    </div>
    <p v-if="invalid" role="alert" class="mt-1 text-xs text-sale">
      {{ minLabel }} must not exceed {{ maxLabel.toLowerCase() }}.
    </p>
  </fieldset>
</template>
