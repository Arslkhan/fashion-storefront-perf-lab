<script setup lang="ts">
const props = defineProps<{
  src: string
  alt: string
  /** Intrinsic size; it reserves layout space and caps the generated widths. */
  width: number
  height: number
  /** Standard `sizes` attribute, e.g. `(min-width: 1024px) 22vw, 50vw`. */
  sizes?: string
  /** Above-the-fold images: eager with high fetch priority. Everything else is lazy. */
  priority?: boolean
  /** Adds a `<link rel=preload>`; reserve for the single LCP image of a page. */
  preload?: boolean
}>()

const WIDTH_STEPS = [160, 240, 320, 480, 640, 800, 1024, 1280, 1600]

const { isBaseline } = usePerfMode()
const img = useImage()
const urlFor = (w: number) =>
  img(props.src, { width: w, height: Math.round((w * props.height) / props.width) })

const widths = computed(() => {
  const fitting = WIDTH_STEPS.filter((w) => w < props.width)
  return [...fitting, props.width]
})
const srcset = computed(() => widths.value.map((w) => `${urlFor(w)} ${w}w`).join(', '))
const fallbackSrc = computed(() => urlFor(props.width))

if (props.preload && !isBaseline) {
  useHead({
    link: [
      {
        rel: 'preload',
        as: 'image',
        href: fallbackSrc.value,
        imagesrcset: srcset.value,
        imagesizes: props.sizes,
        fetchpriority: 'high',
      },
    ],
  })
}
</script>

<template>
  <!-- Baseline: full-size file, no srcset, no intrinsic size, no priority hints, lazy even for LCP. -->
  <img
    v-if="isBaseline"
    :src="urlFor(WIDTH_STEPS.at(-1)!)"
    :alt="alt"
    loading="lazy"
    class="size-full object-cover"
  />
  <img
    v-else
    :src="fallbackSrc"
    :srcset="srcset"
    :sizes="sizes"
    :alt="alt"
    :width="width"
    :height="height"
    :loading="priority ? 'eager' : 'lazy'"
    :fetchpriority="priority ? 'high' : 'auto'"
    decoding="async"
    class="size-full object-cover"
  />
</template>
