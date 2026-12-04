import type { Meta, StoryObj } from '@storybook/vue3-vite'
import AppIcon, { type IconName } from './AppIcon.vue'

const names: IconName[] = [
  'heart',
  'heart-filled',
  'bag',
  'close',
  'chevron-left',
  'chevron-right',
  'check',
  'minus',
  'plus',
  'filter',
]

const meta = {
  title: 'Components/AppIcon',
  component: AppIcon,
  args: { name: 'bag', size: 24 },
} satisfies Meta<typeof AppIcon>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const AllIcons: Story = {
  render: () => ({
    components: { AppIcon },
    setup: () => ({ names }),
    template:
      '<ul class="flex gap-4"><li v-for="n in names" :key="n" class="flex flex-col items-center gap-1 text-xs"><AppIcon :name="n" :size="28" />{{ n }}</li></ul>',
  }),
}
