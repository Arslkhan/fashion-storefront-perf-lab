<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ProductCardImage } from './ProductCard.vue'

const props = withDefaults(
  defineProps<{
    images: ProductCardImage[]
    label?: string
    thumbnailLabel?: (index: number, total: number) => string
  }>(),
  {
    label: 'Product images',
    thumbnailLabel: (index: number, total: number) => `Show image ${index + 1} of ${total}`,
  },
)

const active = ref(0)
const current = computed(() => props.images[active.value])
const thumbs = ref<HTMLButtonElement[]>([])

function select(i: number, focus = false) {
  const last = props.images.length - 1
  active.value = Math.min(last, Math.max(0, i))
  if (focus) thumbs.value[active.value]?.focus()
}

function onKeydown(event: KeyboardEvent) {
  const keys: Record<string, number> = {
    ArrowRight: active.value + 1,
    ArrowDown: active.value + 1,
    ArrowLeft: active.value - 1,
    ArrowUp: active.value - 1,
    Home: 0,
    End: props.images.length - 1,
  }
  const next = keys[event.key]
  if (next === undefined) return
  event.preventDefault()
  select(next, true)
}
</script>

<template>
  <section :aria-label="label" class="flex flex-col gap-3">
    <div
      v-if="current"
      class="overflow-hidden rounded-md bg-subtle"
      :style="{ aspectRatio: `${current.width} / ${current.height}` }"
    >
      <!-- The first image is the LCP candidate: eager + high priority. Later ones load on demand. -->
      <slot name="image" :image="current" :priority="active === 0">
        <img
          :src="current.src"
          :srcset="current.srcset"
          :sizes="current.sizes"
          :alt="current.alt"
          :width="current.width"
          :height="current.height"
          :loading="active === 0 ? 'eager' : 'lazy'"
          :fetchpriority="active === 0 ? 'high' : 'auto'"
          decoding="async"
          class="size-full object-cover"
        />
      </slot>
    </div>
    <!-- Arrow-key handling is delegated from the focusable thumbnail buttons inside the group. -->
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
    <div
      v-if="images.length > 1"
      role="group"
      :aria-label="`${label} thumbnails`"
      class="flex gap-2"
      @keydown="onKeydown"
    >
      <button
        v-for="(image, i) in images"
        :key="image.src"
        :ref="
          (el) => {
            if (el) thumbs[i] = el as HTMLButtonElement
          }
        "
        type="button"
        :aria-label="thumbnailLabel(i, images.length)"
        :aria-current="i === active ? 'true' : undefined"
        :tabindex="i === active ? 0 : -1"
        :class="[
          'size-16 shrink-0 overflow-hidden rounded border-2',
          i === active ? 'border-ink' : 'border-transparent',
        ]"
        @click="select(i)"
      >
        <img
          :src="image.src"
          alt=""
          width="64"
          height="80"
          loading="lazy"
          decoding="async"
          class="size-full object-cover"
        />
      </button>
    </div>
  </section>
</template>
