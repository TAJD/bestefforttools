import React from 'react'
import type { HyroxWodWorkout } from '@/types/hyrox'

const formatAmount = (amount: number, unit: 'distance' | 'rep') =>
  unit === 'distance' ? `${amount}m` : `${amount} reps`

export const WodOutput: React.FC<{ workout: HyroxWodWorkout }> = ({ workout }) => {
  if (workout.format === 'amrap') {
    return (
      <div className="space-y-2">
        <p className="font-semibold">AMRAP {workout.durationMinutes} minutes</p>
        <ul className="list-disc pl-5">
          {workout.prescriptions.map((p, i) => (
            <li key={i}>
              {p.name}: {formatAmount(p.amount, p.unit)}
            </li>
          ))}
        </ul>
      </div>
    )
  }
  if (workout.format === 'emom') {
    return (
      <div className="space-y-2">
        <p className="font-semibold">
          EMOM — {workout.totalMinutes} min, every {workout.intervalSeconds}s
        </p>
        <ol className="list-decimal pl-5">
          {workout.rotation.map((p, i) => (
            <li key={i}>
              {p.name}: {formatAmount(p.amount, p.unit)}
            </li>
          ))}
        </ol>
        <p className="text-xs text-fg-muted">Rotate through this list each interval.</p>
      </div>
    )
  }
  if (workout.format === '21-15-9') {
    return (
      <div className="space-y-2">
        <p className="font-semibold">21-15-9, for time</p>
        {workout.rounds.map((round, i) => (
          <div key={i}>
            <p className="text-sm font-medium">
              Round {i + 1} · {round.reps}
            </p>
            <ul className="list-disc pl-5">
              {round.prescriptions.map((p, j) => (
                <li key={j}>
                  {p.name}: {formatAmount(p.amount, p.unit)}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    )
  }
  return (
    <div className="space-y-2">
      <p className="font-semibold">
        Intervals — {workout.totalRounds} × ({workout.workSeconds}s work / {workout.restSeconds}s
        rest)
      </p>
      <ol className="list-decimal pl-5">
        {workout.rotation.map((p, i) => (
          <li key={i}>
            {p.name}: {formatAmount(p.amount, p.unit)}
          </li>
        ))}
      </ol>
      <p className="text-xs text-fg-muted">Rotate through stations each work interval.</p>
    </div>
  )
}
