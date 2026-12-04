import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Breadcrumbs from './Breadcrumbs.vue'

const meta = {
  title: 'Components/Breadcrumbs',
  component: Breadcrumbs,
  args: {
    items: [{ label: 'Home', href: '#' }, { label: 'Women', href: '#' }, { label: 'Dresses' }],
  },
} satisfies Meta<typeof Breadcrumbs>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
