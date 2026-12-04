<script setup lang="ts">
export interface FacetOption {
  value: string
  label: string
  count: number
  /** Colour facets show a swatch. */
  hex?: string
}

defineProps<{ title: string; options: FacetOption[] }>()
const model = defineModel<string[]>({ default: () => [] })

function toggle(value: string, checked: boolean) {
  model.value = checked ? [...model.value, value] : model.value.filter((v) => v !== value)
}

// An option with zero results stays usable only if it is already selected (so it can be undone).
const isDisabled = (o: FacetOption) => o.count === 0 && !model.value.includes(o.value)
</script>

<template>
  <fieldset class="min-w-0 border-0 p-0">
    <legend class="mb-1 text-sm font-semibold">{{ title }}</legend>
    <ul class="flex flex-col">
      <li v-for="option in options" :key="option.value">
        <label
          :class="[
            'flex min-h-(--min-target) cursor-pointer items-center gap-3 rounded px-1 text-sm hover:bg-subtle',
            isDisabled(option) && 'cursor-not-allowed text-muted',
          ]"
        >
          <input
            type="checkbox"
            class="size-5 shrink-0 accent-accent"
            :value="option.value"
            :checked="model.includes(option.value)"
            :disabled="isDisabled(option)"
            @change="toggle(option.value, ($event.target as HTMLInputElement).checked)"
          />
          <span
            v-if="option.hex"
            class="size-4 shrink-0 rounded-full border border-line"
            :style="{ backgroundColor: option.hex }"
            aria-hidden="true"
          />
          <span class="flex-1">{{ option.label }}</span>
          <span class="text-xs text-muted">{{ option.count }}</span>
        </label>
      </li>
    </ul>
  </fieldset>
</template>
