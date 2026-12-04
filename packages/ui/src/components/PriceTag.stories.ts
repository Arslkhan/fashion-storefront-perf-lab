import type { Meta, StoryObj } from '@storybook/vue3-vite'
import PriceTag from './PriceTag.vue'

const meta = {
  title: 'Components/PriceTag',
  component: PriceTag,
  args: { current: 3999, locale: 'en-GB' },
} satisfies Meta<typeof PriceTag>
export default meta
type Story = StoryObj<typeof meta>

export const Regular: Story = {}
export const OnSale: Story = { args: { current: 3199, original: 3999, discountPercent: 20 } }
export const German: Story = {
  args: { current: 3199, original: 3999, discountPercent: 20, locale: 'de-DE' },
}
