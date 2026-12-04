import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import { productImage } from '../stories/fixtures'
import BasketLine from './BasketLine.vue'

const meta = {
  title: 'Components/BasketLine',
  component: BasketLine,
  args: {
    name: 'Relaxed Wide-Leg Jeans',
    brand: 'Northfield',
    href: '#product',
    size: 'M',
    colour: 'Navy',
    image: productImage(0),
    price: { current: 5999 },
    maxQuantity: 5,
    locale: 'en-GB',
    removeLabel: 'Remove',
    quantity: 1,
  },
  render: (args) => ({
    components: { BasketLine },
    setup: () => ({ args, qty: ref(1) }),
    template: '<ul class="w-80"><BasketLine v-bind="args" v-model:quantity="qty" /></ul>',
  }),
} satisfies Meta<typeof BasketLine>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
