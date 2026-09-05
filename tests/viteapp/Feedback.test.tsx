import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Feedback } from '@/viteapp/pages/Feedback'

describe('Feedback', () => {
  it('links to the feedback mailto address', () => {
    render(<Feedback />)

    expect(screen.getByRole('link', { name: 'Email feedback' })).toHaveAttribute(
      'href',
      'mailto:feedback@ironvolume.com'
    )
  })
})
