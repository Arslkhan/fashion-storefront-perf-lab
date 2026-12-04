<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const { t } = useI18n()
const localePath = useLocalePath()
const title = computed(() =>
  props.error.statusCode === 404 ? t('error.notFound') : t('error.generic'),
)
useHead({ title })
</script>

<template>
  <NuxtLayout>
    <section class="py-16 text-center">
      <p class="text-sm text-muted">{{ error.statusCode }}</p>
      <h1 class="mt-2 text-3xl font-bold">{{ title }}</h1>
      <NuxtLink :to="localePath('/')" class="mt-6 inline-block underline" @click="clearError()">
        {{ t('error.home') }}
      </NuxtLink>
    </section>
  </NuxtLayout>
</template>
