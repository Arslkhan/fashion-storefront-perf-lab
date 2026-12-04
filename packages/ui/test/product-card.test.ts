import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ProductCard from '../src/components/ProductCard.vue'

const base = {
  href: '/en/p/jeans-1',
  name: 'Wide-Leg Jeans',
  brand: 'Northfield',
  image: { src: '/img.svg', alt: 'Jeans', width: 800, height: 1000 },
  price: { current: 5999 },
  locale: 'en-GB',
}

describe('ProductCard', () => {
  it('renders a sized, lazy image by default so the grid does not shift', () => {
    const img = mount(ProductCard, { props: base }).get('img')
    expect(img.attributes()).toMatchObject({ width: '800', height: '1000', loading: 'lazy' })
    expect(img.attributes('fetchpriority')).toBe('auto')
  })

  it('loads priority images eagerly with high fetch priority', () => {
    const img = mount(ProductCard, { props: { ...base, priority: true } }).get('img')
    expect(img.attributes()).toMatchObject({ loading: 'eager', fetchpriority: 'high' })
  })

  it('links to the product and does not nest the wishlist button inside the link', () => {
    const wrapper = mount(ProductCard, { props: base })
    const link = wrapper.get('a')
    expect(link.attributes('href')).toBe('/en/p/jeans-1')
    expect(link.find('button').exists()).toBe(false)
  })

  it('exposes wishlist state and emits on toggle', async () => {
    const wrapper = mount(ProductCard, { props: { ...base, wishlisted: true } })
    const button = wrapper.get('button')
    expect(button.attributes('aria-pressed')).toBe('true')
    expect(button.attributes('aria-label')).toBe('Add to wishlist')
    await button.trigger('click')
    expect(wrapper.emitted('toggle-wishlist')).toHaveLength(1)
  })

  it('shows sale pricing', () => {
    const wrapper = mount(ProductCard, {
      props: { ...base, price: { current: 4799, original: 5999, discountPercent: 20 } },
    })
    expect(wrapper.text()).toContain('€47.99')
    expect(wrapper.text()).toContain('€59.99')
    expect(wrapper.text()).toContain('-20%')
  })
})
