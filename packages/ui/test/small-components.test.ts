import { mount, type DOMWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppPagination from '../src/components/AppPagination.vue'
import ImageGallery from '../src/components/ImageGallery.vue'
import PriceRangeFilter from '../src/components/PriceRangeFilter.vue'
import PriceTag from '../src/components/PriceTag.vue'
import QuantityStepper from '../src/components/QuantityStepper.vue'

describe('PriceTag', () => {
  it('formats per locale and labels both prices for screen readers', () => {
    const wrapper = mount(PriceTag, {
      props: { current: 3199, original: 3999, discountPercent: 20, locale: 'de-DE' },
    })
    expect(wrapper.text().replace(/\s/g, ' ')).toContain('31,99 €')
    expect(wrapper.text()).toContain('Original price')
    expect(wrapper.find('del').exists()).toBe(true)
  })

  it('shows no strike-through without a real discount', () => {
    const wrapper = mount(PriceTag, { props: { current: 3999, original: 3999, locale: 'en-GB' } })
    expect(wrapper.find('del').exists()).toBe(false)
  })
})

describe('QuantityStepper', () => {
  it('disables the buttons at the limits', () => {
    const atMax = mount(QuantityStepper, { props: { modelValue: 5, min: 1, max: 5 } })
    expect(atMax.get('button[aria-label="Increase quantity"]').attributes('disabled')).toBeDefined()
    const atMin = mount(QuantityStepper, { props: { modelValue: 1, min: 1, max: 5 } })
    expect(atMin.get('button[aria-label="Decrease quantity"]').attributes('disabled')).toBeDefined()
  })

  it('clamps typed values to max and min', async () => {
    const wrapper = mount(QuantityStepper, { props: { modelValue: 3, min: 1, max: 5 } })
    const input = wrapper.get('input')
    await input.setValue('99')
    await input.trigger('change')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([5])
    await input.setValue('-4')
    await input.trigger('change')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([1])
  })

  it('steps down', async () => {
    const wrapper = mount(QuantityStepper, { props: { modelValue: 3 } })
    await wrapper.get('button[aria-label="Decrease quantity"]').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([2])
  })
})

describe('AppPagination', () => {
  it('marks the current page and collapses distant pages into gaps', () => {
    const wrapper = mount(AppPagination, { props: { totalPages: 84, page: 40 } })
    expect(wrapper.get('[aria-current="page"]').text()).toBe('40')
    expect(wrapper.text()).toContain('…')
    expect(wrapper.findAll('button').length).toBeLessThan(10)
  })

  it('disables previous on the first page and navigates', async () => {
    const wrapper = mount(AppPagination, { props: { totalPages: 5, page: 1 } })
    expect(wrapper.get('button[aria-label="Previous page"]').attributes('disabled')).toBeDefined()
    await wrapper.get('button[aria-label="Next page"]').trigger('click')
    expect(wrapper.emitted('update:page')?.[0]).toEqual([2])
  })
})

describe('PriceRangeFilter', () => {
  // VTU's setValue also fires `change` (for v-model.lazy); typing only fires `input`.
  const type = async (input: DOMWrapper<Element>, value: string) => {
    ;(input.element as HTMLInputElement).value = value
    await input.trigger('input')
  }

  const mountIt = () =>
    mount(PriceRangeFilter, { props: { bounds: { min: 1000, max: 20000 }, modelValue: {} } })

  it('commits cents on change, not on every keystroke', async () => {
    const wrapper = mountIt()
    const [min] = wrapper.findAll('input')
    await type(min!, '25')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await min!.trigger('change')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([{ min: 2500, max: undefined }])
  })

  it('rejects an inverted range with an alert', async () => {
    const wrapper = mountIt()
    const [min, max] = wrapper.findAll('input')
    await type(min!, '50')
    await type(max!, '20')
    await max!.trigger('change')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.find('[role="alert"]').exists()).toBe(true)
  })
})

describe('ImageGallery', () => {
  const images = [0, 1, 2].map((n) => ({
    src: `/${n}.svg`,
    alt: `Image ${n}`,
    width: 800,
    height: 1000,
  }))

  it('loads only the first image with high priority', async () => {
    const wrapper = mount(ImageGallery, { props: { images } })
    const main = () => wrapper.get('section > div img')
    expect(main().attributes()).toMatchObject({ loading: 'eager', fetchpriority: 'high' })
    await wrapper.findAll('button')[1]!.trigger('click')
    expect(main().attributes()).toMatchObject({ loading: 'lazy' })
  })

  it('moves with arrow keys using a roving tabindex', async () => {
    const wrapper = mount(ImageGallery, { props: { images }, attachTo: document.body })
    const group = wrapper.get('[role="group"]')
    await group.trigger('keydown', { key: 'ArrowRight' })
    const buttons = wrapper.findAll('button')
    expect(buttons[1]!.attributes('aria-current')).toBe('true')
    expect(buttons.map((b) => b.attributes('tabindex'))).toEqual(['-1', '0', '-1'])
    await group.trigger('keydown', { key: 'End' })
    expect(wrapper.findAll('button')[2]!.attributes('aria-current')).toBe('true')
    wrapper.unmount()
  })
})
