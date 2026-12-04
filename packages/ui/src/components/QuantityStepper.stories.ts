import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import QuantityStepper from './QuantityStepper.vue'

const meta = {
  title: 'Components/QuantityStepper',
  component: QuantityStepper,
  args: { modelValue: 1, min: 1, max: 5 },
  render: (args) => ({
    components: { QuantityStepper },
    setup: () => ({ args, qty: ref(2) }),
    template: '<QuantityStepper v-bind="args" v-model="qty" />',
  }),
} satisfies Meta<typeof QuantityStepper>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
