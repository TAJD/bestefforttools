import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BlogTag } from '@/viteapp/pages/BlogTag'

const post = {
  slug: 'my-post',
  title: 'My Post',
  description: 'A post about WODs.',
  date: '2026-01-01',
  author: 'Iron Volume',
  category: 'Training',
  tags: ['WOD'],
  readingTime: '5 min read',
}

vi.mock('@/lib/blog', () => ({
  getPostsByTag: () => [post],
  resolveTaxonomyLabel: (slug: string) => (slug === 'wod' ? 'WOD' : slug),
  getAllTags: () => ['WOD'],
}))

describe('BlogTag', () => {
  it('links each post to its blog post URL', () => {
    render(<BlogTag params={{ tag: 'wod' }} />)

    const link = screen.getByRole('link', { name: /My Post/ })
    expect(link).toHaveAttribute('href', '/blog/my-post')
  })

  it('renders the tag as the page heading', () => {
    render(<BlogTag params={{ tag: 'wod' }} />)

    expect(screen.getByRole('heading', { name: 'WOD', level: 1 })).toBeInTheDocument()
  })
})
