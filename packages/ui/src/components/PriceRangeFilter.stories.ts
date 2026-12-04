import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import PriceRangeFilter from './PriceRangeFilter.vue'

const meta = {
  title: 'Components/PriceRangeFilter',
  component: PriceRangeFilter,
  args: { bounds: { min: 1299, max: 24999 } },
  render: (args) => ({
    components: { PriceRangeFilter },
    setup: () => ({ args, range: ref({}) }),
    template:
      '<div class="w-64"><PriceRangeFilter v-bind="args" v-model="range" /><pre class="mt-2 text-xs">{{ JSON.stringify(range) }}</pre></div>',
  }),
} satisfies Meta<typeof PriceRangeFilter>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
