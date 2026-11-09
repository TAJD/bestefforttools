import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { Updates } from '@/viteapp/pages/Updates'
import { OpenSource } from '@/viteapp/pages/OpenSource'
import { APP_UPDATES } from '@/content/updates'
import openSource from '@/content/openSource.generated.json'

describe('Updates', () => {
  it('lists updates newest first with valid dates', () => {
    const dates = APP_UPDATES.map((u) => u.date)
    expect(dates.every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d)))).toBe(true)
    expect([...dates].sort().reverse()).toEqual(dates)
  })

  it('renders every update and marks the first as latest', () => {
    render(<Updates />)
    const list = screen.getByRole('list', { name: 'Updates' })
    const items = within(list).getAllByRole('article')
    expect(items).toHaveLength(APP_UPDATES.length)
    expect(within(items[0]).getByText('Latest')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: APP_UPDATES[0].title })).toBeInTheDocument()
  })
})

describe('OpenSource', () => {
  it('credits every direct runtime dependency', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
    const credited = new Set(openSource.runtime.map((p) => p.name))
    const missing = Object.keys(pkg.dependencies).filter((name) => !credited.has(name))
    expect(missing, 'run `pnpm generate:open-source`').toEqual([])
  })

  it('credits every direct build tool except type packages', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
    const credited = new Set(openSource.tools.map((p) => p.name))
    const missing = Object.keys(pkg.devDependencies).filter(
      (name) => !name.startsWith('@types/') && !credited.has(name)
    )
    expect(missing, 'run `pnpm generate:open-source`').toEqual([])
  })

  it('never publishes email addresses', () => {
    const authors = [...openSource.runtime, ...openSource.tools].flatMap((p) =>
      'author' in p && p.author ? [p.author] : []
    )
    expect(authors.filter((a) => a.includes('@'))).toEqual([])
  })

  it('renders fonts, runtime packages grouped by license, and build tools', () => {
    render(<OpenSource />)
    expect(screen.getByRole('heading', { name: 'Fonts' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'react' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Used to build it' })).toBeInTheDocument()
    expect(screen.getByText(/^MIT · \d+ packages$/)).toBeInTheDocument()
  })
})
