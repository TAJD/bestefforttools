import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Blog } from '@/viteapp/pages/Blog'

vi.mock('@/lib/blog', () => ({
  getAllPostsMetadata: () => [{ slug: 'my-post', title: 'My Post' }],
  getAllCategories: () => ['Training'],
}))

describe('Blog', () => {
  it('links each post to its blog post URL', () => {
    render(<Blog />)

    expect(screen.getByRole('link', { name: 'My Post' })).toHaveAttribute('href', '/blog/my-post')
  })

  it('links each category to its category URL', () => {
    render(<Blog />)

    expect(screen.getByRole('link', { name: 'Training' })).toHaveAttribute(
      'href',
      '/blog/category/training'
    )
  })
})
