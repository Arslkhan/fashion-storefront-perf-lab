import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import SizePicker from './SizePicker.vue'

const meta = {
  title: 'Components/SizePicker',
  component: SizePicker,
  args: {
    legend: 'Size',
    options: [
      { value: 'XS', label: 'XS', available: true },
      { value: 'S', label: 'S', available: true },
      { value: 'M', label: 'M', available: false },
      { value: 'L', label: 'L', available: true },
      { value: 'XL', label: 'XL', available: true },
    ],
  },
  render: (args) => ({
    components: { SizePicker },
    setup: () => ({ args, size: ref<string>() }),
    template: '<SizePicker v-bind="args" v-model="size" />',
  }),
} satisfies Meta<typeof SizePicker>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
