'use client'

import React, { useState, useCallback, useEffect } from 'react'
import * as Icons from 'lucide-react'

import { WORKOUT_CONFIG } from '@/lib/workoutConstants'

import { EmomMode, Equipment, WorkoutFocus, WorkoutType, GeneratedWorkout } from '@/types/workouts'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { Checkbox } from '@/components/ui/checkbox'
import { ChevronDown, ChevronUp } from 'lucide-react'

const iconMap: Record<string, Icons.LucideIcon> = {
  'arrow-down-up': Icons.ArrowDownUp,
  'arrow-left-right': Icons.ArrowLeftRight,
  dumbbell: Icons.Dumbbell,
  waves: Icons.Waves,
  bike: Icons.Bike,
  'mountain-snow': Icons.MountainSnow,
}

const IconComponent = ({ iconName }: { iconName: string }) => {
  const Icon = iconMap[iconName] || Icons.HelpCircle
  return <Icon className="text-primary-500 dark:text-primary-400 h-5 w-5" />
}

const WorkoutGenerator: React.FC = () => {
  const [focus, setFocus] = useState<WorkoutFocus>(
    WORKOUT_CONFIG.focusOptions[0].value as WorkoutFocus
  )
  const [type, setType] = useState<WorkoutType>(WORKOUT_CONFIG.typeOptions[0].value as WorkoutType)
  const [targetTime, setTargetTime] = useState<number>(WORKOUT_CONFIG.timeOptions[1].value)
  const [workout, setWorkout] = useState<GeneratedWorkout | null>(null)
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment[]>(
    WORKOUT_CONFIG.equipmentOptions.map((option) => option.value)
  )
  const [showEquipment, setShowEquipment] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [emomMode, setEmomMode] = useState<EmomMode>('single')
  const [emomInterval, setEmomInterval] = useState<number>(1)
  const [emomTotal, setEmomTotal] = useState<number>(10)
  const [shareStatus, setShareStatus] = useState<string | null>(null)

  // Load shared workout from URL on mount — bridges external state (URL) into React state.
  useEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    const encoded = params.get('w')
    if (!encoded) return
    try {
      const json = decodeURIComponent(escape(atob(encoded)))
      const parsed = JSON.parse(json) as {
        type: WorkoutType
        focus: WorkoutFocus
        targetTime: number
        workout: GeneratedWorkout
      }
      /* eslint-disable react-hooks/set-state-in-effect */
      setType(parsed.type)
      setFocus(parsed.focus)
      setTargetTime(parsed.targetTime)
      setWorkout(parsed.workout)
      /* eslint-enable react-hooks/set-state-in-effect */
    } catch {
      // Ignore malformed URLs silently — just show the empty form.
    }
  }, [])

  const shareWorkout = useCallback(async () => {
    if (!workout) return
    const payload = { type, focus, targetTime, workout }
    const json = JSON.stringify(payload)
    const encoded = btoa(unescape(encodeURIComponent(json)))
    const url = `${window.location.origin}${window.location.pathname}?w=${encoded}`
    try {
      await navigator.clipboard.writeText(url)
      setShareStatus('Link copied to clipboard!')
    } catch {
      setShareStatus(url)
    }
    setTimeout(() => setShareStatus(null), 3000)
  }, [workout, type, focus, targetTime])

  const generateNewWorkout = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      setIsLoading(true)
      setError(null)

      const config = {
        focus,
        type,
        targetTime: type === 'totalreps' ? targetTime : targetTime * 60,
        availableEquipment: selectedEquipment,
        ...(type === 'emom' && {
          emomMode,
          emomIntervalMinutes: emomInterval,
          emomTotalMinutes: emomTotal,
        }),
      }

      try {
        const response = await fetch('/api/workouts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(config),
        })

        if (!response.ok) {
          throw new Error('Failed to generate workout')
        }

        const data = await response.json()
        console.log('Generated workout:', data)
        setWorkout(data)
      } catch (err) {
        setError('Failed to generate workout. Please try again.')
        console.error('Error generating workout:', err)
      } finally {
        setIsLoading(false)
      }
    },
    [focus, type, targetTime, selectedEquipment, emomMode, emomInterval, emomTotal]
  )

  return (
    <div className="border-2 border-ink bg-surface p-6 shadow-brutal dark:border-bone">
      <div className="mb-6 flex items-center justify-between border-b-2 border-ink pb-4 dark:border-bone">
        <div>
          <div className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-fg-muted">
            / Workout · v1
          </div>
          <h3 className="font-display text-2xl tracking-wide text-fg sm:text-3xl">
            Program the work
          </h3>
        </div>
        <div className="hidden font-mono text-[10px] uppercase tracking-widest text-fg-muted sm:block">
          No. 001
        </div>
      </div>
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <Select
          value={focus}
          onValueChange={(val) => {
            setFocus(val as WorkoutFocus)
            setWorkout(null)
          }}
        >
          <SelectTrigger className="w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
            <SelectValue placeholder="Select Focus" />
          </SelectTrigger>
          <SelectContent className="rounded-lg border border-verdigris bg-powder">
            {WORKOUT_CONFIG.focusOptions.map((option) => (
              <SelectItem key={option.value} value={option.value} className="text-paynes">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={type}
          onValueChange={(val) => {
            const newType = val as WorkoutType
            setType(newType)
            // Update targetTime based on new workout type
            if (newType === 'totalreps') {
              setTargetTime(WORKOUT_CONFIG.totalRepsOptions[0].value)
            } else if (newType === '21-15-9') {
              setTargetTime(WORKOUT_CONFIG.timeOptions[1].value) // Time doesn't matter for 21-15-9, but set a reasonable default
            } else {
              setTargetTime(WORKOUT_CONFIG.timeOptions[1].value)
            }
            setWorkout(null)
          }}
        >
          <SelectTrigger className="w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
            <SelectValue placeholder="Select Workout Type" className="" />
          </SelectTrigger>
          <SelectContent className="rounded-lg border border-verdigris bg-powder">
            {WORKOUT_CONFIG.typeOptions.map((option) => (
              <SelectItem key={option.value} value={option.value} className="text-paynes">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={targetTime.toString()}
          onValueChange={(val) => {
            setTargetTime(Number(val))
            setWorkout(null)
          }}
          disabled={type === '21-15-9' || type === 'emom'}
        >
          <SelectTrigger
            className={`w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700 ${
              type === '21-15-9' || type === 'emom' ? 'cursor-not-allowed opacity-50' : ''
            }`}
          >
            <SelectValue
              placeholder={
                type === '21-15-9'
                  ? 'Fixed rep scheme (21-15-9)'
                  : type === 'emom'
                    ? 'Configure EMOM below'
                    : 'Select Time/Reps'
              }
            />
          </SelectTrigger>
          <SelectContent className="rounded-lg border border-verdigris bg-powder">
            {type === 'totalreps'
              ? WORKOUT_CONFIG.totalRepsOptions.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value.toString()}
                    className="text-paynes"
                  >
                    {option.label}
                  </SelectItem>
                ))
              : WORKOUT_CONFIG.timeOptions.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value.toString()}
                    className="text-paynes"
                  >
                    {option.label}
                  </SelectItem>
                ))}
          </SelectContent>
        </Select>
      </div>

      {type === 'emom' && (
        <div className="mb-4 grid gap-4 sm:grid-cols-3">
          <Select
            value={emomMode}
            onValueChange={(val) => {
              setEmomMode(val as EmomMode)
              setWorkout(null)
            }}
          >
            <SelectTrigger className="w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
              <SelectValue placeholder="EMOM Mode" />
            </SelectTrigger>
            <SelectContent className="rounded-lg border border-verdigris bg-powder">
              {WORKOUT_CONFIG.emomModeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value} className="text-paynes">
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={emomInterval.toString()}
            onValueChange={(val) => {
              setEmomInterval(Number(val))
              setWorkout(null)
            }}
          >
            <SelectTrigger className="w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
              <SelectValue placeholder="Interval" />
            </SelectTrigger>
            <SelectContent className="rounded-lg border border-verdigris bg-powder">
              {WORKOUT_CONFIG.emomIntervalOptions.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value.toString()}
                  className="text-paynes"
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={emomTotal.toString()}
            onValueChange={(val) => {
              setEmomTotal(Number(val))
              setWorkout(null)
            }}
          >
            <SelectTrigger className="w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
              <SelectValue placeholder="Total Time" />
            </SelectTrigger>
            <SelectContent className="rounded-lg border border-verdigris bg-powder">
              {WORKOUT_CONFIG.emomTotalOptions.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value.toString()}
                  className="text-paynes"
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="mb-4">
        <button
          onClick={() => setShowEquipment(!showEquipment)}
          className="flex items-center gap-2 text-sm font-medium hover:text-gray-700"
        >
          {showEquipment ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          Available Equipment ({selectedEquipment.length})
        </button>

        {showEquipment && (
          <div className="mt-2 rounded-lg border border-gray-100 bg-gray-50 p-4 dark:border-gray-600 dark:bg-gray-700/50">
            <div className="flex flex-wrap gap-4">
              {WORKOUT_CONFIG.equipmentOptions.map((equipment) => (
                <div key={equipment.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={equipment.value}
                    checked={selectedEquipment.includes(equipment.value)}
                    onCheckedChange={(checked) => {
                      setSelectedEquipment((prev) =>
                        checked
                          ? [...prev, equipment.value]
                          : prev.filter((item) => item !== equipment.value)
                      )
                      setWorkout(null)
                    }}
                  />
                  <label htmlFor={equipment.value} className="text-sm">
                    {equipment.label}
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <button
        onClick={generateNewWorkout}
        className="mb-4 flex w-full items-center justify-center gap-2 border-2 border-ink bg-ink px-4 py-4 font-display text-xl tracking-widest text-bone shadow-brutal transition hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-brutal-lg focus:outline-none focus:ring-2 focus:ring-lime focus:ring-offset-2 active:translate-x-0 active:translate-y-0 active:shadow-brutal dark:border-bone dark:bg-lime dark:text-ink"
      >
        GENERATE
        <span aria-hidden="true" className="font-mono text-lime dark:text-ink">
          ↗
        </span>
      </button>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-4 text-red-600 dark:bg-red-900/50 dark:text-red-400">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3 border-2 border-ink bg-surface-2 p-6 dark:border-bone dark:bg-ink-2">
          <div className="font-mono text-[10px] uppercase tracking-widest text-lime">
            ▌ Generating…
          </div>
          <div className="h-6 w-1/2 animate-pulse bg-fg/20" />
          <div className="h-4 w-2/3 animate-pulse bg-fg/10" />
          <div className="h-4 w-1/2 animate-pulse bg-fg/10" />
        </div>
      ) : (
        workout && (
          <div className="space-y-4 border-2 border-ink bg-surface-2 p-6 dark:border-bone dark:bg-ink-2">
            <div className="font-mono text-[10px] uppercase tracking-widest text-lime">
              ▌ Today&apos;s work
            </div>
            <div className="font-display text-3xl tracking-wide text-fg sm:text-4xl">
              {type === 'totalreps'
                ? `Complete ${targetTime} total reps/calories:`
                : type === '21-15-9'
                  ? '21-15-9 For Time:'
                  : type === 'emom' && workout.emom
                    ? `${workout.emom.totalMinutes}-min EMOM, every ${
                        workout.emom.intervalSeconds / 60
                      } min${workout.emom.intervalSeconds > 60 ? 's' : ''}:`
                    : `${workout.rounds} Rounds For Time:`}
            </div>
            {type === 'emom' && workout.emom ? (
              <div className="space-y-2">
                {workout.emom.mode === 'alternating' ? (
                  <div className="space-y-2">
                    {workout.emom.schedule.map((round, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 dark:text-gray-200"
                        aria-label={`Minute ${i * (workout.emom!.intervalSeconds / 60)}`}
                      >
                        <span className="w-20 font-mono text-sm text-gray-500">
                          Min {i * (workout.emom!.intervalSeconds / 60) + 1}
                        </span>
                        {round.map((m, j) => (
                          <span key={j} className="flex items-center gap-2">
                            <IconComponent iconName={m.exercise.icon} />
                            <span>
                              {m.units} {m.exercise.name}
                            </span>
                          </span>
                        ))}
                      </div>
                    ))}
                  </div>
                ) : (
                  <ul className="space-y-2">
                    <li className="text-sm text-gray-600 dark:text-gray-400">
                      At the top of every{' '}
                      {workout.emom.intervalSeconds === 60
                        ? 'minute'
                        : `${workout.emom.intervalSeconds / 60} minutes`}
                      , complete:
                    </li>
                    {workout.movements.map((movement, index) => (
                      <li key={index} className="flex items-center gap-3 dark:text-gray-200">
                        <IconComponent iconName={movement.exercise.icon} />
                        <span>
                          {movement.units} {movement.exercise.name}
                        </span>
                      </li>
                    ))}
                    <li className="pt-2 text-sm text-gray-600 dark:text-gray-400">
                      Rest with whatever time remains before the next interval.
                    </li>
                  </ul>
                )}
              </div>
            ) : type === '21-15-9' ? (
              <div className="space-y-4">
                {[21, 15, 9].map((repCount, roundIndex) => (
                  <div key={roundIndex} className="space-y-2">
                    <div className="text-md font-semibold dark:text-gray-300">
                      Round {roundIndex + 1}: {repCount} reps each
                    </div>
                    <ul className="ml-4 space-y-1">
                      {workout.movements.map((movement, index) => (
                        <li key={index} className="flex items-center gap-3 dark:text-gray-200">
                          <IconComponent iconName={movement.exercise.icon} />
                          <span>{movement.exercise.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <ul className="space-y-2">
                {workout.movements.map((movement, index) => {
                  const isCalories = movement.exercise.modality === 'calories'
                  const unit = isCalories ? 'calories' : 'reps'
                  return (
                    <li key={index} className="flex items-center gap-3 dark:text-gray-200">
                      <IconComponent iconName={movement.exercise.icon} />
                      <span>
                        {movement.units} {unit} {movement.exercise.name}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Estimated time: {Math.round(workout.estimatedTime / 60)} minutes
              </div>
              <button
                onClick={shareWorkout}
                className="inline-flex items-center gap-1 border-2 border-ink px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-widest text-ink hover:bg-ink hover:text-bone focus:outline-none focus:ring-2 focus:ring-lime focus:ring-offset-2 dark:border-bone dark:text-bone dark:hover:bg-lime dark:hover:text-ink"
              >
                Share ↗
              </button>
            </div>
            {shareStatus && (
              <div className="break-all text-sm text-verdigris dark:text-celeste">
                {shareStatus}
              </div>
            )}
          </div>
        )
      )}
    </div>
  )
}

export default WorkoutGenerator
