import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BrandCarousel from './BrandCarousel.vue'

const names = [
  'Northfield',
  'Atelier Nord',
  'Kestrel',
  'Maison Verre',
  'Loom & Co',
  'Halden',
  'Pale Harbour',
  'Studio Amber',
]

const meta = {
  title: 'Components/BrandCarousel',
  component: BrandCarousel,
  parameters: { layout: 'padded' },
  args: { brands: names.map((name) => ({ name, href: `#${name}` })) },
} satisfies Meta<typeof BrandCarousel>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
