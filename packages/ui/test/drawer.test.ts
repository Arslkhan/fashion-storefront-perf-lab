import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Drawer from '../src/components/Drawer.vue'

// happy-dom's <dialog> support varies between versions; stub the parts the component relies on.
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
})
afterEach(() => document.documentElement.classList.remove('overflow-hidden'))

const props = { title: 'Basket', closeLabel: 'Close basket' }

describe('Drawer', () => {
  it('does not render its content until first opened', async () => {
    const wrapper = mount(Drawer, {
      props: { ...props, open: false },
      slots: { default: '<p>Lines</p>' },
    })
    expect(wrapper.text()).not.toContain('Lines')
    await wrapper.setProps({ open: true })
    await nextTick()
    expect(wrapper.text()).toContain('Lines')
  })

  it('opens as a modal dialog and locks page scroll', async () => {
    const spy = vi.spyOn(HTMLDialogElement.prototype, 'showModal')
    const wrapper = mount(Drawer, { props: { ...props, open: false } })
    await wrapper.setProps({ open: true })
    await nextTick()
    expect(spy).toHaveBeenCalled()
    expect(document.documentElement.classList.contains('overflow-hidden')).toBe(true)
  })

  it('syncs state when the dialog closes itself (Esc)', async () => {
    const wrapper = mount(Drawer, { props: { ...props, open: true } })
    await wrapper.get('dialog').trigger('close')
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
  })

  it('closes from the labelled close button and from a backdrop click', async () => {
    const wrapper = mount(Drawer, { props: { ...props, open: true } })
    await nextTick()
    await wrapper.get('button[aria-label="Close basket"]').trigger('click')
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])

    const second = mount(Drawer, { props: { ...props, open: true } })
    await second.get('dialog').trigger('click')
    expect(second.emitted('update:open')?.at(-1)).toEqual([false])
  })

  it('names the dialog for assistive tech', () => {
    const wrapper = mount(Drawer, { props: { ...props, open: false } })
    expect(wrapper.get('dialog').attributes('aria-label')).toBe('Basket')
  })
})
