<script setup lang="ts">
import type { ProductCardImage } from './ProductCard.vue'

withDefaults(
  defineProps<{ title: string; subtitle?: string; image: ProductCardImage; priority?: boolean }>(),
  { priority: true },
)
</script>

<template>
  <section class="relative isolate overflow-hidden rounded-lg bg-subtle">
    <div :style="{ aspectRatio: `${image.width} / ${image.height}` }" class="max-h-[32rem] w-full">
      <!-- The hero is almost always the LCP element: sized, eager and high priority by default. -->
      <slot name="media">
        <img
          :src="image.src"
          :srcset="image.srcset"
          :sizes="image.sizes"
          :alt="image.alt"
          :width="image.width"
          :height="image.height"
          :loading="priority ? 'eager' : 'lazy'"
          :fetchpriority="priority ? 'high' : 'auto'"
          decoding="async"
          class="size-full object-cover"
        />
      </slot>
    </div>
    <div
      class="absolute inset-0 flex flex-col justify-end gap-3 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-6 text-white md:p-10"
    >
      <h1 class="max-w-xl text-3xl font-bold md:text-5xl">{{ title }}</h1>
      <p v-if="subtitle" class="max-w-lg text-base md:text-lg">{{ subtitle }}</p>
      <div v-if="$slots.actions" class="mt-2 flex gap-3"><slot name="actions" /></div>
    </div>
  </section>
</template>
