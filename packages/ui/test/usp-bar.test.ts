import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderToString } from 'vue/server-renderer'
import { createSSRApp, h } from 'vue'
import UspBar from '../src/components/UspBar.vue'

const messages = ['Free shipping & returns', '30-day returns', 'Pay on invoice']

const matchMedia = (matches: boolean) =>
  vi.stubGlobal('matchMedia', () => ({ matches, addEventListener() {}, removeEventListener() {} }))

describe('UspBar', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    matchMedia(false)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('server-renders every message so the bar has its final height before hydration', async () => {
    const html = await renderToString(createSSRApp({ render: () => h(UspBar, { messages }) }))
    for (const message of messages) expect(html).toContain(message.replace('&', '&amp;'))
    expect(html).toContain('min-h-10')
  })

  it('rotates through messages and wraps around', async () => {
    const wrapper = mount(UspBar, { props: { messages, intervalMs: 1000 } })
    const hidden = () => wrapper.findAll('li').map((li) => li.attributes('aria-hidden'))
    expect(hidden()).toEqual(['false', 'true', 'true'])
    await vi.advanceTimersByTimeAsync(1000)
    expect(hidden()).toEqual(['true', 'false', 'true'])
    await vi.advanceTimersByTimeAsync(2000)
    expect(hidden()).toEqual(['false', 'true', 'true'])
  })

  it('pauses while hovered', async () => {
    const wrapper = mount(UspBar, { props: { messages, intervalMs: 1000 } })
    await wrapper.trigger('mouseenter')
    await vi.advanceTimersByTimeAsync(3000)
    expect(wrapper.findAll('li')[0]!.attributes('aria-hidden')).toBe('false')
    await wrapper.trigger('mouseleave')
    await vi.advanceTimersByTimeAsync(1000)
    expect(wrapper.findAll('li')[1]!.attributes('aria-hidden')).toBe('false')
  })

  it('does not rotate when the user prefers reduced motion', async () => {
    matchMedia(true)
    const wrapper = mount(UspBar, { props: { messages, intervalMs: 1000 } })
    await vi.advanceTimersByTimeAsync(5000)
    expect(wrapper.findAll('li')[0]!.attributes('aria-hidden')).toBe('false')
  })

  it('stops its timer on unmount', async () => {
    const wrapper = mount(UspBar, { props: { messages, intervalMs: 1000 } })
    wrapper.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
