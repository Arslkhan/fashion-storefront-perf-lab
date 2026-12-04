import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import FacetGroup from './FacetGroup.vue'

const meta = { title: 'Components/FacetGroup', component: FacetGroup } satisfies Meta<
  typeof FacetGroup
>
export default meta
type Story = StoryObj<typeof meta>

const render = (args: Story['args']) => ({
  components: { FacetGroup },
  setup: () => ({ args, selected: ref<string[]>(['kestrel']) }),
  template:
    '<div class="w-60"><FacetGroup v-bind="args" v-model="selected" /><p class="mt-2 text-xs">Selected: {{ selected.join(", ") || "none" }}</p></div>',
})

export const Brands: Story = {
  args: {
    title: 'Brand',
    options: [
      { value: 'northfield', label: 'Northfield', count: 42 },
      { value: 'kestrel', label: 'Kestrel', count: 17 },
      { value: 'halden', label: 'Halden', count: 0 },
    ],
  },
  render,
}
export const Colours: Story = {
  args: {
    title: 'Colour',
    options: [
      { value: 'black', label: 'Black', count: 31, hex: '#1a1a1a' },
      { value: 'navy', label: 'Navy', count: 12, hex: '#1f2f56' },
      { value: 'beige', label: 'Beige', count: 8, hex: '#d6c4a4' },
    ],
  },
  render,
}
