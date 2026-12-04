<script setup lang="ts">
const { locale, locales, t } = useI18n()
const switchLocalePath = useSwitchLocalePath()
</script>

<template>
  <nav :aria-label="t('nav.language')">
    <ul class="flex items-center">
      <li v-for="l in locales" :key="l.code">
        <NuxtLink
          :to="switchLocalePath(l.code)"
          :hreflang="l.language"
          :lang="l.code"
          :aria-current="l.code === locale ? 'true' : undefined"
          :class="[
            'inline-flex min-h-(--min-target) min-w-(--min-target) items-center justify-center rounded px-2 text-sm uppercase hover:bg-subtle',
            l.code === locale && 'font-semibold underline',
          ]"
        >
          {{ l.code }}
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
