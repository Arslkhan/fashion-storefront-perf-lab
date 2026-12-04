import type { Meta, StoryObj } from '@storybook/vue3-vite'
import UspBar from './UspBar.vue'

const meta = {
  title: 'Components/UspBar',
  component: UspBar,
  parameters: { layout: 'fullscreen' },
  args: { messages: ['Free shipping & returns', '30-day returns', 'Pay on invoice'] },
} satisfies Meta<typeof UspBar>
export default meta
type Story = StoryObj<typeof meta>

export const Rotating: Story = { args: { intervalMs: 2500 } }
export const Single: Story = { args: { messages: ['Free shipping & returns'] } }
