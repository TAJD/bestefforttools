import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BlogTag } from '@/viteapp/pages/BlogTag'

vi.mock('@/lib/blog', () => ({
  getPostsByTag: () => [{ slug: 'my-post', title: 'My Post' }],
  resolveTaxonomyLabel: (slug: string) => (slug === 'wod' ? 'WOD' : slug),
  getAllTags: () => ['WOD'],
}))

describe('BlogTag', () => {
  it('links each post to its blog post URL', () => {
    render(<BlogTag params={{ tag: 'wod' }} />)

    const link = screen.getByRole('link', { name: 'My Post' })
    expect(link).toHaveAttribute('href', '/blog/my-post')
  })
})
