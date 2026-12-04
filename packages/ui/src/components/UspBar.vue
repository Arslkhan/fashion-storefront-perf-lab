<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = withDefaults(
  defineProps<{ messages: string[]; intervalMs?: number; label?: string }>(),
  { intervalMs: 4000, label: 'Shop benefits' },
)

const active = ref(0)
const paused = ref(false)
let timer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (props.messages.length < 2 || reduceMotion) return
  timer = setInterval(() => {
    if (!paused.value) active.value = (active.value + 1) % props.messages.length
  }, props.intervalMs)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <!--
    Every message is rendered in the same grid cell, so the bar is exactly as tall as its tallest
    message from the first server-rendered byte and rotating never moves the layout (no CLS).
  -->
  <!-- Pausing on hover/focus is an enhancement; the bar has no interactive content of its own. -->
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
  <section
    :aria-label="label"
    class="bg-ink text-surface"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
    @focusin="paused = true"
    @focusout="paused = false"
  >
    <ul class="mx-auto grid min-h-10 max-w-screen-xl px-4">
      <li
        v-for="(message, i) in messages"
        :key="message"
        :aria-hidden="i !== active"
        :class="[
          'col-start-1 row-start-1 flex items-center justify-center py-2 text-center text-xs font-medium transition-opacity duration-500 motion-reduce:transition-none',
          i === active ? 'opacity-100' : 'opacity-0',
        ]"
      >
        {{ message }}
      </li>
    </ul>
  </section>
</template>
