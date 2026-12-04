import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { productImage } from '../stories/fixtures'
import ProductCard from './ProductCard.vue'

const meta = {
  title: 'Components/ProductCard',
  component: ProductCard,
  args: {
    href: '#product',
    name: 'Relaxed Wide-Leg Jeans',
    brand: 'Northfield',
    image: productImage(0),
    price: { current: 5999 },
    locale: 'en-GB',
  },
  decorators: [() => ({ template: '<div class="w-56"><story /></div>' })],
} satisfies Meta<typeof ProductCard>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const OnSale: Story = {
  args: { price: { current: 4799, original: 5999, discountPercent: 20 } },
}
export const Wishlisted: Story = { args: { wishlisted: true } }
export const Priority: Story = { args: { priority: true } }
