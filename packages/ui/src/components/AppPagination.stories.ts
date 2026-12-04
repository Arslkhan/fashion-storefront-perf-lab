import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import AppPagination from './AppPagination.vue'

const meta = {
  title: 'Components/AppPagination',
  component: AppPagination,
  args: { totalPages: 84, page: 1 },
  render: (args) => ({
    components: { AppPagination },
    setup: () => ({ args, page: ref(5) }),
    template: '<AppPagination v-bind="args" v-model:page="page" />',
  }),
} satisfies Meta<typeof AppPagination>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const FewPages: Story = { args: { totalPages: 3, page: 1 } }
