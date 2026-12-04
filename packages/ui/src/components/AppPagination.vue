<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'

const props = withDefaults(
  defineProps<{
    totalPages: number
    label?: string
    previousLabel?: string
    nextLabel?: string
    pageLabel?: (page: number) => string
  }>(),
  {
    label: 'Pagination',
    previousLabel: 'Previous page',
    nextLabel: 'Next page',
    pageLabel: (page: number) => `Page ${page}`,
  },
)
const page = defineModel<number>('page', { required: true })

/** Window of pages around the current one, with first/last and ellipses. */
const items = computed<(number | 'gap')[]>(() => {
  const { totalPages } = props
  const wanted = new Set([1, totalPages, page.value - 1, page.value, page.value + 1])
  const sorted = [...wanted].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b)
  return sorted.flatMap((p, i) =>
    i > 0 && p - (sorted[i - 1] ?? p) > 1 ? ['gap' as const, p] : [p],
  )
})

const go = (p: number) => {
  if (p >= 1 && p <= props.totalPages) page.value = p
}
const btn =
  'inline-flex size-(--min-target) items-center justify-center rounded-md text-sm hover:bg-subtle disabled:cursor-not-allowed disabled:text-muted'
</script>

<template>
  <nav :aria-label="label">
    <ul class="flex items-center gap-1">
      <li>
        <button
          type="button"
          :class="btn"
          :aria-label="previousLabel"
          :disabled="page <= 1"
          @click="go(page - 1)"
        >
          <AppIcon name="chevron-left" />
        </button>
      </li>
      <li v-for="(item, i) in items" :key="`${item}-${i}`">
        <span v-if="item === 'gap'" class="px-1 text-muted" aria-hidden="true">…</span>
        <button
          v-else
          type="button"
          :class="[btn, item === page && 'bg-accent text-accent-contrast hover:bg-accent']"
          :aria-label="pageLabel(item)"
          :aria-current="item === page ? 'page' : undefined"
          @click="go(item)"
        >
          {{ item }}
        </button>
      </li>
      <li>
        <button
          type="button"
          :class="btn"
          :aria-label="nextLabel"
          :disabled="page >= totalPages"
          @click="go(page + 1)"
        >
          <AppIcon name="chevron-right" />
        </button>
      </li>
    </ul>
  </nav>
</template>
