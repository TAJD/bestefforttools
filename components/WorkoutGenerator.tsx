'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import * as Icons from 'lucide-react'
import {
  ChevronDown,
  ChevronUp,
  Heart,
  History,
  Image as ImageIcon,
  Play,
  Settings2,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'

import { WORKOUT_CONFIG } from '@/lib/workoutConstants'
import { EQUIPMENT_PRESETS, detectPreset, type EquipmentPresetId } from '@/lib/equipmentPresets'
import { useLocalStorage } from '@/lib/useLocalStorage'
import {
  loadHistory,
  removeEntry,
  saveHistoryEntry,
  toggleFavourite,
  type HistoryEntry,
} from '@/lib/workoutHistory'

import type {
  EmomMode,
  Equipment,
  GeneratedWorkout,
  WorkoutFocus,
  WorkoutType,
} from '@/types/workouts'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import ActiveWorkoutRunner from '@/components/ActiveWorkoutRunner'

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
  return <Icon className="text-primary-500 dark:text-primary-400 h-5 w-5" aria-hidden="true" />
}

interface StoredPrefs {
  focus: WorkoutFocus
  type: WorkoutType
  targetTime: number
  equipment: Equipment[]
  emomMode: EmomMode
  emomInterval: number
  emomTotal: number
}

const DEFAULT_PREFS: StoredPrefs = {
  focus: WORKOUT_CONFIG.focusOptions[0].value as WorkoutFocus,
  type: WORKOUT_CONFIG.typeOptions[0].value as WorkoutType,
  targetTime: WORKOUT_CONFIG.timeOptions[1].value,
  equipment: [...EQUIPMENT_PRESETS[1].equipment],
  emomMode: 'single',
  emomInterval: 1,
  emomTotal: 10,
}

const WorkoutGenerator: React.FC = () => {
  const [prefs, setPrefs] = useLocalStorage<StoredPrefs>('ironvolume.prefs.v1', DEFAULT_PREFS)
  const {
    focus,
    type,
    targetTime,
    equipment: selectedEquipment,
    emomMode,
    emomInterval,
    emomTotal,
  } = prefs

  const setFocus = (v: WorkoutFocus) => setPrefs((p) => ({ ...p, focus: v }))
  const setType = (v: WorkoutType) => setPrefs((p) => ({ ...p, type: v }))
  const setTargetTime = (v: number) => setPrefs((p) => ({ ...p, targetTime: v }))
  const setEquipment = (updater: (prev: Equipment[]) => Equipment[]) =>
    setPrefs((p) => ({ ...p, equipment: updater(p.equipment) }))
  const setEmomMode = (v: EmomMode) => setPrefs((p) => ({ ...p, emomMode: v }))
  const setEmomInterval = (v: number) => setPrefs((p) => ({ ...p, emomInterval: v }))
  const setEmomTotal = (v: number) => setPrefs((p) => ({ ...p, emomTotal: v }))

  const [workout, setWorkout] = useState<GeneratedWorkout | null>(null)
  const [showCustomize, setShowCustomize] = useState(false)
  const [showEquipment, setShowEquipment] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [shareStatus, setShareStatus] = useState<string | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [runnerOpen, setRunnerOpen] = useState(false)
  const resultRef = useRef<HTMLDivElement | null>(null)
  const reducedMotion = useReducedMotion()
  const activePreset = detectPreset(selectedEquipment)

  // Load shared workout from URL on mount — bridges external state (URL) into React state.
  useEffect(() => {
    if (typeof window === 'undefined') return
    /* eslint-disable react-hooks/set-state-in-effect */
    setHistory(loadHistory())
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
      setPrefs((p) => ({
        ...p,
        type: parsed.type,
        focus: parsed.focus,
        targetTime: parsed.targetTime,
      }))
      setWorkout(parsed.workout)
    } catch {
      // Ignore malformed URLs silently — just show the empty form.
    }
    /* eslint-enable react-hooks/set-state-in-effect */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const applyPreset = (id: EquipmentPresetId) => {
    const preset = EQUIPMENT_PRESETS.find((p) => p.id === id)
    if (!preset) return
    setEquipment(() => [...preset.equipment])
    setWorkout(null)
  }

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

  const shareAsImage = useCallback(async () => {
    if (!resultRef.current) return
    try {
      const { toPng } = await import('html-to-image')
      const dataUrl = await toPng(resultRef.current, {
        pixelRatio: 2,
        backgroundColor: '#f3f4f6',
        cacheBust: true,
      })
      const link = document.createElement('a')
      link.href = dataUrl
      link.download = `ironvolume-workout-${Date.now()}.png`
      link.click()
      setShareStatus('Image saved!')
      setTimeout(() => setShareStatus(null), 3000)
    } catch (err) {
      console.error('Image export failed:', err)
      setShareStatus('Could not save image')
      setTimeout(() => setShareStatus(null), 3000)
    }
  }, [])

  const generateNewWorkout = useCallback(
    async (e?: React.FormEvent | React.MouseEvent) => {
      e?.preventDefault()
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
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(config),
        })

        if (!response.ok) {
          throw new Error('Failed to generate workout')
        }

        const data: GeneratedWorkout = await response.json()
        setWorkout(data)
        saveHistoryEntry({ type, focus, targetTime, workout: data })
        setHistory(loadHistory())
      } catch (err) {
        setError('Failed to generate workout. Please try again.')
        console.error('Error generating workout:', err)
      } finally {
        setIsLoading(false)
      }
    },
    [focus, type, targetTime, selectedEquipment, emomMode, emomInterval, emomTotal]
  )

  const loadFromHistory = (entry: HistoryEntry) => {
    setPrefs((p) => ({ ...p, type: entry.type, focus: entry.focus, targetTime: entry.targetTime }))
    setWorkout(entry.workout)
    setShowHistory(false)
  }

  const handleToggleFavourite = (id: string) => setHistory(toggleFavourite(id))
  const handleRemove = (id: string) => setHistory(removeEntry(id))

  return (
    <div className="rounded-xl bg-white p-4 shadow-lg dark:bg-gray-800 sm:p-6">
      {/* Hero CTA */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-paynes dark:text-gray-100 sm:text-xl">
            Ready to move?
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {WORKOUT_CONFIG.focusOptions.find((o) => o.value === focus)?.label} ·{' '}
            {WORKOUT_CONFIG.typeOptions.find((o) => o.value === type)?.label}
            {type !== '21-15-9' && type !== 'emom' && ` · ${targetTime} min`}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            aria-label="View workout history"
            aria-expanded={showHistory}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-paynes hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-paynes focus:ring-offset-2 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
          >
            <History className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">History</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCustomize((v) => !v)}
            aria-label="Customize workout"
            aria-expanded={showCustomize}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-paynes hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-paynes focus:ring-offset-2 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
          >
            <Settings2 className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Customize</span>
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={generateNewWorkout}
        disabled={isLoading}
        className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-paynes px-4 py-3 text-base font-semibold text-powder transition hover:bg-paynes/90 focus:outline-none focus:ring-2 focus:ring-paynes focus:ring-offset-2 disabled:opacity-60"
      >
        <Sparkles className="h-5 w-5" aria-hidden="true" />
        {isLoading ? 'Generating…' : workout ? 'Generate Another' : 'Generate Workout'}
      </button>

      {/* History panel */}
      {showHistory && (
        <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-600 dark:bg-gray-700/50">
          <div className="mb-2 flex items-center justify-between">
            <div className="text-sm font-semibold text-paynes dark:text-gray-200">
              Recent workouts
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400">{history.length} saved</span>
          </div>
          {history.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No saved workouts yet — generate one and it&apos;ll appear here.
            </p>
          ) : (
            <ul className="space-y-1">
              {history.slice(0, 8).map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center gap-2 rounded-md bg-white px-2 py-2 text-sm dark:bg-gray-800"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleFavourite(entry.id)}
                    aria-label={entry.favourite ? 'Unfavourite' : 'Favourite'}
                    aria-pressed={entry.favourite}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-paynes dark:hover:bg-gray-700"
                  >
                    <Heart
                      className={`h-4 w-4 ${entry.favourite ? 'fill-red-500 text-red-500' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => loadFromHistory(entry)}
                    className="flex-1 truncate text-left text-paynes hover:underline dark:text-gray-200"
                  >
                    {WORKOUT_CONFIG.focusOptions.find((o) => o.value === entry.focus)?.label} ·{' '}
                    {WORKOUT_CONFIG.typeOptions.find((o) => o.value === entry.type)?.label}
                    <span className="ml-1 text-xs text-gray-500 dark:text-gray-400">
                      {new Date(entry.createdAt).toLocaleDateString()}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(entry.id)}
                    aria-label="Delete saved workout"
                    className="flex h-8 w-8 items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-paynes dark:hover:bg-gray-700"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Customize drawer */}
      {showCustomize && (
        <div className="mt-4 space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-600 dark:bg-gray-700/50">
          <div className="grid gap-3 sm:grid-cols-3">
            <Select
              value={focus}
              onValueChange={(val) => {
                setFocus(val as WorkoutFocus)
                setWorkout(null)
              }}
            >
              <SelectTrigger
                aria-label="Workout focus"
                className="min-h-[44px] w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700"
              >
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
                if (newType === 'totalreps') {
                  setTargetTime(WORKOUT_CONFIG.totalRepsOptions[0].value)
                } else {
                  setTargetTime(WORKOUT_CONFIG.timeOptions[1].value)
                }
                setWorkout(null)
              }}
            >
              <SelectTrigger
                aria-label="Workout type"
                className="min-h-[44px] w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700"
              >
                <SelectValue placeholder="Select Workout Type" />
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
                aria-label="Target time or reps"
                className={`min-h-[44px] w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700 ${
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
                {(type === 'totalreps'
                  ? WORKOUT_CONFIG.totalRepsOptions
                  : WORKOUT_CONFIG.timeOptions
                ).map((option) => (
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
            <div className="grid gap-3 sm:grid-cols-3">
              <Select
                value={emomMode}
                onValueChange={(val) => {
                  setEmomMode(val as EmomMode)
                  setWorkout(null)
                }}
              >
                <SelectTrigger
                  aria-label="EMOM mode"
                  className="min-h-[44px] w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700"
                >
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
                <SelectTrigger
                  aria-label="EMOM interval"
                  className="min-h-[44px] w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700"
                >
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
                <SelectTrigger
                  aria-label="EMOM total time"
                  className="min-h-[44px] w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700"
                >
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

          {/* Equipment presets */}
          <div>
            <div className="mb-2 text-sm font-medium text-paynes dark:text-gray-200">
              Where are you training?
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Equipment preset">
              {EQUIPMENT_PRESETS.map((preset) => {
                const active = activePreset === preset.id
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-full border px-4 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-paynes focus:ring-offset-2 ${
                      active
                        ? 'border-paynes bg-paynes text-powder'
                        : 'border-gray-300 bg-white text-paynes hover:border-paynes dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200'
                    }`}
                    title={preset.description}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>
            <button
              type="button"
              onClick={() => setShowEquipment((v) => !v)}
              aria-expanded={showEquipment}
              className="mt-2 inline-flex items-center gap-1 text-sm text-gray-600 hover:text-paynes dark:text-gray-300"
            >
              {showEquipment ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
              Fine-tune equipment ({selectedEquipment.length})
            </button>
            {showEquipment && (
              <div
                className="mt-2 flex flex-wrap gap-2"
                role="group"
                aria-label="Available equipment"
              >
                {WORKOUT_CONFIG.equipmentOptions.map((equipment) => {
                  const active = selectedEquipment.includes(equipment.value)
                  return (
                    <button
                      key={equipment.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setEquipment((prev) =>
                          prev.includes(equipment.value)
                            ? prev.filter((item) => item !== equipment.value)
                            : [...prev, equipment.value]
                        )
                        setWorkout(null)
                      }}
                      className={`min-h-[36px] rounded-full border px-3 py-1 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-paynes focus:ring-offset-2 ${
                        active
                          ? 'border-verdigris bg-verdigris/20 text-paynes dark:text-celeste'
                          : 'border-gray-300 bg-white text-gray-600 hover:border-paynes dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {equipment.label}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg bg-red-50 p-4 text-red-600 dark:bg-red-900/50 dark:text-red-400"
        >
          {error}
        </div>
      )}

      {isLoading && (
        <div className="mt-4 space-y-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-700">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-5 w-1/2" />
          <span className="sr-only">Generating workout…</span>
        </div>
      )}

      {!isLoading && workout && (
        <motion.div
          ref={resultRef}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mt-4 space-y-4 rounded-xl bg-gray-50 p-4 dark:bg-gray-700"
        >
          <div className="text-lg font-bold dark:text-white">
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
                <motion.div
                  initial="hidden"
                  animate="show"
                  variants={{
                    hidden: {},
                    show: { transition: { staggerChildren: reducedMotion ? 0 : 0.04 } },
                  }}
                  className="space-y-2"
                >
                  {workout.emom.schedule.map((round, i) => (
                    <motion.div
                      key={i}
                      variants={{
                        hidden: { opacity: 0, y: reducedMotion ? 0 : 6 },
                        show: { opacity: 1, y: 0 },
                      }}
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
                    </motion.div>
                  ))}
                </motion.div>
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
            <motion.ul
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: reducedMotion ? 0 : 0.06 } },
              }}
              className="space-y-2"
            >
              {workout.movements.map((movement, index) => {
                const isCalories = movement.exercise.modality === 'calories'
                const unit = isCalories ? 'calories' : 'reps'
                return (
                  <motion.li
                    key={index}
                    variants={{
                      hidden: { opacity: 0, y: reducedMotion ? 0 : 8 },
                      show: { opacity: 1, y: 0 },
                    }}
                    className="flex items-center gap-3 dark:text-gray-200"
                  >
                    <IconComponent iconName={movement.exercise.icon} />
                    <span>
                      {movement.units} {unit} {movement.exercise.name}
                    </span>
                  </motion.li>
                )
              })}
            </motion.ul>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Estimated time: {Math.round(workout.estimatedTime / 60)} minutes
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setRunnerOpen(true)}
                aria-label="Start active workout"
                className="inline-flex min-h-[44px] items-center gap-1 rounded-md bg-verdigris px-3 py-2 text-sm font-semibold text-paynes hover:bg-celeste focus:outline-none focus:ring-2 focus:ring-paynes focus:ring-offset-2"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Start
              </button>
              <button
                type="button"
                onClick={shareWorkout}
                aria-label="Copy share link"
                className="inline-flex min-h-[44px] items-center gap-1 rounded-md border border-paynes px-3 py-2 text-sm text-paynes hover:bg-paynes hover:text-powder focus:outline-none focus:ring-2 focus:ring-paynes focus:ring-offset-2"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                Share
              </button>
              <button
                type="button"
                onClick={shareAsImage}
                aria-label="Save workout as image"
                className="inline-flex min-h-[44px] items-center gap-1 rounded-md border border-paynes px-3 py-2 text-sm text-paynes hover:bg-paynes hover:text-powder focus:outline-none focus:ring-2 focus:ring-paynes focus:ring-offset-2"
              >
                <ImageIcon className="h-4 w-4" aria-hidden="true" />
                Image
              </button>
            </div>
          </div>
          {shareStatus && (
            <div className="break-all text-sm text-verdigris dark:text-celeste" role="status">
              {shareStatus}
            </div>
          )}
        </motion.div>
      )}

      {workout && (
        <ActiveWorkoutRunner
          isOpen={runnerOpen}
          onClose={() => setRunnerOpen(false)}
          workout={workout}
          type={type}
          targetTime={targetTime}
        />
      )}
    </div>
  )
}

export default WorkoutGenerator
