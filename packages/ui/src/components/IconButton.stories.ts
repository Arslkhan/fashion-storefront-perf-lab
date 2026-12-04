import type { Meta, StoryObj } from '@storybook/vue3-vite'
import AppIcon from './AppIcon.vue'
import IconButton from './IconButton.vue'

const meta = {
  title: 'Components/IconButton',
  component: IconButton,
  args: { label: 'Open basket' },
  render: (args) => ({
    components: { IconButton, AppIcon },
    setup: () => ({ args }),
    template: '<IconButton v-bind="args"><AppIcon name="bag" /></IconButton>',
  }),
} satisfies Meta<typeof IconButton>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Pressed: Story = { args: { label: 'Remove from wishlist', pressed: true } }
