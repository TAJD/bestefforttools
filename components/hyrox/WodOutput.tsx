import React from 'react'
import type { HyroxWodWorkout } from '@/types/hyrox'
import type { RunnerStep } from '@/components/ActiveWorkoutRunner'

const formatAmount = (amount: number, unit: 'distance' | 'rep') =>
  unit === 'distance' ? `${amount}m` : `${amount} reps`

const emomIntervals = (totalMinutes: number, intervalSeconds: number) =>
  Math.max(1, Math.floor((totalMinutes * 60) / intervalSeconds))

const emomMinutes = (totalMinutes: number, intervalSeconds: number) =>
  Number(((emomIntervals(totalMinutes, intervalSeconds) * intervalSeconds) / 60).toFixed(1))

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
          EMOM — {emomMinutes(workout.totalMinutes, workout.intervalSeconds)} min, every{' '}
          {workout.intervalSeconds}s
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

const prescriptionText = (p: { name: string; amount: number; unit: 'distance' | 'rep' }) =>
  `${formatAmount(p.amount, p.unit)} ${p.name}`

export function wodRunnerSteps(workout: HyroxWodWorkout): RunnerStep[] {
  if (workout.format === 'amrap') {
    return [
      {
        label: `AMRAP ${workout.durationMinutes} min`,
        detail: workout.prescriptions.map(prescriptionText).join(' · '),
        durationSeconds: workout.durationMinutes * 60,
      },
    ]
  }
  if (workout.format === 'emom') {
    const count = emomIntervals(workout.totalMinutes, workout.intervalSeconds)
    return Array.from({ length: count }, (_, i) => ({
      label: `Interval ${i + 1} of ${count}`,
      detail: prescriptionText(workout.rotation[i % workout.rotation.length]),
      durationSeconds: workout.intervalSeconds,
    }))
  }
  if (workout.format === 'intervals') {
    return Array.from({ length: workout.totalRounds }, (_, r) => {
      const work: RunnerStep = {
        label: `Round ${r + 1} of ${workout.totalRounds} · Work`,
        detail: prescriptionText(workout.rotation[r % workout.rotation.length]),
        durationSeconds: workout.workSeconds,
      }
      const isLast = r === workout.totalRounds - 1
      return isLast || workout.restSeconds === 0
        ? [work]
        : [work, { label: 'Rest', detail: 'Recover', durationSeconds: workout.restSeconds }]
    }).flat()
  }
  return workout.rounds.flatMap((round, i) =>
    round.prescriptions.map((p) => ({
      label: `Round ${i + 1} of ${workout.rounds.length} · ${round.reps}`,
      detail: prescriptionText(p),
    }))
  )
}
