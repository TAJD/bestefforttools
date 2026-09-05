import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BlogPost } from '@/viteapp/pages/BlogPost'

const post = {
  slug: 'my-post',
  title: 'My Post',
  description: 'desc',
  date: '2026-01-01',
  author: 'Iron Volume',
  category: 'HYROX',
  tags: ['WOD', 'HYROX'],
  readingTime: '5 min read',
}

vi.mock('@/lib/blog', () => ({
  getPostBySlug: () => post,
  getRelatedPosts: () => [],
}))

vi.mock('@/viteapp/mdxPosts', () => ({
  getMDXPostComponent: () => () => <p>Post body</p>,
}))

describe('BlogPost', () => {
  it('links each tag to its tag archive URL', () => {
    render(<BlogPost params={{ slug: 'my-post' }} />)

    expect(screen.getByRole('link', { name: 'WOD' })).toHaveAttribute('href', '/blog/tag/wod')
    const hyroxTagLink = screen
      .getAllByRole('link', { name: 'HYROX' })
      .find((link) => link.getAttribute('href') === '/blog/tag/hyrox')
    expect(hyroxTagLink).toBeDefined()
  })

  it('emits BlogPosting and breadcrumb structured data', () => {
    const { container } = render(<BlogPost params={{ slug: 'my-post' }} />)

    const scripts = Array.from(
      container.querySelectorAll('script[type="application/ld+json"]')
    ).map((el) => JSON.parse(el.innerHTML))

    expect(
      scripts.some((data) => data['@type'] === 'BlogPosting' && data.headline === 'My Post')
    ).toBe(true)
    expect(scripts.some((data) => data['@type'] === 'BreadcrumbList')).toBe(true)
  })
})
