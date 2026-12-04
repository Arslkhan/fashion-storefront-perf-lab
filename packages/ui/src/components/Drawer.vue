<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AppIcon from './AppIcon.vue'
import IconButton from './IconButton.vue'

withDefaults(defineProps<{ title: string; closeLabel: string; side?: 'left' | 'right' }>(), {
  side: 'right',
})
const open = defineModel<boolean>('open', { default: false })

const dialog = ref<HTMLDialogElement>()
// Content renders on first open only, keeping closed flyouts out of the SSR payload and the DOM.
const rendered = ref(false)

async function sync(isOpen: boolean) {
  const el = dialog.value
  if (!el) return
  if (isOpen) {
    // Render the content first: showModal() focuses the first focusable element it finds.
    rendered.value = true
    await nextTick()
    if (!el.open) el.showModal()
  } else if (el.open) {
    el.close()
  }
  document.documentElement.classList.toggle('overflow-hidden', isOpen)
}

onMounted(() => sync(open.value))
watch(open, sync, { flush: 'post' })
onBeforeUnmount(() => document.documentElement.classList.remove('overflow-hidden'))

// showModal() gives a focus trap, Esc to close, inert background and focus restoration natively.
const onClose = () => {
  open.value = false
}
const onBackdropClick = (event: MouseEvent) => {
  if (event.target === dialog.value) open.value = false
}
</script>

<template>
  <!-- Backdrop click is a pointer-only convenience; keyboard users close with Esc or the button. -->
  <!-- eslint-disable vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/no-static-element-interactions -->
  <dialog
    ref="dialog"
    :aria-label="title"
    :class="[
      'fixed inset-y-0 m-0 h-dvh max-h-none w-full max-w-md bg-surface p-0 text-ink shadow-xl backdrop:bg-black/40',
      side === 'right' ? 'right-0 left-auto' : 'left-0 right-auto',
    ]"
    @close="onClose"
    @click="onBackdropClick"
  >
    <div v-if="rendered" class="flex h-full flex-col">
      <header class="flex items-center justify-between border-b border-line px-4 py-2">
        <h2 class="text-base font-semibold">{{ title }}</h2>
        <IconButton :label="closeLabel" @click="open = false"><AppIcon name="close" /></IconButton>
      </header>
      <div class="flex-1 overflow-y-auto px-4"><slot /></div>
      <footer v-if="$slots.footer" class="border-t border-line p-4"><slot name="footer" /></footer>
    </div>
  </dialog>
  <!-- eslint-enable vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/no-static-element-interactions -->
</template>
