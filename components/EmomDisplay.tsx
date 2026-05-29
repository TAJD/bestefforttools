'use client'

import React from 'react'
import { motion } from 'framer-motion'

import type { GeneratedWorkout } from '@/types/workouts'

interface EmomDisplayProps {
  emom: NonNullable<GeneratedWorkout['emom']>
  movements: GeneratedWorkout['movements']
  reducedMotion: boolean | null
  renderIcon: (iconName: string) => React.ReactNode
}

export const EmomDisplay: React.FC<EmomDisplayProps> = ({
  emom,
  movements,
  reducedMotion,
  renderIcon,
}) => {
  if (emom.mode === 'alternating') {
    const intervalMinutes = emom.intervalSeconds / 60
    return (
      <div className="space-y-2">
        <motion.div
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: reducedMotion ? 0 : 0.04 } },
          }}
          className="space-y-2"
        >
          {emom.schedule.map((round, i) => (
            <motion.div
              key={i}
              variants={{
                hidden: { opacity: 0, y: reducedMotion ? 0 : 6 },
                show: { opacity: 1, y: 0 },
              }}
              className="flex items-center gap-3 dark:text-bone"
              aria-label={`Minute ${i * intervalMinutes + 1}`}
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
            </motion.div>
          ))}
        </motion.div>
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
