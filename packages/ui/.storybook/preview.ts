import type { Preview } from '@storybook/vue3-vite'
import '../src/styles.css'

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    a11y: { test: 'error' },
  },
}

export default preview
