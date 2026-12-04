import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import SortSelect from './SortSelect.vue'

const meta = {
  title: 'Components/SortSelect',
  component: SortSelect,
  args: {
    label: 'Sort by',
    modelValue: 'recommended',
    options: [
      { value: 'recommended', label: 'Recommended' },
      { value: 'price-asc', label: 'Price: low to high' },
      { value: 'price-desc', label: 'Price: high to low' },
      { value: 'newest', label: 'Newest' },
    ],
  },
  render: (args) => ({
    components: { SortSelect },
    setup: () => ({ args, sort: ref('recommended') }),
    template: '<SortSelect v-bind="args" v-model="sort" />',
  }),
} satisfies Meta<typeof SortSelect>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
