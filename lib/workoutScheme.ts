import type { GeneratedWorkout, WorkoutMovement, WorkoutType } from '@/types/workouts'

const unitOf = (m: WorkoutMovement) => (m.exercise.modality === 'calories' ? 'cal' : 'reps')

export function workoutHeading(
  workout: GeneratedWorkout,
  type: WorkoutType,
  targetTime: number
): string {
  if (type === 'totalreps') return `Complete ${targetTime} total reps/calories:`
  if (type === '21-15-9') return '21-15-9 For Time:'
  if (type === 'emom' && workout.emom) {
    const intervalMinutes = workout.emom.intervalSeconds / 60
    const plural = workout.emom.intervalSeconds > 60 ? 's' : ''
    const rounds = `${workout.rounds} round${workout.rounds === 1 ? '' : 's'}`
    return `${workout.emom.totalMinutes}-min EMOM (${rounds}), every ${intervalMinutes} min${plural}:`
  }
  if (type === 'chipper') return 'Chipper For Time:'
  if (type === 'ladder') return 'Ladder For Time:'
  if (type === 'deathby') return `Death By ${workout.movements[0]?.exercise.name ?? ''}:`
  if (workout.scheme?.kind === 'everyx') {
    return `Every ${workout.scheme.intervalSeconds / 60} Minutes × ${workout.rounds}:`
  }
  return `${workout.rounds} Rounds For Time:`
}

export function schemeSummary(workout: GeneratedWorkout, type: WorkoutType): string | null {
  if (type === 'chipper')
    return 'Work down the list once, in order. Break the sets up however you like.'
  const { scheme } = workout
  if (!scheme) return null
  if (scheme.kind === 'ladder') {
    return `Reps of each movement per round: ${scheme.rungs.join('-')}.`
  }
  if (scheme.kind === 'deathby') {
    const reps = `${scheme.increment} rep${scheme.increment === 1 ? '' : 's'}`
    return `Minute 1: ${reps}. Add ${scheme.increment} every minute. Stop when you cannot finish inside the minute. The reps stop fitting around minute ${workout.rounds}; most people stop sooner.`
  }
  const minutes = scheme.intervalSeconds / 60
  return `Start a round every ${minutes} minutes, ${workout.rounds} rounds. Rest for whatever is left of each ${minutes} minutes.`
}

export function movementAmount(workout: GeneratedWorkout, type: WorkoutType, m: WorkoutMovement) {
  if (type === '21-15-9') return null
  const { scheme } = workout
  if (scheme?.kind === 'ladder') return null
  if (scheme?.kind === 'deathby') return `+${scheme.increment} / min`
  return `${m.units} ${unitOf(m)}`
}
