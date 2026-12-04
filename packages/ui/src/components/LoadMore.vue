<script setup lang="ts">
import AppButton from './AppButton.vue'

defineProps<{
  shown: number
  total: number
  /** e.g. "Showing 24 of 2000" */
  progressLabel: string
  buttonLabel: string
  loading?: boolean
}>()
defineEmits<{ more: [] }>()
</script>

<template>
  <div class="flex flex-col items-center gap-3">
    <p class="text-sm text-muted" aria-live="polite">{{ progressLabel }}</p>
    <progress
      class="h-1 w-48 accent-accent"
      :value="shown"
      :max="total"
      :aria-label="progressLabel"
    />
    <AppButton v-if="shown < total" variant="secondary" :loading="loading" @click="$emit('more')">
      {{ buttonLabel }}
    </AppButton>
  </div>
</template>
