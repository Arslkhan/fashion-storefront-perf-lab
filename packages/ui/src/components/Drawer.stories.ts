import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import AppButton from './AppButton.vue'
import Drawer from './Drawer.vue'

const meta = {
  title: 'Components/Drawer',
  component: Drawer,
  args: { title: 'Basket', closeLabel: 'Close basket' },
  render: (args) => ({
    components: { Drawer, AppButton },
    setup: () => ({ args, open: ref(false) }),
    template: `<div><AppButton @click="open = true">Open basket</AppButton>
      <Drawer v-bind="args" v-model:open="open">
        <p class="py-4 text-sm">Esc, the close button or a click on the backdrop closes the drawer; focus returns to the trigger.</p>
        <template #footer><AppButton block @click="open = false">Continue shopping</AppButton></template>
      </Drawer></div>`,
  }),
} satisfies Meta<typeof Drawer>
export default meta
type Story = StoryObj<typeof meta>

export const Right: Story = {}
export const Left: Story = { args: { side: 'left' } }
