import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BlogPost } from '@/viteapp/pages/BlogPost'

vi.mock('@/lib/blog', () => ({
  getPostBySlug: () => ({
    slug: 'my-post',
    title: 'My Post',
    description: 'desc',
    tags: ['WOD', 'HYROX'],
  }),
}))

vi.mock('@/viteapp/mdxPosts', () => ({
  getMDXPostComponent: () => () => <p>Post body</p>,
}))

describe('BlogPost', () => {
  it('links each tag to its tag archive URL', () => {
    render(<BlogPost params={{ slug: 'my-post' }} />)

    expect(screen.getByRole('link', { name: 'WOD' })).toHaveAttribute('href', '/blog/tag/wod')
    expect(screen.getByRole('link', { name: 'HYROX' })).toHaveAttribute('href', '/blog/tag/hyrox')
  })
})
