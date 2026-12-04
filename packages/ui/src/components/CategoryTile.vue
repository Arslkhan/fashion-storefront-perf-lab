<script setup lang="ts">
import type { Component } from 'vue'
import type { ProductCardImage } from './ProductCard.vue'

withDefaults(
  defineProps<{
    href: string
    label: string
    image: ProductCardImage
    /** Router link component (e.g. `NuxtLink`) for client-side navigation. */
    linkComponent?: string | Component
  }>(),
  { linkComponent: 'a' },
)
</script>

<template>
  <component
    :is="linkComponent"
    :href="href"
    class="group relative block overflow-hidden rounded-md bg-subtle"
  >
    <div :style="{ aspectRatio: `${image.width} / ${image.height}` }">
      <slot name="media">
        <img
          :src="image.src"
          :alt="image.alt"
          :width="image.width"
          :height="image.height"
          :style="{ aspectRatio: `${image.width} / ${image.height}` }"
          loading="lazy"
          decoding="async"
          class="w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </slot>
    </div>
    <span
      class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-base font-semibold text-white"
    >
      {{ label }}
    </span>
  </component>
</template>
