import { readFileSync } from 'node:fs'
import satori from 'satori'
import { describe, expect, it } from 'vitest'
import { OG_SIZE, renderOgCard } from '@/lib/ogCard'

describe('renderOgCard', () => {
  it('keeps every element inside the share image', async () => {
    const boxes: { right: number; bottom: number }[] = []

    await satori(renderOgCard({ children: <div style={{ display: 'flex' }}>Title</div> }), {
      ...OG_SIZE,
      fonts: [{ name: 'sans-serif', data: readFileSync('scripts/assets/fonts/Inter-700.ttf') }],
      onNodeDetected: ({ left, top, width, height }) =>
        boxes.push({ right: left + width, bottom: top + height }),
    })

    expect(boxes.length).toBeGreaterThan(5)
    expect(Math.max(...boxes.map((b) => b.right))).toBeLessThanOrEqual(OG_SIZE.width)
    expect(Math.max(...boxes.map((b) => b.bottom))).toBeLessThanOrEqual(OG_SIZE.height)
  })
})
