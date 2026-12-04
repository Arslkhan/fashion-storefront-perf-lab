<script setup lang="ts">
import { ref, type Component } from 'vue'
import AppIcon from './AppIcon.vue'
import IconButton from './IconButton.vue'

withDefaults(
  defineProps<{
    brands: { name: string; href: string }[]
    label?: string
    previousLabel?: string
    nextLabel?: string
    linkComponent?: string | Component
  }>(),
  {
    label: 'Brands',
    previousLabel: 'Scroll brands left',
    nextLabel: 'Scroll brands right',
    linkComponent: 'a',
  },
)

const scroller = ref<HTMLElement>()
const scrollBy = (direction: 1 | -1) => {
  const el = scroller.value
  if (el) el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' })
}
</script>

<template>
  <section :aria-label="label" class="flex items-center gap-1">
    <IconButton :label="previousLabel" @click="scrollBy(-1)"
      ><AppIcon name="chevron-left"
    /></IconButton>
    <!-- Scrollable regions must be focusable so keyboard users can scroll them. -->
    <div
      ref="scroller"
      role="region"
      :aria-label="`${label} list`"
      tabindex="0"
      class="min-w-0 flex-1 overflow-x-auto scroll-smooth"
    >
      <ul class="flex snap-x gap-3">
        <li v-for="brand in brands" :key="brand.href" class="snap-start">
          <component
            :is="linkComponent"
            :href="brand.href"
            class="inline-flex min-h-(--min-target) min-w-32 items-center justify-center rounded-md border border-line px-4 text-sm font-semibold uppercase tracking-wide hover:bg-subtle"
          >
            {{ brand.name }}
          </component>
        </li>
      </ul>
    </div>
    <IconButton :label="nextLabel" @click="scrollBy(1)"
      ><AppIcon name="chevron-right"
    /></IconButton>
  </section>
</template>
