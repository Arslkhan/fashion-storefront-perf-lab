import { defineStore } from 'pinia'

/** Transient UI state shared across components. Catalog and basket data live in the RPC layer. */
export const useUiStore = defineStore('ui', () => {
  const basketOpen = ref(false)
  const filtersOpen = ref(false)
  return { basketOpen, filtersOpen }
})
