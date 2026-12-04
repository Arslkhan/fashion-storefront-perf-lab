import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { productImage } from '../stories/fixtures'
import ImageGallery from './ImageGallery.vue'

const meta = {
  title: 'Components/ImageGallery',
  component: ImageGallery,
  args: {
    images: [
      productImage(0, '#8e9aaf'),
      productImage(1, '#a3b18a'),
      productImage(2, '#cdb4a2'),
      productImage(3, '#9aa5b1'),
    ],
  },
  decorators: [() => ({ template: '<div class="w-80"><story /></div>' })],
} satisfies Meta<typeof ImageGallery>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const SingleImage: Story = { args: { images: [productImage(0)] } }
