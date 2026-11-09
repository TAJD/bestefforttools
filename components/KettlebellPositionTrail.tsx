import React from 'react'
import type { BellPosition, TrailPoint } from '@/types/kettlebellComplex'

interface KettlebellPositionTrailProps {
  trail: TrailPoint[]
  className?: string
}

const LANES: { position: BellPosition; label: string; y: number }[] = [
  { position: 'overhead', label: 'Overhead', y: 24 },
  { position: 'rack', label: 'Rack', y: 68 },
  { position: 'hang', label: 'Hang', y: 112 },
  { position: 'ground', label: 'Ground', y: 156 },
]

const LANE_Y: Record<BellPosition, number> = LANES.reduce(
  (map, lane) => ({ ...map, [lane.position]: lane.y }),
  {} as Record<BellPosition, number>
)

const GUTTER = 62
const STEP = 58
const HEIGHT = 184

const POSITION_LABEL: Record<BellPosition, string> = {
  ground: 'ground',
  hang: 'hang',
  rack: 'rack',
  overhead: 'overhead',
}

function describe(trail: TrailPoint[]): string {
  const walked = trail.slice(0, -1).map((point, i) => {
    const position = POSITION_LABEL[point.position]
    if (point.stepIndex !== null) return `step ${point.stepIndex + 1} to ${position}`
    return i === 0 ? position : `lowered to ${position}`
  })
  return `Bell path: ${walked.join(', then ')}, then lowered to ground.`
}

export const KettlebellPositionTrail: React.FC<KettlebellPositionTrailProps> = ({
  trail,
  className,
}) => {
  const width = GUTTER + (trail.length - 1) * STEP + 20
  const points = trail.map((point, i) => ({
    x: GUTTER + i * STEP,
    y: LANE_Y[point.position],
    position: point.position,
    stepIndex: point.stepIndex,
  }))
  const climb = points.slice(0, -1)
  const lowering = points.slice(-2)

  return (
    <figure className={className}>
      <div
        className="overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink dark:focus-visible:outline-lime"
        tabIndex={0}
        role="region"
        aria-label="Bell path graph"
      >
        <svg
          viewBox={`0 0 ${width} ${HEIGHT}`}
          role="img"
          aria-label={describe(trail)}
          className="h-auto w-full"
          style={{ minWidth: Math.round(width * 0.75) }}
          preserveAspectRatio="xMidYMid meet"
        >
          {LANES.map((lane) => (
            <g key={lane.position}>
              <text
                x={0}
                y={lane.y + 4}
                className="fill-current font-mono text-[12px] uppercase tracking-widest text-fg-muted"
              >
                {lane.label}
              </text>
              <line
                x1={GUTTER - 10}
                y1={lane.y}
                x2={width - 8}
                y2={lane.y}
                className="stroke-current text-fg-muted/25"
                strokeWidth={1}
                strokeDasharray="2 4"
              />
            </g>
          ))}

          <polyline
            points={climb.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            className="stroke-current text-ink dark:text-lime"
            strokeWidth={3}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <polyline
            points={lowering.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            className="stroke-current text-fg-muted"
            strokeWidth={2}
            strokeDasharray="4 4"
            strokeLinecap="round"
          />

          {points.map((point, i) => {
            const isEnd = i === 0 || i === points.length - 1
            if (isEnd) {
              return (
                <g key={i} data-trail-point="end">
                  <circle cx={point.x} cy={point.y} r={5} className="fill-current text-fg-muted" />
                </g>
              )
            }
            if (point.stepIndex === null) {
              return (
                <g key={i} data-trail-point="lowering">
                  <title>{`Lowered to ${POSITION_LABEL[point.position]}`}</title>
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={6}
                    strokeWidth={2}
                    strokeDasharray="3 2"
                    className="fill-bone stroke-current text-fg-muted dark:fill-ink-2"
                  />
                </g>
              )
            }
            return (
              <g key={i} data-trail-point="step">
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={9}
                  className="fill-current stroke-current stroke-1 text-ink dark:text-lime"
                />
                <text
                  x={point.x}
                  y={point.y + 4}
                  textAnchor="middle"
                  className="fill-current font-mono text-[12px] font-bold text-bone dark:text-ink"
                >
                  {point.stepIndex + 1}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <figcaption className="mt-2 text-xs text-fg-muted">
        Numbers match the sequence. A hollow circle means lowering the bell between movements; the
        dashed line is lowering it once the last rep is done.
      </figcaption>
    </figure>
  )
}

export default KettlebellPositionTrail
