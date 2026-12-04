import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SizePicker from '../src/components/SizePicker.vue'

const options = [
  { value: 'S', label: 'S', available: true },
  { value: 'M', label: 'M', available: false },
  { value: 'L', label: 'L', available: true },
]

describe('SizePicker', () => {
  it('uses native radios grouped under a legend', () => {
    const wrapper = mount(SizePicker, { props: { legend: 'Size', options } })
    expect(wrapper.get('legend').text()).toBe('Size')
    const radios = wrapper.findAll('input[type="radio"]')
    expect(radios).toHaveLength(3)
    expect(new Set(radios.map((r) => r.attributes('name'))).size).toBe(1)
  })

  it('disables sold-out sizes and announces why', () => {
    const wrapper = mount(SizePicker, { props: { legend: 'Size', options } })
    expect(wrapper.findAll('input')[1]!.attributes('disabled')).toBeDefined()
    expect(wrapper.text()).toContain('sold out')
  })

  it('emits the chosen size', async () => {
    const wrapper = mount(SizePicker, { props: { legend: 'Size', options } })
    await wrapper.findAll('input')[2]!.setValue(true)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['L'])
  })
})
