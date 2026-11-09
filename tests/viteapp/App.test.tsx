import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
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
    await renderRoute('/goals')

    expect(screen.getByRole('link', { name: 'Goals' })).toHaveAttribute('aria-current', 'page')
  })

  it('renders a 404 for an unmatched path', async () => {
    await renderRoute('/nonexistent-route')

    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument()
  })
})
