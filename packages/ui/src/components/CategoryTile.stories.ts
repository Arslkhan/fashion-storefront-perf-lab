import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { productImage } from '../stories/fixtures'
import CategoryTile from './CategoryTile.vue'

const meta = {
  title: 'Components/CategoryTile',
  component: CategoryTile,
  args: { href: '#women', label: 'Women', image: { ...productImage(0, '#b08968'), alt: '' } },
  decorators: [() => ({ template: '<div class="w-56"><story /></div>' })],
} satisfies Meta<typeof CategoryTile>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
