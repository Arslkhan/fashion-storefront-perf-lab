import type { Meta, StoryObj } from '@storybook/vue3-vite'
import LoadMore from './LoadMore.vue'

const meta = {
  title: 'Components/LoadMore',
  component: LoadMore,
  args: { shown: 24, total: 2000, progressLabel: 'Showing 24 of 2,000', buttonLabel: 'Load more' },
} satisfies Meta<typeof LoadMore>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Loading: Story = { args: { loading: true } }
export const Complete: Story = { args: { shown: 2000, progressLabel: 'Showing all 2,000' } }
