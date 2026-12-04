<script setup lang="ts">
defineProps<{
  /** Accessible name; icon-only controls must always have one. */
  label: string
  pressed?: boolean
}>()
</script>

<template>
  <button
    type="button"
    :aria-label="label"
    :aria-pressed="pressed"
    class="inline-flex size-(--min-target) items-center justify-center rounded-full text-ink transition-colors hover:bg-subtle"
  >
    <slot />
  </button>
</template>
