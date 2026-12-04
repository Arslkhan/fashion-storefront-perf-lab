import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const dir = join(import.meta.dirname, '../src/components')
const files = readdirSync(dir)
const components = files.filter((f) => f.endsWith('.vue')).map((f) => f.replace('.vue', ''))

describe('component library conventions', () => {
  it('has components', () => {
    expect(components.length).toBeGreaterThan(0)
  })

  it.each(components)('%s has a Storybook story', (name) => {
    expect(files).toContain(`${name}.stories.ts`)
  })
})
