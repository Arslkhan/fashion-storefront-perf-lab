import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import FacetGroup from '../src/components/FacetGroup.vue'

const options = [
  { value: 'a', label: 'Alpha', count: 5 },
  { value: 'b', label: 'Beta', count: 0 },
  { value: 'c', label: 'Gamma', count: 0, hex: '#111111' },
]

describe('FacetGroup', () => {
  it('is a labelled fieldset of native checkboxes', () => {
    const wrapper = mount(FacetGroup, { props: { title: 'Brand', options, modelValue: [] } })
    expect(wrapper.get('legend').text()).toBe('Brand')
    expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(3)
  })

  it('emits the new selection when toggled', async () => {
    const wrapper = mount(FacetGroup, { props: { title: 'Brand', options, modelValue: ['c'] } })
    await wrapper.findAll('input')[0]!.setValue(true)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['c', 'a']])
  })

  it('removes a value when unchecked', async () => {
    const wrapper = mount(FacetGroup, { props: { title: 'Brand', options, modelValue: ['a'] } })
    await wrapper.findAll('input')[0]!.setValue(false)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[]])
  })

  it('disables empty options unless they are selected', () => {
    const wrapper = mount(FacetGroup, { props: { title: 'Brand', options, modelValue: ['c'] } })
    const inputs = wrapper.findAll('input')
    expect(inputs[1]!.attributes('disabled')).toBeDefined()
    expect(inputs[2]!.attributes('disabled')).toBeUndefined()
  })

  it('hides decorative swatches from assistive tech', () => {
    const wrapper = mount(FacetGroup, { props: { title: 'Colour', options, modelValue: [] } })
    expect(wrapper.get('[aria-hidden="true"]').attributes('style')).toContain('background-color')
  })
})
