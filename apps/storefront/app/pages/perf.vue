<script setup lang="ts">
import { AppButton } from '@shop/ui'
import {
  METRIC_NAMES,
  summarizeVitals,
  THRESHOLDS,
  type MetricName,
  type VitalsReport,
} from '~/perf/vitals'

// A developer tool, not part of the localised storefront: lives at /perf and stays out of search.
definePageMeta({ i18n: false })
useHead({ title: 'Performance lab', meta: [{ name: 'robots', content: 'noindex' }] })

const { mode } = usePerfMode()
const { data: reports, refresh } = await useFetch<VitalsReport[]>('/api/vitals', {
  default: () => [],
  server: false,
})

const rows = computed(() => summarizeVitals(reports.value ?? []))
const recent = computed(() => [...(reports.value ?? [])].reverse().slice(0, 25))

const format = (name: MetricName, value?: number) =>
  value === undefined ? '–' : name === 'CLS' ? value.toFixed(3) : `${Math.round(value)} ms`
const tone = (name: MetricName, value?: number) =>
  value === undefined ? '' : value <= THRESHOLDS[name] ? 'text-emerald-700' : 'text-red-700'
const keyOf = { LCP: 'lcp', INP: 'inp', CLS: 'cls' } as const

async function clear() {
  await $fetch('/api/vitals', { method: 'DELETE' })
  await refresh()
}
</script>

<template>
  <div class="mx-auto max-w-5xl">
    <h1 class="text-2xl font-bold">Performance lab</h1>
    <p class="mt-1 text-sm text-muted">
      This server runs in <strong data-testid="perf-mode">{{ mode }}</strong> mode. Field data from
      this browser session, 75th percentile per page type. Browse the shop, then refresh.
    </p>

    <div class="my-4 flex gap-2">
      <AppButton variant="secondary" @click="refresh()">Refresh</AppButton>
      <AppButton variant="secondary" @click="clear()">Clear data</AppButton>
    </div>

    <table class="w-full border-collapse text-left text-sm" data-testid="perf-summary">
      <caption class="mb-2 text-left font-semibold">
        Summary (p75)
      </caption>
      <thead>
        <tr class="border-b border-line">
          <th scope="col" class="py-2">Page</th>
          <th scope="col">Mode</th>
          <th scope="col">Samples</th>
          <th v-for="name in METRIC_NAMES" :key="name" scope="col">{{ name }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="`${row.mode}-${row.pageType}`" class="border-b border-line">
          <th scope="row" class="py-2 font-medium">{{ row.pageType }}</th>
          <td>{{ row.mode }}</td>
          <td>{{ row.samples }}</td>
          <td v-for="name in METRIC_NAMES" :key="name" :class="tone(name, row[keyOf[name]])">
            {{ format(name, row[keyOf[name]]) }}
          </td>
        </tr>
        <tr v-if="!rows.length">
          <td colspan="6" class="py-6 text-center text-muted">No samples yet.</td>
        </tr>
      </tbody>
    </table>

    <h2 class="mt-8 mb-2 font-semibold">Recent page loads and attribution</h2>
    <ul class="flex flex-col gap-2 text-sm">
      <li v-for="report in recent" :key="report.id" class="rounded border border-line p-3">
        <p class="font-medium">
          {{ report.path }} <span class="text-muted">· {{ report.mode }}</span>
        </p>
        <ul class="mt-1 text-muted">
          <li v-for="m in report.metrics" :key="m.name">
            <span :class="tone(m.name, m.value)">{{ m.name }} {{ format(m.name, m.value) }}</span>
            <span v-if="m.attribution"> · {{ m.attribution }}</span>
          </li>
        </ul>
      </li>
    </ul>
  </div>
</template>
