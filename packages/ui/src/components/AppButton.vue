<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost'
    size?: 'md' | 'lg'
    block?: boolean
    loading?: boolean
    disabled?: boolean
    type?: 'button' | 'submit' | 'reset'
  }>(),
  { variant: 'primary', size: 'md', type: 'button' },
)

const variants = {
  primary: 'bg-accent text-accent-contrast hover:bg-accent/90 disabled:bg-muted',
  secondary:
    'border border-ink bg-surface text-ink hover:bg-subtle disabled:text-muted disabled:border-line',
  ghost: 'text-ink hover:bg-subtle disabled:text-muted',
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    :class="[
      'inline-flex min-h-(--min-target) items-center justify-center gap-2 rounded-md px-5 font-medium transition-colors disabled:cursor-not-allowed',
      size === 'lg' ? 'min-h-12 px-6 text-base' : 'text-sm',
      variants[variant],
      block && 'w-full',
    ]"
  >
    <slot />
  </button>
</template>
