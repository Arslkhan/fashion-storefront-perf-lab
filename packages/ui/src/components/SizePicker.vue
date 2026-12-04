<script setup lang="ts">
import { useId } from 'vue'

export interface SizeOption {
  value: string
  label: string
  available: boolean
}

defineProps<{ legend: string; options: SizeOption[]; soldOutLabel?: string }>()
const model = defineModel<string | undefined>()
const name = useId()
</script>

<template>
  <fieldset class="min-w-0 border-0 p-0">
    <legend class="mb-2 text-sm font-semibold">{{ legend }}</legend>
    <!-- Native radios: arrow-key navigation, one tab stop and screen-reader semantics come for free. -->
    <div class="flex flex-wrap gap-2">
      <label v-for="o in options" :key="o.value" class="relative">
        <input
          v-model="model"
          type="radio"
          :name="name"
          :value="o.value"
          :disabled="!o.available"
          class="peer sr-only"
        />
        <span
          :class="[
            'inline-flex min-h-(--min-target) min-w-(--min-target) cursor-pointer items-center justify-center rounded-md border px-3 text-sm',
            'peer-checked:border-ink peer-checked:bg-ink peer-checked:text-surface peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent',
            o.available
              ? 'border-line hover:border-ink'
              : 'cursor-not-allowed border-line text-muted line-through',
          ]"
        >
          {{ o.label }}
          <span v-if="!o.available" class="sr-only"> ({{ soldOutLabel ?? 'sold out' }})</span>
        </span>
      </label>
    </div>
  </fieldset>
</template>
