import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BlogCategory } from '@/viteapp/pages/BlogCategory'

vi.mock('@/lib/blog', () => ({
  getPostsByCategory: () => [{ slug: 'my-post', title: 'My Post' }],
  resolveTaxonomyLabel: (slug: string) => (slug === 'training' ? 'Training' : slug),
  getAllCategories: () => ['Training'],
}))

describe('BlogCategory', () => {
  it('links each post to its blog post URL', () => {
    render(<BlogCategory params={{ category: 'training' }} />)

    const link = screen.getByRole('link', { name: 'My Post' })
    expect(link).toHaveAttribute('href', '/blog/my-post')
  })
})
