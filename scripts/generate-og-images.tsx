import fs from 'node:fs'
import path from 'node:path'
import type { ReactElement } from 'react'
import satori from 'satori'
import { Resvg } from '@resvg/resvg-js'
import { getAllPosts } from '../lib/blog'
import { renderOgCard, OG_SIZE, INK, IRON, LIME, BONE } from '../lib/ogCard'

const THUMB_WIDTH = 480
const outDir = path.join(process.cwd(), 'dist')
const fontsDir = path.join(process.cwd(), 'scripts/assets/fonts')

const fonts = [
  {
    name: 'sans-serif',
    data: fs.readFileSync(path.join(fontsDir, 'Inter-400.ttf')),
    weight: 400 as const,
    style: 'normal' as const,
  },
  {
    name: 'sans-serif',
    data: fs.readFileSync(path.join(fontsDir, 'Inter-700.ttf')),
    weight: 700 as const,
    style: 'normal' as const,
  },
  {
    name: 'sans-serif',
    data: fs.readFileSync(path.join(fontsDir, 'Inter-900.ttf')),
    weight: 900 as const,
    style: 'normal' as const,
  },
]

function homeCard() {
  return renderOgCard({
    background: INK,
    color: BONE,
    barColor: LIME,
    dotColor: LIME,
    topBarRight: 'v4 · 2026',
    bottomBorderWidth: 2,
    bottomBorderColor: BONE,
    bottomRight: '100+ exercises · 5 formats · ∞ workouts',
    children: (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          width: '100%',
          gap: 24,
        }}
      >
        <div
          style={{
            fontSize: 18,
            letterSpacing: 4,
            color: LIME,
            textTransform: 'uppercase',
            fontWeight: 700,
          }}
        >
          / Free workout generator
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            fontSize: 128,
            fontWeight: 900,
            lineHeight: 0.92,
            letterSpacing: -2,
            textTransform: 'uppercase',
          }}
        >
          <span>Program</span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
            <span>the</span>
            <span style={{ background: LIME, color: INK, padding: '0 16px' }}>work</span>
            <span>.</span>
          </div>
        </div>
        <div style={{ fontSize: 28, color: BONE, opacity: 0.8, maxWidth: 900 }}>
          Randomised WODs · HYROX prep · Deck of cards · EMOM · 21-15-9
        </div>
      </div>
    ),
  })
}

function blogIndexCard() {
  return renderOgCard({
    bottomLeft: 'ironvolume.com/blog',
    children: (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          width: '100%',
          gap: 32,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            alignSelf: 'flex-start',
            border: `3px solid ${INK}`,
            background: LIME,
            padding: '8px 20px',
            fontSize: 22,
            letterSpacing: 4,
            textTransform: 'uppercase',
            fontWeight: 800,
          }}
        >
          BLOG
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 220,
            fontWeight: 900,
            lineHeight: 0.9,
            letterSpacing: -4,
            textTransform: 'uppercase',
          }}
        >
          FIELD NOTES.
        </div>
        <div style={{ display: 'flex', fontSize: 32, maxWidth: 900, lineHeight: 1.2, color: IRON }}>
          Training guides, programming principles, and the odd rant.
        </div>
      </div>
    ),
  })
}

function athxCard() {
  return renderOgCard({
    bottomLeft: 'ironvolume.com/athx-benchmark-calculator',
    bottomRight: 'Free ↗',
    topBarRight: '/ ATHX',
    children: (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          width: '100%',
          gap: 24,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            alignSelf: 'flex-start',
            border: `3px solid ${INK}`,
            background: LIME,
            padding: '8px 20px',
            fontSize: 20,
            letterSpacing: 4,
            textTransform: 'uppercase',
            fontWeight: 800,
          }}
        >
          BENCHMARK CALCULATOR
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 100,
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: -2,
            textTransform: 'uppercase',
          }}
        >
          ATHX SCORES.
        </div>
        <div style={{ display: 'flex', fontSize: 28, maxWidth: 900, lineHeight: 1.3, color: IRON }}>
          Strength · Endurance · MetCon X — your three ATHX zone scores.
        </div>
      </div>
    ),
  })
}

function hyroxPacingCard() {
  return renderOgCard({
    bottomLeft: 'ironvolume.com/hyrox-pacing-calculator',
    bottomRight: 'Free ↗',
    topBarRight: '/ HYROX',
    children: (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          width: '100%',
          gap: 24,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            alignSelf: 'flex-start',
            border: `3px solid ${INK}`,
            background: LIME,
            padding: '8px 20px',
            fontSize: 20,
            letterSpacing: 4,
            textTransform: 'uppercase',
            fontWeight: 800,
          }}
        >
          PACING CALCULATOR
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 100,
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: -2,
            textTransform: 'uppercase',
          }}
        >
          RACE SPLITS.
        </div>
        <div style={{ display: 'flex', fontSize: 28, maxWidth: 900, lineHeight: 1.3, color: IRON }}>
          8 runs · 8 stations — a full 16-segment pacing plan for your goal time.
        </div>
      </div>
    ),
  })
}

function blogPostCard(post: { title: string; category: string; readingTime: string }) {
  return renderOgCard({
    children: (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          width: '100%',
          gap: 32,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            alignSelf: 'flex-start',
            border: `3px solid ${INK}`,
            background: LIME,
            padding: '8px 20px',
            fontSize: 22,
            letterSpacing: 4,
            textTransform: 'uppercase',
            fontWeight: 800,
          }}
        >
          {post.category}
        </div>
        <div
          style={{
            fontSize: 84,
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: -1,
            maxWidth: 1060,
          }}
        >
          {post.title}
        </div>
        {post.readingTime && (
          <div
            style={{
              fontSize: 24,
              color: IRON,
              textTransform: 'uppercase',
              letterSpacing: 4,
              fontWeight: 700,
            }}
          >
            {post.readingTime}
          </div>
        )}
      </div>
    ),
  })
}

async function writeCard(node: ReactElement, outPath: string, alsoThumbnail = false) {
  const svg = await satori(node, { width: OG_SIZE.width, height: OG_SIZE.height, fonts })
  const png = new Resvg(svg).render().asPng()
  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(outPath, png)
  console.log(`og image -> ${path.relative(process.cwd(), outPath)}`)

  if (alsoThumbnail) {
    const thumb = new Resvg(svg, {
      fitTo: { mode: 'width', value: THUMB_WIDTH },
    })
      .render()
      .asPng()
    const thumbPath = path.join(path.dirname(outPath), 'thumbnail.png')
    fs.writeFileSync(thumbPath, thumb)
    console.log(`thumbnail -> ${path.relative(process.cwd(), thumbPath)}`)
  }
}

async function main() {
  await writeCard(homeCard(), path.join(outDir, 'opengraph-image.png'))
  await writeCard(blogIndexCard(), path.join(outDir, 'blog', 'opengraph-image.png'))
  await writeCard(athxCard(), path.join(outDir, 'athx-benchmark-calculator', 'opengraph-image.png'))
  await writeCard(
    hyroxPacingCard(),
    path.join(outDir, 'hyrox-pacing-calculator', 'opengraph-image.png')
  )

  for (const post of getAllPosts()) {
    await writeCard(
      blogPostCard(post),
      path.join(outDir, 'blog', post.slug, 'opengraph-image.png'),
      true
    )
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
