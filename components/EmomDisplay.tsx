'use client'

import React from 'react'

import type { GeneratedWorkout } from '@/types/workouts'

interface EmomDisplayProps {
  emom: NonNullable<GeneratedWorkout['emom']>
  movements: GeneratedWorkout['movements']
  renderIcon: (iconName: string) => React.ReactNode
}

export const EmomDisplay: React.FC<EmomDisplayProps> = ({ emom, movements, renderIcon }) => {
  if (emom.mode === 'alternating') {
    const intervalMinutes = emom.intervalSeconds / 60
    return (
      <div className="space-y-2">
        <div className="space-y-2">
          {emom.schedule.map((round, i) => (
            <div
              key={i}
              style={
                {
                  animation: `fade-in-up 0.3s ease-out ${i * 0.04}s both`,
                  '--fade-y': '6px',
                } as React.CSSProperties
              }
              className="flex items-center gap-3 dark:text-bone"
            >
              <span className="w-20 font-mono text-sm text-fg-muted">
                Min {i * intervalMinutes + 1}
              </span>
              {round.map((m, j) => (
                <span key={j} className="flex items-center gap-2">
                  {renderIcon(m.exercise.icon)}
                  <span>
                    {m.units} {m.exercise.name}
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    )
  }
  const everyLabel = emom.intervalSeconds === 60 ? 'minute' : `${emom.intervalSeconds / 60} minutes`
  return (
    <div className="space-y-2">
      <ul className="space-y-2">
        <li className="text-sm text-fg-muted dark:text-fg-muted">
          At the top of every {everyLabel}, complete:
        </li>
        {movements.map((movement, index) => (
          <li key={index} className="flex items-center gap-3 dark:text-bone">
            {renderIcon(movement.exercise.icon)}
            <span>
              {movement.units} {movement.exercise.name}
            </span>
          </li>
        ))}
        <li className="pt-2 text-sm text-fg-muted dark:text-fg-muted">
          Rest with whatever time remains before the next interval.
        </li>
      </ul>
    </div>
  )
}
