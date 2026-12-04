<script setup lang="ts">
import type { ProductCardImage } from './ProductCard.vue'

defineProps<{ href: string; label: string; image: ProductCardImage }>()
</script>

<template>
  <a :href="href" class="group relative block overflow-hidden rounded-md bg-subtle">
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
    <span
      class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-base font-semibold text-white"
    >
      {{ label }}
    </span>
  </a>
</template>
