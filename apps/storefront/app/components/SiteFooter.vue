<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <footer class="mt-16 border-t border-line py-8 text-sm text-muted">
    <div class="mx-auto max-w-screen-xl px-4">
      <p class="font-semibold text-ink">{{ t('shop.name') }} · {{ t('shop.tagline') }}</p>
      <p class="mt-1">{{ t('footer.note') }}</p>
    </div>
  </footer>
</template>
