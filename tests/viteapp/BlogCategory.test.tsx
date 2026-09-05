import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BlogCategory } from '@/viteapp/pages/BlogCategory'

const post = {
  slug: 'my-post',
  title: 'My Post',
  description: 'A post about training.',
  date: '2026-01-01',
  author: 'Iron Volume',
  category: 'Training',
  tags: ['WOD'],
  readingTime: '5 min read',
}

vi.mock('@/lib/blog', () => ({
  getPostsByCategory: () => [post],
  resolveTaxonomyLabel: (slug: string) => (slug === 'training' ? 'Training' : slug),
  getAllCategories: () => ['Training'],
}))

describe('BlogCategory', () => {
  it('links each post to its blog post URL', () => {
    render(<BlogCategory params={{ category: 'training' }} />)

    const link = screen.getByRole('link', { name: /My Post/ })
    expect(link).toHaveAttribute('href', '/blog/my-post')
  })

  it('renders the category as the page heading', () => {
    render(<BlogCategory params={{ category: 'training' }} />)

    expect(screen.getByRole('heading', { name: 'Training', level: 1 })).toBeInTheDocument()
  })
})
