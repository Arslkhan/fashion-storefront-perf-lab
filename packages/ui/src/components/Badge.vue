<script setup lang="ts">
withDefaults(defineProps<{ tone?: 'neutral' | 'sale' | 'info' }>(), { tone: 'neutral' })

const tones = {
  neutral: 'bg-subtle text-ink',
  sale: 'bg-sale text-white',
  info: 'bg-accent text-accent-contrast',
}
</script>

<template>
  <span :class="['inline-block rounded px-2 py-0.5 text-xs font-semibold', tones[tone]]">
    <slot />
  </span>
</template>
