import { describe, it, expect } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { App } from '@/viteapp/App'
import { loaders, matchRoute } from '@/viteapp/clientRoutes'

/** Mirrors what entry-client/entry-server do: resolve the chunk, then render. */
async function renderRoute(path: string) {
  const match = matchRoute(path)
  const Component = match ? (await loaders[match.key](match.params)).default : undefined
  return render(<App path={path} Component={Component} params={match?.params} />)
}

describe('App', () => {
  it('renders the header, footer, and skip link around the routed page', async () => {
    await renderRoute('/about')

    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute(
      'href',
      '#main-content'
    )
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'About Iron Volume' })).toBeInTheDocument()
  })

  it('marks the current page as active in the main navigation', async () => {
    await renderRoute('/hyrox-pacing-calculator')

    const nav = screen.getByRole('navigation', { name: 'Main navigation' })
    fireEvent.click(within(nav).getByRole('button', { name: 'Track' }))
    expect(within(nav).getByRole('button', { name: 'Track' })).toHaveAttribute(
      'aria-expanded',
      'true'
    )
    expect(within(nav).getByRole('link', { name: 'HYROX Pacing Calculator' })).toHaveAttribute(
      'aria-current',
      'page'
    )
  })

  it('groups the header into Generate, Track and Learn and closes on Escape', async () => {
    await renderRoute('/')

    const nav = screen.getByRole('navigation', { name: 'Main navigation' })
    expect(
      within(nav)
        .getAllByRole('button')
        .map((b) => b.textContent)
    ).toEqual(['Generate', 'Track', 'Learn'])
    fireEvent.click(within(nav).getByRole('button', { name: 'Generate' }))
    expect(within(nav).getByRole('link', { name: 'Workout Generator' })).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(within(nav).queryByRole('link', { name: 'Workout Generator' })).not.toBeInTheDocument()
  })

  it('renders a 404 for an unmatched path', async () => {
    await renderRoute('/nonexistent-route')

    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument()
  })
})
