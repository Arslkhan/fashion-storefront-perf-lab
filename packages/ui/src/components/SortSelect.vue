<script setup lang="ts">
import { useId } from 'vue'

defineProps<{ label: string; options: { value: string; label: string }[] }>()
const model = defineModel<string>({ required: true })
const id = useId()
</script>

<template>
  <div class="flex items-center gap-2">
    <label :for="id" class="text-sm text-muted">{{ label }}</label>
    <select
      :id="id"
      v-model="model"
      class="min-h-(--min-target) rounded-md border border-line bg-surface px-3 text-sm"
    >
      <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
    </select>
  </div>
</template>
