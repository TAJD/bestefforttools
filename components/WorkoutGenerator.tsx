'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import * as Icons from 'lucide-react'
import {
  Ban,
  ChevronDown,
  ChevronUp,
  Heart,
  History,
  Clipboard,
  Image as ImageIcon,
  Lock,
  LockOpen,
  Play,
  RefreshCw,
  Settings2,
  Share2,
  Sparkles,
  TrendingUp,
  Trash2,
} from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'

import { WORKOUT_CONFIG } from '@/lib/workoutConstants'
import { EQUIPMENT_PRESETS, detectPreset, type EquipmentPresetId } from '@/lib/equipmentPresets'
import { useLocalStorage } from '@/lib/useLocalStorage'
import {
  getExerciseFrequency,
  loadHistory,
  removeEntry,
  saveHistoryEntry,
  setEntryRpe,
  toggleFavourite,
  type HistoryEntry,
} from '@/lib/workoutHistory'
import { findSubstitute, replaceMovement } from '@/lib/workoutGenerator'
import { decodeSetup, encodeSetup, hasSetupParams } from '@/lib/setupLink'
import { formatBookendItem, getCooldown, getWarmup } from '@/lib/warmupCooldown'
import {
  loadPrefs,
  setInjuryFlags as savePrefsInjuryFlags,
  setIntensityTier as savePrefsIntensityTier,
  toggleBanned as toggleBannedPref,
  toggleFavorite as toggleFavoritePref,
  type UserPrefs,
} from '@/lib/userPrefs'

import type {
  EmomMode,
  Equipment,
  Exercise,
  GeneratedWorkout,
  InjuryFlag,
  IntensityTier,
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
import { WorkoutShareCard } from '@/components/WorkoutShareCard'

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
  return <Icon className="text-ink-500 dark:text-ink-400 h-5 w-5" aria-hidden="true" />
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
  equipment: [
    ...(EQUIPMENT_PRESETS.find((p) => p.id === 'home') ?? EQUIPMENT_PRESETS[0]).equipment,
  ],
  emomMode: 'single',
  emomInterval: 1,
  emomTotal: 10,
}

interface BuildWorkoutConfigOpts {
  focus: WorkoutFocus
  type: WorkoutType
  targetTime: number
  selectedEquipment: Equipment[]
  emomMode: EmomMode
  emomInterval: number
  emomTotal: number
  pendingSeed: string | null
  lockedMovements:
    | GeneratedWorkout['movements']
    | (GeneratedWorkout['movements'][number] | undefined)[]
    | undefined
  userPrefs: UserPrefs | null
  overloadOn: boolean
}

// Pure builder for the /api/workouts request payload. Extracted from
// generateNewWorkout to keep that callback under cofferdam's
// Refactor.CognitiveComplexity threshold and to keep the
// "what shape does the API receive?" answer in one inspectable place.
function buildWorkoutConfig(opts: BuildWorkoutConfigOpts) {
  const {
    focus,
    type,
    targetTime,
    selectedEquipment,
    emomMode,
    emomInterval,
    emomTotal,
    pendingSeed,
    lockedMovements,
    userPrefs,
    overloadOn,
  } = opts
  return {
    focus,
    type,
    targetTime: type === 'totalreps' ? targetTime : targetTime * 60,
    availableEquipment: selectedEquipment,
    ...(type === 'emom' && {
      emomMode,
      emomIntervalMinutes: emomInterval,
      emomTotalMinutes: emomTotal,
    }),
    // Pass a seed only when one is queued from a ?seed= URL load.
    // Subsequent generates leave it unset so the server mints a fresh
    // seed and re-roll produces a different workout.
    ...(pendingSeed ? { seed: pendingSeed } : {}),
    ...(lockedMovements ? { lockedMovements } : {}),
    ...(userPrefs?.favorites.length ? { favoriteNames: userPrefs.favorites } : {}),
    ...(userPrefs?.banned.length ? { bannedNames: userPrefs.banned } : {}),
    ...(userPrefs?.injuryFlags.length ? { injuryFlags: userPrefs.injuryFlags } : {}),
    ...(userPrefs?.intensityTier ? { intensityTier: userPrefs.intensityTier } : {}),
    ...(overloadOn ? { overloadFactor: 0.025 } : {}),
  }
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
  const [userPrefsState, setUserPrefsState] = useState<UserPrefs | null>(null)
  const [overloadOn, setOverloadOn] = useLocalStorage<boolean>(
    'ironvolume.progressiveOverload.v1',
    false
  )
  const [bookendOn, setBookendOn] = useLocalStorage<boolean>('ironvolume.bookend.v1', false)
  // Seed of the currently-displayed workout (set from each generate response).
  const [seed, setSeed] = useState<string | null>(null)
  // Seed to replay on the *next* generate (set when ?seed= is in the URL,
  // cleared after one use so subsequent re-rolls produce fresh workouts).
  const [pendingSeed, setPendingSeed] = useState<string | null>(null)
  const [showCustomize, setShowCustomize] = useState(false)
  const [showEquipment, setShowEquipment] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [shareStatus, setShareStatus] = useState<string | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [runnerOpen, setRunnerOpen] = useState(false)
  const [currentEntryId, setCurrentEntryId] = useState<string | null>(null)
  const [rpeValues, setRpeValues] = useState<(number | undefined)[]>([])
  const [rpeStatus, setRpeStatus] = useState<string | null>(null)
  const resultRef = useRef<HTMLDivElement | null>(null)
  const shareCardRef = useRef<HTMLDivElement | null>(null)
  const [isCapturing, setIsCapturing] = useState(false)
  // Indices of movements the user has pinned for re-roll. Cleared on any
  // config change (type/focus/equipment) to avoid stale pins surviving
  // through a generation that no longer matches.
  const [lockedIndices, setLockedIndices] = useState<Set<number>>(new Set())
  const reducedMotion = useReducedMotion()
  const activePreset = detectPreset(selectedEquipment)

  // Load shared workout from URL on mount — bridges external state (URL) into React state.
  useEffect(() => {
    if (typeof window === 'undefined') return
    /* eslint-disable react-hooks/set-state-in-effect */
    setHistory(loadHistory())
    setUserPrefsState(loadPrefs())
    const params = new URLSearchParams(window.location.search)
    const seedParam = params.get('seed')
    if (seedParam && /^[a-z0-9]{6}$/.test(seedParam)) setPendingSeed(seedParam)

    // Setup-link params (?f, ?t, ?m, ?eq, ?em, ?ei, ?et) hydrate generator
    // inputs without an attached output. Skipped silently if the encoded
    // workout (?w) is also present — the full-output link wins.
    const encoded = params.get('w')
    if (!encoded && hasSetupParams(params)) {
      const setup = decodeSetup(params)
      if (Object.keys(setup).length > 0) {
        setPrefs((p) => ({
          ...p,
          ...(setup.focus ? { focus: setup.focus } : {}),
          ...(setup.type ? { type: setup.type } : {}),
          ...(setup.targetTime ? { targetTime: setup.targetTime } : {}),
          ...(setup.equipment ? { equipment: setup.equipment } : {}),
          ...(setup.emomMode ? { emomMode: setup.emomMode } : {}),
          ...(setup.emomInterval ? { emomInterval: setup.emomInterval } : {}),
          ...(setup.emomTotal ? { emomTotal: setup.emomTotal } : {}),
        }))
      }
      return
    }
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

  const copyAsPlaintext = useCallback(async () => {
    if (!workout) return
    const focusLabel = WORKOUT_CONFIG.focusOptions.find((o) => o.value === focus)?.label ?? focus
    const typeLabel = WORKOUT_CONFIG.typeOptions.find((o) => o.value === type)?.label ?? type
    const minutes = type === 'totalreps' ? targetTime : targetTime
    const header =
      type === 'emom'
        ? `${typeLabel} · ${focusLabel}`
        : `${typeLabel} · ${focusLabel} · ${minutes} min`
    const body = workout.movements
      .map((m) => {
        const unit =
          m.exercise.modality === 'time' ? 's' : m.exercise.modality === 'calories' ? ' cal' : ''
        return `• ${m.units}${unit} ${m.exercise.name}`
      })
      .join('\n')
    const footer = workout.rounds > 1 ? `\n${workout.rounds} rounds` : ''
    const estimate = `\nEst. ${Math.round(workout.estimatedTime / 60)} min`
    const text = `${header}\n\n${body}${footer}${estimate}\n\nGenerated at ironvolume.com`
    try {
      await navigator.clipboard.writeText(text)
      setShareStatus('Copied as text!')
    } catch {
      setShareStatus(text)
    }
    setTimeout(() => setShareStatus(null), 3000)
  }, [workout, type, focus, targetTime])

  const shareAsImage = useCallback(async () => {
    // Mount the branded share card off-screen, capture it, unmount. Avoids
    // polluting the rest of the page (and RTL queries) with duplicate
    // workout text while the user is just viewing the result.
    setIsCapturing(true)
    try {
      // Wait for React to commit the share-card mount AND for layout to
      // settle before html-to-image walks the tree.
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
      if (!shareCardRef.current) return
      const { toPng } = await import('html-to-image')
      const dataUrl = await toPng(shareCardRef.current, {
        pixelRatio: 2,
        backgroundColor: '#F5F2EC',
        cacheBust: true,
      })
      const link = document.createElement('a')
      link.href = dataUrl
      const stamp = seed ?? Date.now()
      link.download = `ironvolume-workout-${stamp}.png`
      link.click()
      setShareStatus('Image saved!')
      setTimeout(() => setShareStatus(null), 3000)
    } catch (err) {
      console.error('Image export failed:', err)
      setShareStatus('Could not save image')
      setTimeout(() => setShareStatus(null), 3000)
    } finally {
      setIsCapturing(false)
    }
  }, [seed])

  const generateNewWorkout = useCallback(
    async (e?: React.FormEvent | React.MouseEvent) => {
      e?.preventDefault()
      setIsLoading(true)
      setError(null)

      // Build sparse lockedMovements array — only for types the engine
      // supports (couplet/triplet/21-15-9). For others the API simply
      // ignores the field.
      const supportsPin = type === 'couplet' || type === 'triplet' || type === '21-15-9'
      const lockedMovements =
        supportsPin && workout && lockedIndices.size > 0
          ? workout.movements.map((m, i) => (lockedIndices.has(i) ? m : undefined))
          : undefined

      const config = buildWorkoutConfig({
        focus,
        type,
        targetTime,
        selectedEquipment,
        emomMode,
        emomInterval,
        emomTotal,
        pendingSeed,
        lockedMovements,
        userPrefs: userPrefsState,
        overloadOn,
      })

      try {
        const response = await fetch('/api/workouts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(config),
        })

        if (!response.ok) {
          throw new Error('Failed to generate workout')
        }

        const data: GeneratedWorkout & { seed?: string } = await response.json()
        setWorkout(data)
        if (data.seed) setSeed(data.seed)
        setPendingSeed(null) // consumed (or wasn't set) — re-roll will be fresh
        const saved = saveHistoryEntry({ type, focus, targetTime, workout: data })
        setCurrentEntryId(saved.id)
        setRpeValues(new Array(data.movements.length).fill(undefined))
        setRpeStatus(null)
        setHistory(loadHistory())
      } catch (err) {
        setError('Failed to generate workout. Please try again.')
        console.error('Error generating workout:', err)
      } finally {
        setIsLoading(false)
      }
    },
    [
      focus,
      type,
      targetTime,
      selectedEquipment,
      emomMode,
      emomInterval,
      emomTotal,
      pendingSeed,
      workout,
      lockedIndices,
      userPrefsState,
      overloadOn,
    ]
  )

  const togglePin = useCallback((index: number) => {
    setLockedIndices((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }, [])

  // Any change to focus/type/equipment/time invalidates pinned rows (their
  // exercises may no longer be eligible). Clear pins on those changes.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setLockedIndices(new Set())
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [focus, type, targetTime, selectedEquipment])

  const handleReplaceMovement = useCallback(
    (index: number) => {
      if (!workout) return
      const config = {
        focus,
        type,
        targetTime: type === 'totalreps' ? targetTime : targetTime * 60,
        availableEquipment: selectedEquipment,
        ...(userPrefsState?.favorites.length ? { favoriteNames: userPrefsState.favorites } : {}),
        ...(userPrefsState?.banned.length ? { bannedNames: userPrefsState.banned } : {}),
        ...(userPrefsState?.injuryFlags.length ? { injuryFlags: userPrefsState.injuryFlags } : {}),
        ...(userPrefsState?.intensityTier ? { intensityTier: userPrefsState.intensityTier } : {}),
      }
      const next = replaceMovement(config, workout.movements, index)
      if (!next) {
        setShareStatus('No alternative exercises match — widen equipment or focus.')
        setTimeout(() => setShareStatus(null), 3000)
        return
      }
      const newMovements = workout.movements.map((m, i) => (i === index ? next : m))
      // Recompute estimated time using the same per-movement formula the
      // generator uses (units × timePerStandardMeasure × rounds).
      const perRound = newMovements.reduce(
        (sum, m) => sum + m.units * m.exercise.timePerStandardMeasure,
        0
      )
      const estimatedTime =
        type === '21-15-9'
          ? // 21 + 15 + 9 = 45 reps; per-round formula above used 21-rep movements,
            // so scale to (21+15+9)/21 = 45/21
            Math.round((perRound * 45) / 21)
          : type === 'totalreps'
            ? perRound
            : perRound * workout.rounds
      setWorkout({ ...workout, movements: newMovements, estimatedTime })
      // Replacing a pinned movement implicitly unpins it — user clearly
      // wanted a different exercise at that slot.
      setLockedIndices((prev) => {
        if (!prev.has(index)) return prev
        const next = new Set(prev)
        next.delete(index)
        return next
      })
      // Don't save to history — user is iterating, not committing.
    },
    [workout, focus, type, targetTime, selectedEquipment, userPrefsState]
  )

  const copySetupLink = useCallback(async () => {
    const qs = encodeSetup({
      focus,
      type,
      targetTime,
      equipment: selectedEquipment,
      emomMode,
      emomInterval,
      emomTotal,
    })
    const url = `${window.location.origin}${window.location.pathname}?${qs}`
    try {
      await navigator.clipboard.writeText(url)
      setShareStatus('Setup link copied!')
    } catch {
      setShareStatus(url)
    }
    setTimeout(() => setShareStatus(null), 3000)
  }, [focus, type, targetTime, selectedEquipment, emomMode, emomInterval, emomTotal])

  const copySeedShareLink = useCallback(async () => {
    if (!seed) return
    const url = `${window.location.origin}/workout-generator?seed=${seed}`
    try {
      await navigator.clipboard.writeText(url)
      setShareStatus('Seed link copied!')
    } catch {
      setShareStatus(url)
    }
    setTimeout(() => setShareStatus(null), 3000)
  }, [seed])

  const loadFromHistory = (entry: HistoryEntry) => {
    setPrefs((p) => ({ ...p, type: entry.type, focus: entry.focus, targetTime: entry.targetTime }))
    setWorkout(entry.workout)
    setShowHistory(false)
  }

  // After toggling equipment off, swap any displayed movements that no longer
  // satisfy the new equipment list. Preserves pinned rows. Returns true if any
  // movement was actually swapped (so we know whether to update workout state).
  const trySubstituteForEquipment = (nextEquipment: Equipment[]): boolean => {
    if (!workout || workout.movements.length === 0) return false
    if (type === 'emom') return false // EMOM schedule shape coupling — leave alone
    const isEligible = (eq: Exercise['equipment']) => {
      if (!eq) return false
      if (Array.isArray(eq)) return eq.some((e) => nextEquipment.includes(e))
      return nextEquipment.includes(eq)
    }
    let mutated = false
    const newMovements = workout.movements.map((m, i) => {
      if (lockedIndices.has(i)) return m
      if (nextEquipment.length === 0) return m // "all equipment" — nothing to filter
      if (isEligible(m.exercise.equipment)) return m
      const config = {
        focus,
        availableEquipment: nextEquipment,
        ...(userPrefsState?.banned.length ? { bannedNames: userPrefsState.banned } : {}),
        ...(userPrefsState?.injuryFlags.length ? { injuryFlags: userPrefsState.injuryFlags } : {}),
        ...(userPrefsState?.intensityTier ? { intensityTier: userPrefsState.intensityTier } : {}),
      }
      const existingNames = workout.movements.map((m) => m.exercise.name)
      const modalityFilter = (ex: Exercise) => ex.modality === m.exercise.modality
      const next = findSubstitute(config, existingNames, modalityFilter)
      if (!next) return m
      mutated = true
      return { exercise: next, units: m.units }
    })
    if (!mutated) return false
    const perRound = newMovements.reduce(
      (sum, m) => sum + m.units * m.exercise.timePerStandardMeasure,
      0
    )
    const estimatedTime =
      type === '21-15-9'
        ? Math.round((perRound * 45) / 21)
        : type === 'totalreps'
          ? perRound
          : perRound * workout.rounds
    setWorkout({ ...workout, movements: newMovements, estimatedTime })
    return true
  }

  const handleToggleFavourite = (id: string) => setHistory(toggleFavourite(id))

  const handleToggleFavoriteExercise = (name: string) => {
    setUserPrefsState(toggleFavoritePref(name))
  }
  const handleToggleBannedExercise = (name: string) => {
    setUserPrefsState(toggleBannedPref(name))
  }
  const handleSetIntensityTier = (tier: IntensityTier | undefined) => {
    setUserPrefsState(savePrefsIntensityTier(tier))
  }
  const handleToggleInjury = (flag: InjuryFlag) => {
    if (!userPrefsState) return
    const has = userPrefsState.injuryFlags.includes(flag)
    const next = has
      ? userPrefsState.injuryFlags.filter((f) => f !== flag)
      : [...userPrefsState.injuryFlags, flag]
    setUserPrefsState(savePrefsInjuryFlags(next))
  }
  const handleRemove = (id: string) => setHistory(removeEntry(id))

  return (
    <div className="rounded-none bg-bone p-4 shadow-brutal dark:bg-ink-2 sm:p-6">
      {/* Hero CTA */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-paynes text-lg font-semibold dark:text-bone sm:text-xl">
            Ready to move?
          </h2>
          <p className="text-sm text-fg-muted dark:text-fg-muted">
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
            className="text-paynes focus:ring-paynes inline-flex min-h-[44px] items-center gap-1 rounded-none border border-ink bg-bone px-3 py-2 text-sm font-medium hover:bg-bone-2 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:border-gray-600 dark:bg-gray-700 dark:text-bone dark:hover:bg-gray-600"
          >
            <History className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">History</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCustomize((v) => !v)}
            aria-label="Customize workout"
            aria-expanded={showCustomize}
            className="text-paynes focus:ring-paynes inline-flex min-h-[44px] items-center gap-1 rounded-none border border-ink bg-bone px-3 py-2 text-sm font-medium hover:bg-bone-2 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:border-gray-600 dark:bg-gray-700 dark:text-bone dark:hover:bg-gray-600"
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
        className="bg-paynes text-powder hover:bg-paynes/90 focus:ring-paynes mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-none px-4 py-3 text-base font-semibold transition focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60"
      >
        <Sparkles className="h-5 w-5" aria-hidden="true" />
        {isLoading ? 'Generating…' : workout ? 'Generate Another' : 'Generate Workout'}
      </button>

      {/* History panel */}
      {showHistory && (
        <div className="mt-4 rounded-none border border-ink bg-bone-2 p-3 dark:border-gray-600 dark:bg-gray-700/50">
          <div className="mb-2 flex items-center justify-between">
            <div className="text-paynes text-sm font-semibold dark:text-bone">Recent workouts</div>
            <span className="text-xs text-fg-muted dark:text-fg-muted">{history.length} saved</span>
          </div>
          {history.length === 0 ? (
            <p className="text-sm text-fg-muted dark:text-fg-muted">
              No saved workouts yet — generate one and it&apos;ll appear here.
            </p>
          ) : (
            <ul className="space-y-1">
              {history.slice(0, 8).map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center gap-2 rounded-none bg-bone px-2 py-2 text-sm dark:bg-ink-2"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleFavourite(entry.id)}
                    aria-label={entry.favourite ? 'Unfavourite' : 'Favourite'}
                    aria-pressed={entry.favourite}
                    className="focus:ring-paynes flex h-8 w-8 items-center justify-center rounded-none text-fg-muted hover:bg-bone-2 focus:outline-none focus:ring-2 dark:hover:bg-gray-700"
                  >
                    <Heart
                      className={`h-4 w-4 ${entry.favourite ? 'fill-red-500 text-danger' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => loadFromHistory(entry)}
                    className="text-paynes flex-1 truncate text-left hover:underline dark:text-bone"
                  >
                    {WORKOUT_CONFIG.focusOptions.find((o) => o.value === entry.focus)?.label} ·{' '}
                    {WORKOUT_CONFIG.typeOptions.find((o) => o.value === entry.type)?.label}
                    <span className="ml-1 text-xs text-fg-muted dark:text-fg-muted">
                      {new Date(entry.createdAt).toLocaleDateString()}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(entry.id)}
                    aria-label="Delete saved workout"
                    className="focus:ring-paynes flex h-8 w-8 items-center justify-center rounded-none text-fg-muted hover:bg-bone-2 hover:text-danger focus:outline-none focus:ring-2 dark:hover:bg-gray-700"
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
        <div className="mt-4 space-y-4 rounded-none border border-ink bg-bone-2 p-4 dark:border-gray-600 dark:bg-gray-700/50">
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
                className="text-paynes min-h-[44px] w-full rounded-none dark:border-gray-600 dark:bg-gray-700"
              >
                <SelectValue placeholder="Select Focus" />
              </SelectTrigger>
              <SelectContent className="border-verdigris bg-powder rounded-none border">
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
                className="text-paynes min-h-[44px] w-full rounded-none dark:border-gray-600 dark:bg-gray-700"
              >
                <SelectValue placeholder="Select Workout Type" />
              </SelectTrigger>
              <SelectContent className="border-verdigris bg-powder rounded-none border">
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
                className={`text-paynes min-h-[44px] w-full rounded-none dark:border-gray-600 dark:bg-gray-700 ${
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
              <SelectContent className="border-verdigris bg-powder rounded-none border">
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
                  className="text-paynes min-h-[44px] w-full rounded-none dark:border-gray-600 dark:bg-gray-700"
                >
                  <SelectValue placeholder="EMOM Mode" />
                </SelectTrigger>
                <SelectContent className="border-verdigris bg-powder rounded-none border">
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
                  className="text-paynes min-h-[44px] w-full rounded-none dark:border-gray-600 dark:bg-gray-700"
                >
                  <SelectValue placeholder="Interval" />
                </SelectTrigger>
                <SelectContent className="border-verdigris bg-powder rounded-none border">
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
                  className="text-paynes min-h-[44px] w-full rounded-none dark:border-gray-600 dark:bg-gray-700"
                >
                  <SelectValue placeholder="Total Time" />
                </SelectTrigger>
                <SelectContent className="border-verdigris bg-powder rounded-none border">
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
            <div className="text-paynes mb-2 text-sm font-medium dark:text-bone">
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
                    className={`focus:ring-paynes min-h-[44px] rounded-none border px-4 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                      active
                        ? 'border-paynes bg-paynes text-powder'
                        : 'text-paynes hover:border-paynes border-ink bg-bone dark:border-gray-600 dark:bg-gray-700 dark:text-bone'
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
              className="hover:text-paynes mt-2 inline-flex items-center gap-1 text-sm text-fg-muted dark:text-bone"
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
                        const removing = selectedEquipment.includes(equipment.value)
                        const next = removing
                          ? selectedEquipment.filter((item) => item !== equipment.value)
                          : [...selectedEquipment, equipment.value]
                        setEquipment(() => next)
                        // If removing equipment and a workout is displayed, try
                        // to substitute affected rows in place. Otherwise (adding
                        // equipment, or substitution failed) clear the workout
                        // so the next generate uses the new equipment set.
                        if (removing && workout) {
                          const swapped = trySubstituteForEquipment(next)
                          if (!swapped) setWorkout(null)
                        } else if (!removing) {
                          setWorkout(null)
                        }
                      }}
                      className={`focus:ring-paynes min-h-[36px] rounded-none border px-3 py-1 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                        active
                          ? 'border-verdigris bg-verdigris/20 text-paynes dark:text-celeste'
                          : 'hover:border-paynes border-ink bg-bone text-fg-muted dark:border-gray-600 dark:bg-gray-700 dark:text-bone'
                      }`}
                    >
                      {equipment.label}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Personalization: intensity, injuries, overload */}
          <div className="space-y-3 border-t-2 border-ink pt-4 dark:border-bone">
            <div className="text-paynes mb-1 text-sm font-medium dark:text-bone">
              Personalization
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="intensity-tier"
                  className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted"
                >
                  Intensity tier
                </label>
                <select
                  id="intensity-tier"
                  value={userPrefsState?.intensityTier ?? ''}
                  onChange={(e) =>
                    handleSetIntensityTier(
                      e.target.value ? (e.target.value as IntensityTier) : undefined
                    )
                  }
                  className="h-10 w-full border-2 border-ink bg-bone px-2 text-sm text-fg dark:border-bone dark:bg-ink-2"
                >
                  <option value="">Any</option>
                  <option value="light">Light</option>
                  <option value="medium">Medium</option>
                  <option value="heavy">Heavy</option>
                </select>
              </div>

              <div>
                <span className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
                  Injury flags
                </span>
                <div className="flex flex-wrap gap-2">
                  {(['knee', 'back', 'shoulder', 'wrist'] as InjuryFlag[]).map((flag) => {
                    const active = userPrefsState?.injuryFlags.includes(flag) ?? false
                    return (
                      <button
                        key={flag}
                        type="button"
                        onClick={() => handleToggleInjury(flag)}
                        aria-pressed={active}
                        className={`min-h-[36px] border-2 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest ${
                          active
                            ? 'border-ink bg-red-600 text-bone dark:border-bone'
                            : 'border-ink bg-bone text-fg hover:bg-ink hover:text-bone dark:border-bone dark:bg-ink-2 dark:text-bone'
                        }`}
                        title={`Exclude movements that aggravate the ${flag}`}
                      >
                        {flag}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 pt-2">
              <input
                type="checkbox"
                checked={overloadOn}
                onChange={(e) => setOverloadOn(e.target.checked)}
                className="h-4 w-4 accent-current"
              />
              <span className="inline-flex items-center gap-1 text-sm text-fg">
                <TrendingUp className="h-4 w-4" aria-hidden="true" /> Progressive overload (+2.5%)
              </span>
            </label>
            <p className="text-xs text-fg-muted">
              When on, generated rep/calorie counts are bumped 2.5% so re-rolls trend up over time.
            </p>

            <label className="flex cursor-pointer items-center gap-2 pt-2">
              <input
                type="checkbox"
                checked={bookendOn}
                onChange={(e) => setBookendOn(e.target.checked)}
                className="h-4 w-4 accent-current"
              />
              <span className="text-sm text-fg">Include warm-up + cooldown</span>
            </label>
            <p className="text-xs text-fg-muted">
              Adds a focus-specific warm-up before the workout and a cooldown after.
            </p>
          </div>

          <div className="border-t-2 border-ink pt-4 dark:border-bone">
            <button
              type="button"
              onClick={copySetupLink}
              aria-label="Copy setup link"
              title="Copy a link that re-opens the generator with these inputs (focus, type, time, equipment) — recipient picks their own workout"
              className="border-paynes text-paynes hover:bg-paynes hover:text-powder focus:ring-paynes inline-flex min-h-[44px] items-center gap-2 rounded-none border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-offset-2"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              Copy setup link
            </button>
            <p className="mt-1 text-xs text-fg-muted">
              Shares this configuration — recipient lands on the same focus/type/equipment and rolls
              their own workout.
            </p>
            {shareStatus && (
              <div
                className="text-verdigris dark:text-celeste mt-2 break-all text-sm"
                role="status"
              >
                {shareStatus}
              </div>
            )}
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-none bg-danger p-4 text-danger dark:bg-danger/50 dark:text-danger"
        >
          {error}
        </div>
      )}

      {isLoading && (
        <div className="mt-4 space-y-3 rounded-none bg-bone-2 p-4 dark:bg-gray-700">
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
          className="mt-4 space-y-4 rounded-none bg-bone-2 p-4 dark:bg-gray-700"
        >
          {bookendOn &&
            (() => {
              const warmup = getWarmup(focus)
              return (
                <div className="border-2 border-ink p-3 dark:border-bone">
                  <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
                    Warm-up · ~{Math.round(warmup.estimatedSeconds / 60)} min
                  </div>
                  <ul className="space-y-1 text-sm dark:text-bone">
                    {warmup.items.map((item, i) => (
                      <li key={i}>• {formatBookendItem(item)}</li>
                    ))}
                  </ul>
                </div>
              )
            })()}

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
                      className="flex items-center gap-3 dark:text-bone"
                      aria-label={`Minute ${i * (workout.emom!.intervalSeconds / 60)}`}
                    >
                      <span className="w-20 font-mono text-sm text-fg-muted">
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
                  <li className="text-sm text-fg-muted dark:text-fg-muted">
                    At the top of every{' '}
                    {workout.emom.intervalSeconds === 60
                      ? 'minute'
                      : `${workout.emom.intervalSeconds / 60} minutes`}
                    , complete:
                  </li>
                  {workout.movements.map((movement, index) => (
                    <li key={index} className="flex items-center gap-3 dark:text-bone">
                      <IconComponent iconName={movement.exercise.icon} />
                      <span>
                        {movement.units} {movement.exercise.name}
                      </span>
                    </li>
                  ))}
                  <li className="pt-2 text-sm text-fg-muted dark:text-fg-muted">
                    Rest with whatever time remains before the next interval.
                  </li>
                </ul>
              )}
            </div>
          ) : type === '21-15-9' ? (
            <div className="space-y-4">
              {[21, 15, 9].map((repCount, roundIndex) => (
                <div key={roundIndex} className="space-y-2">
                  <div className="text-md font-semibold dark:text-bone">
                    Round {roundIndex + 1}: {repCount} reps each
                  </div>
                  <ul className="ml-4 space-y-1">
                    {workout.movements.map((movement, index) => (
                      <li key={index} className="flex items-center gap-3 dark:text-bone">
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
                // The previous-workout (just-saved) is index 0 of history,
                // so skip it to avoid flagging "this very workout".
                const recentCount = getExerciseFrequency(
                  movement.exercise.name,
                  history.slice(1),
                  4
                )
                const supportsPin = (
                  ['couplet', 'triplet', '21-15-9'] as readonly string[]
                ).includes(type)
                const isLocked = lockedIndices.has(index)
                return (
                  <motion.li
                    key={index}
                    variants={{
                      hidden: { opacity: 0, y: reducedMotion ? 0 : 8 },
                      show: { opacity: 1, y: 0 },
                    }}
                    className={`flex items-center gap-3 dark:text-bone${
                      isLocked ? 'border-l-4 border-lime pl-2' : ''
                    }`}
                  >
                    <IconComponent iconName={movement.exercise.icon} />
                    <span className="flex-1">
                      {movement.units} {unit} {movement.exercise.name}
                    </span>
                    {(() => {
                      const exName = movement.exercise.name
                      const isFav = userPrefsState?.favorites.includes(exName) ?? false
                      const isBanned = userPrefsState?.banned.includes(exName) ?? false
                      return (
                        <>
                          <button
                            type="button"
                            onClick={() => handleToggleFavoriteExercise(exName)}
                            aria-label={isFav ? `Unfavorite ${exName}` : `Favorite ${exName}`}
                            aria-pressed={isFav}
                            title={
                              isFav
                                ? 'Favorited — biases generation toward this exercise'
                                : 'Favorite — biases generation toward this exercise'
                            }
                            className={`inline-flex items-center justify-center rounded-none border-2 p-1 ${
                              isFav
                                ? 'border-ink bg-bone text-red-600 dark:border-bone dark:bg-ink'
                                : 'border-transparent text-fg-muted hover:border-ink hover:text-red-600 dark:hover:border-bone'
                            }`}
                          >
                            <Heart
                              className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleBannedExercise(exName)}
                            aria-label={isBanned ? `Unban ${exName}` : `Ban ${exName}`}
                            aria-pressed={isBanned}
                            title={
                              isBanned
                                ? 'Banned — excluded from future generations'
                                : 'Ban — exclude this exercise from future generations'
                            }
                            className={`inline-flex items-center justify-center rounded-none border-2 p-1 ${
                              isBanned
                                ? 'border-ink bg-bone text-red-600 dark:border-bone dark:bg-ink'
                                : 'border-transparent text-fg-muted hover:border-ink hover:text-red-600 dark:hover:border-bone'
                            }`}
                          >
                            <Ban className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </>
                      )
                    })()}
                    {supportsPin && (
                      <button
                        type="button"
                        onClick={() => togglePin(index)}
                        aria-label={
                          isLocked
                            ? `Unpin ${movement.exercise.name}`
                            : `Pin ${movement.exercise.name}`
                        }
                        aria-pressed={isLocked}
                        title={
                          isLocked
                            ? 'Pinned — this exercise will survive the next re-roll'
                            : 'Pin this exercise so it stays through re-rolls'
                        }
                        className={`inline-flex items-center justify-center rounded-none border-2 p-1 ${
                          isLocked
                            ? 'border-ink bg-lime text-ink dark:border-bone'
                            : 'border-transparent text-fg-muted hover:border-ink hover:text-ink dark:hover:border-bone dark:hover:text-bone'
                        }`}
                      >
                        {isLocked ? (
                          <Lock className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <LockOpen className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    )}
                    {type !== 'emom' && (
                      <button
                        type="button"
                        onClick={() => handleReplaceMovement(index)}
                        aria-label={`Replace ${movement.exercise.name}`}
                        title="Swap this exercise — keeps the rest of the workout"
                        className="inline-flex items-center justify-center rounded-none border-2 border-transparent p-1 text-fg-muted hover:border-ink hover:text-ink dark:hover:border-bone dark:hover:text-bone"
                      >
                        <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                    {recentCount >= 3 && (
                      <span
                        title={`Appeared in ${recentCount} of your last 4 sessions`}
                        className="ml-1 inline-flex items-center border-2 border-ink bg-bone px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-ink dark:border-bone dark:bg-ink dark:text-bone"
                      >
                        Repeat {recentCount}/4
                      </span>
                    )}
                  </motion.li>
                )
              })}
            </motion.ul>
          )}

          {bookendOn &&
            (() => {
              const cooldown = getCooldown()
              return (
                <div className="border-2 border-ink p-3 dark:border-bone">
                  <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
                    Cooldown · ~{Math.round(cooldown.estimatedSeconds / 60)} min
                  </div>
                  <ul className="space-y-1 text-sm dark:text-bone">
                    {cooldown.items.map((item, i) => (
                      <li key={i}>• {formatBookendItem(item)}</li>
                    ))}
                  </ul>
                </div>
              )
            })()}

          {currentEntryId && type !== 'emom' && (
            <details className="border-2 border-ink p-3 dark:border-bone">
              <summary className="cursor-pointer font-mono text-[10px] font-bold uppercase tracking-widest text-fg">
                Log RPE (rate of perceived exertion)
              </summary>
              <div className="mt-3 space-y-2">
                {workout.movements.map((m, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="flex-1 truncate text-sm dark:text-bone">
                      {m.exercise.name}
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      step={1}
                      value={rpeValues[i] ?? ''}
                      onChange={(e) => {
                        const v = e.target.value ? Number(e.target.value) : undefined
                        setRpeValues((prev) => {
                          const next = [...prev]
                          next[i] = v && v >= 1 && v <= 10 ? v : undefined
                          return next
                        })
                      }}
                      placeholder="1-10"
                      className="h-9 w-20 border-2 border-ink bg-bone px-2 text-sm text-fg dark:border-bone dark:bg-ink-2"
                      aria-label={`RPE for ${m.exercise.name}`}
                    />
                  </div>
                ))}
                <div className="flex items-center justify-between pt-2">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-fg-muted">
                    {(() => {
                      const filled = rpeValues.filter((v): v is number => typeof v === 'number')
                      if (filled.length === 0) return 'Workout RPE: —'
                      let totalWork = 0
                      let weighted = 0
                      for (let i = 0; i < workout.movements.length; i++) {
                        const v = rpeValues[i]
                        if (typeof v !== 'number') continue
                        const w =
                          workout.movements[i].units *
                          workout.movements[i].exercise.timePerStandardMeasure
                        totalWork += w
                        weighted += v * w
                      }
                      const avg = totalWork > 0 ? Math.round((weighted / totalWork) * 10) / 10 : 0
                      return `Workout RPE: ~${avg}`
                    })()}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (!currentEntryId) return
                      setEntryRpe(currentEntryId, rpeValues)
                      setHistory(loadHistory())
                      setRpeStatus('Saved')
                      setTimeout(() => setRpeStatus(null), 1500)
                    }}
                    className="border-2 border-ink bg-bone px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-ink hover:bg-ink hover:text-bone dark:border-bone dark:bg-ink dark:text-bone dark:hover:bg-lime dark:hover:text-ink"
                  >
                    {rpeStatus ?? 'Save RPE'}
                  </button>
                </div>
              </div>
            </details>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <div className="flex flex-wrap items-center gap-3 text-sm text-fg-muted dark:text-fg-muted">
              <span>Estimated time: {Math.round(workout.estimatedTime / 60)} minutes</span>
              {seed && (
                <button
                  type="button"
                  onClick={copySeedShareLink}
                  title="Copy a link that reproduces this exact workout (with the same focus/type/equipment)"
                  className="inline-flex items-center gap-1 border-2 border-ink bg-bone px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-ink hover:bg-ink hover:text-bone dark:border-bone dark:bg-ink dark:text-bone dark:hover:bg-lime dark:hover:text-ink"
                >
                  Seed {seed}
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setRunnerOpen(true)}
                aria-label="Start active workout"
                className="bg-verdigris text-paynes hover:bg-celeste focus:ring-paynes inline-flex min-h-[44px] items-center gap-1 rounded-none px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Start
              </button>
              <button
                type="button"
                onClick={shareWorkout}
                aria-label="Copy share link"
                className="border-paynes text-paynes hover:bg-paynes hover:text-powder focus:ring-paynes inline-flex min-h-[44px] items-center gap-1 rounded-none border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-offset-2"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                Share
              </button>
              <button
                type="button"
                onClick={copyAsPlaintext}
                aria-label="Copy workout as plain text"
                className="border-paynes text-paynes hover:bg-paynes hover:text-powder focus:ring-paynes inline-flex min-h-[44px] items-center gap-1 rounded-none border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-offset-2"
              >
                <Clipboard className="h-4 w-4" aria-hidden="true" />
                Copy text
              </button>
              <button
                type="button"
                onClick={shareAsImage}
                aria-label="Save workout as image"
                className="border-paynes text-paynes hover:bg-paynes hover:text-powder focus:ring-paynes inline-flex min-h-[44px] items-center gap-1 rounded-none border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-offset-2"
              >
                <ImageIcon className="h-4 w-4" aria-hidden="true" />
                Image
              </button>
            </div>
          </div>
          {shareStatus && (
            <div className="text-verdigris dark:text-celeste break-all text-sm" role="status">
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

      {/* Branded share card — only mounted during the brief capture window,
          off-screen so it never appears to the user but still gets a real
          layout for html-to-image to walk. Lazy-mounting also keeps it out
          of unrelated DOM queries (RTL tests, screen readers). */}
      {workout && isCapturing && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            top: -10000,
            left: -10000,
            pointerEvents: 'none',
          }}
        >
          <WorkoutShareCard
            ref={shareCardRef}
            workout={workout}
            type={type}
            focus={focus}
            targetTime={targetTime}
            seed={seed}
          />
        </div>
      )}
    </div>
  )
}

export default WorkoutGenerator
