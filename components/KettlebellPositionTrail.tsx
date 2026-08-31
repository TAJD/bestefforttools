import React from 'react'
import type { BellPosition } from '@/types/kettlebellComplex'

interface KettlebellPositionTrailProps {
  trail: BellPosition[]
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

function describe(trail: BellPosition[]): string {
  const walked = trail.slice(0, -1).map((position) => POSITION_LABEL[position])
  return `Bell path: ${walked.join(', then ')}, then lowered to ground.`
}

export const KettlebellPositionTrail: React.FC<KettlebellPositionTrailProps> = ({
  trail,
  className,
}) => {
  const width = GUTTER + (trail.length - 1) * STEP + 20
  const points = trail.map((position, i) => ({
    x: GUTTER + i * STEP,
    y: LANE_Y[position],
  }))
  const climb = points.slice(0, -1)
  const lowering = points.slice(-2)

  return (
    <figure className={className}>
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${HEIGHT}`}
          role="img"
          aria-label={describe(trail)}
          className="h-auto w-full"
          style={{ minWidth: width }}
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
            className="stroke-current text-lime"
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
            return (
              <g key={i}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isEnd ? 5 : 9}
                  className={
                    isEnd
                      ? 'fill-current text-fg-muted'
                      : 'fill-current stroke-current stroke-1 text-lime'
                  }
                />
                {!isEnd && (
                  <text
                    x={point.x}
                    y={point.y + 4}
                    textAnchor="middle"
                    className="fill-current font-mono text-[12px] font-bold text-ink"
                  >
                    {i}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      </div>
      <figcaption className="mt-2 font-mono text-[10px] uppercase tracking-widest text-fg-muted">
        Solid = the complex. Dashed = lowering the bell once the last rep is done.
      </figcaption>
    </figure>
  )
}

export default KettlebellPositionTrail
