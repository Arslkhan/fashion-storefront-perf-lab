<script setup lang="ts">
import AppIcon from './AppIcon.vue'

defineProps<{ items: { label: string; href?: string }[]; label?: string }>()
</script>

<template>
  <nav :aria-label="label ?? 'Breadcrumb'">
    <ol class="flex flex-wrap items-center gap-1 text-sm text-muted">
      <li v-for="(item, i) in items" :key="`${item.label}-${i}`" class="flex items-center gap-1">
        <AppIcon v-if="i > 0" name="chevron-right" :size="14" />
        <a
          v-if="item.href && i < items.length - 1"
          :href="item.href"
          class="inline-flex min-h-6 items-center hover:text-ink hover:underline"
        >
          {{ item.label }}
        </a>
        <span v-else :aria-current="i === items.length - 1 ? 'page' : undefined" class="text-ink">
          {{ item.label }}
        </span>
      </li>
    </ol>
  </nav>
</template>
