import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Blog } from '@/viteapp/pages/Blog'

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
  getAllPostsMetadata: () => [post],
  getAllCategories: () => ['Training'],
}))

describe('Blog', () => {
  it('links each post to its blog post URL', () => {
    render(<Blog />)

    expect(screen.getByRole('link', { name: /My Post/ })).toHaveAttribute('href', '/blog/my-post')
  })

  it('links each category to its category URL', () => {
    render(<Blog />)

    expect(screen.getByRole('link', { name: 'Training' })).toHaveAttribute(
      'href',
      '/blog/category/training'
    )
  })

  it('renders the page heading and post description', () => {
    render(<Blog />)

    expect(screen.getByRole('heading', { name: 'Blog', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('A post about training.')).toBeInTheDocument()
  })
})
