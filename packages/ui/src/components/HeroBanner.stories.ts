import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { placeholder } from '../stories/fixtures'
import AppButton from './AppButton.vue'
import HeroBanner from './HeroBanner.vue'

const meta = {
  title: 'Components/HeroBanner',
  component: HeroBanner,
  parameters: { layout: 'padded' },
  args: {
    title: 'New season, new layers',
    subtitle: 'Jackets, knits and boots for the colder months.',
    image: { src: placeholder(1600, 700, '#7c8aa5'), alt: '', width: 1600, height: 700 },
  },
  render: (args) => ({
    components: { HeroBanner, AppButton },
    setup: () => ({ args }),
    template:
      '<HeroBanner v-bind="args"><template #actions><AppButton variant="secondary">Shop women</AppButton></template></HeroBanner>',
  }),
} satisfies Meta<typeof HeroBanner>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
