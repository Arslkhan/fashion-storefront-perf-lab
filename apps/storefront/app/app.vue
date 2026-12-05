<script setup lang="ts">
const { locale, locales } = useI18n()
const { mode } = usePerfMode()
useHead(() => ({
  htmlAttrs: {
    lang: locales.value.find((l) => l.code === locale.value)?.language ?? locale.value,
    'data-perf-mode': mode,
  },
}))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
