import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { FadeInUp, FadeInView, StaggerContainerView, StaggerItem } from './index'

describe('FadeInUp', () => {
  it('does not hide content in server-rendered markup', () => {
    const html = renderToStaticMarkup(<FadeInUp>hero content</FadeInUp>)
    expect(html).toContain('hero content')
    expect(html).not.toMatch(/opacity:\s*0/)
  })

  it('does not use a keyframe that fades from opacity 0', () => {
    const html = renderToStaticMarkup(<FadeInUp>hero content</FadeInUp>)
    expect(html).not.toContain('fade-in-up')
  })
})

describe('FadeInView', () => {
  it('does not hide content in server-rendered markup', () => {
    const html = renderToStaticMarkup(<FadeInView>below-fold content</FadeInView>)
    expect(html).toContain('below-fold content')
    expect(html).not.toMatch(/opacity:\s*0/)
  })
})

describe('StaggerContainerView', () => {
  it('does not hide items in server-rendered markup', () => {
    const html = renderToStaticMarkup(
      <StaggerContainerView>
        <StaggerItem>staggered content</StaggerItem>
      </StaggerContainerView>
    )
    expect(html).toContain('staggered content')
    expect(html).not.toMatch(/opacity:\s*0/)
    expect(html).not.toContain('fade-in-up')
  })
})
