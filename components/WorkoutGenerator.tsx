'use client'

import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowDownUp,
  ArrowLeftRight,
  Dumbbell,
  Waves,
  Bike,
  MountainSnow,
  HelpCircle,
  History,
  Settings2,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'

import { WORKOUT_CONFIG } from '@/lib/workoutConstants'
import { EQUIPMENT_PRESETS, type EquipmentPresetId } from '@/lib/equipmentPresets'
import { useLocalStorage } from '@/lib/useLocalStorage'
import {
  loadHistory,
  markEntryCompleted,
  recordSession,
  updateEntryMovements,
  removeEntry,
  saveHistoryEntry,
  setEntryRpe,
  toggleFavourite,
  type HistoryEntry,
} from '@/lib/workoutHistory'
import {
  estimateSeconds,
  findSubstitute,
  generateWorkout,
  replaceMovement,
} from '@/lib/workoutGenerator'
import { isValidSeed, makeSeed, rngFromSeed } from '@/lib/seededRng'
import { activeFormatOptions } from '@/lib/formatOptions'
import { encodeSetup } from '@/lib/setupLink'
import { hydrateFromUrl } from '@/lib/workoutGeneratorUrlHydration'
import { useMovementLocks } from '@/lib/useMovementLocks'
import { useUserPrefs } from '@/lib/useUserPrefs'
import { sanitizeGeneratorPrefs, type GeneratorPrefs, type UserPrefs } from '@/lib/userPrefs'
import { useWorkoutShare } from '@/lib/useWorkoutShare'
import { buildMainShareSpec, seedCannotReproduce } from '@/lib/mainSharePayload'
import { STORAGE_KEYS } from '@/lib/storageKeys'

import type {
  EmomMode,
  Equipment,
  Exercise,
  FormatOptions,
  GeneratedWorkout,
  WorkoutFocus,
  WorkoutMovement,
  WorkoutType,
} from '@/types/workouts'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ActiveSettingsChips } from '@/components/ActiveSettingsChips'
import { HistoryPanel } from '@/components/HistoryPanel'
import { formatElapsed, WorkoutCompleteCard } from '@/components/WorkoutCompleteCard'
import { WorkoutDisplay } from '@/components/WorkoutDisplay'
import { isFeedbackEnabled } from '@/lib/feedbackClient'
import { useRevealResult } from '@/lib/useRevealResult'

const ActiveWorkoutRunner = lazy(() => import('@/components/ActiveWorkoutRunner'))
const CustomizeDrawer = lazy(() =>
  import('@/components/CustomizeDrawer').then((module) => ({ default: module.CustomizeDrawer }))
)

const iconMap: Record<string, LucideIcon> = {
  'arrow-down-up': ArrowDownUp,
  'arrow-left-right': ArrowLeftRight,
  dumbbell: Dumbbell,
  waves: Waves,
  bike: Bike,
  'mountain-snow': MountainSnow,
}

const IconComponent = ({ iconName }: { iconName: string }) => {
  const Icon = iconMap[iconName] || HelpCircle
  return <Icon className="text-ink-500 dark:text-ink-400 h-5 w-5" aria-hidden="true" />
}

type StoredPrefs = GeneratorPrefs

const parsePrefs = (raw: unknown): StoredPrefs => sanitizeGeneratorPrefs(raw, DEFAULT_PREFS)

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
  formatOptions?: FormatOptions
  pendingSeed: string | null
  lockedMovements:
    | GeneratedWorkout['movements']
    | (GeneratedWorkout['movements'][number] | undefined)[]
    | undefined
  userPrefs: UserPrefs | null
  overloadOn: boolean
}

// Pure builder for the /api/workouts request payload. Extracted from
// generateNewWorkout to keep that callback's complexity down and to keep the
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
    formatOptions,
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
    formatOptions: activeFormatOptions(type, formatOptions),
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
  const [prefs, setPrefs] = useLocalStorage<StoredPrefs>(
    STORAGE_KEYS.generatorPrefs,
    DEFAULT_PREFS,
    parsePrefs
  )
  const {
    focus,
    type,
    targetTime,
    equipment: selectedEquipment,
    emomMode,
    emomInterval,
    emomTotal,
    formatOptions,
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
  const {
    userPrefs: userPrefsState,
    toggleFavoriteExercise: handleToggleFavoriteExercise,
    toggleBannedExercise: handleToggleBannedExercise,
    setIntensityTier: handleSetIntensityTier,
    toggleInjury: handleToggleInjury,
  } = useUserPrefs()
  const [overloadOn, setOverloadOn] = useLocalStorage<boolean>(
    STORAGE_KEYS.progressiveOverload,
    false
  )
  const [bookendOn, setBookendOn] = useLocalStorage<boolean>(STORAGE_KEYS.bookend, false)
  // Seed of the currently-displayed workout (set from each generate response).
  const [seed, setSeed] = useState<string | null>(null)
  // Seed to replay on the *next* generate (set when ?seed= is in the URL,
  // cleared after one use so subsequent re-rolls produce fresh workouts).
  const [pendingSeed, setPendingSeed] = useState<string | null>(null)
  const [staleLinkSeed, setStaleLinkSeed] = useState<string | null>(null)
  const [showCustomize, setShowCustomize] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [setupLinkStatus, setSetupLinkStatus] = useState<string | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  // Set on mount when we hydrate from a seed share link AND a setup query.
  // A separate effect (below) fires the first generateNewWorkout once prefs
  // have committed, so the recipient sees the workout immediately instead
  // of having to click Generate themselves.
  const [shouldAutoGenerate, setShouldAutoGenerate] = useState(false)
  const autogenerateFiredRef = useRef(false)
  const [runnerOpen, setRunnerOpen] = useState(false)
  const [currentEntryId, setCurrentEntryId] = useState<string | null>(null)
  const [rpeValues, setRpeValues] = useState<(number | undefined)[]>([])
  const [rpeStatus, setRpeStatus] = useState<string | null>(null)
  const [generation, setGeneration] = useState(0)
  const [completion, setCompletion] = useState<{
    stats: [string, string][]
    saved: string
  } | null>(null)
  const [workoutEdited, setWorkoutEdited] = useState(false)
  const {
    lockedIndices,
    togglePin,
    unpin: unpinMovement,
    clearPins,
  } = useMovementLocks(focus, type, targetTime, selectedEquipment)

  // Load shared workout from URL on mount — bridges external state (URL) into React state.
  useEffect(() => {
    if (typeof window === 'undefined') return
    /* eslint-disable react-hooks/set-state-in-effect */
    setHistory(loadHistory())
    const params = new URLSearchParams(window.location.search)
    const { pendingSeed: hydratedSeed, staleSeed, setupPatch, fullWorkout } = hydrateFromUrl(params)
    if (hydratedSeed) setPendingSeed(hydratedSeed)
    if (hydratedSeed && staleSeed) setStaleLinkSeed(hydratedSeed)
    if (Object.keys(setupPatch).length > 0) {
      setPrefs((p) => ({ ...p, ...setupPatch }))
    }
    if (fullWorkout) {
      setPrefs((p) => ({
        ...p,
        type: fullWorkout.type,
        focus: fullWorkout.focus,
        targetTime: fullWorkout.targetTime,
      }))
      setWorkout(fullWorkout.workout)
      setWorkoutEdited(true)
    } else if (hydratedSeed && Object.keys(setupPatch).length > 0) {
      // Seed + full setup means the sender wanted to share THIS workout.
      // Auto-generate so the recipient lands on the workout, not the form.
      setShouldAutoGenerate(true)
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

  // Build a normalized ShareSpec so the shared useWorkoutShare hook can drive
  // text / image / link uniformly. Returns null when there's nothing to share
  // yet (no workout generated). The link includes both the seed AND the full
  // setup query so a recipient lands on the exact same workout regardless of
  // their last-used settings.
  const buildShareSpec = useCallback(
    () =>
      workout
        ? buildMainShareSpec({
            workout,
            focus,
            type,
            targetTime,
            equipment: selectedEquipment,
            emomMode,
            emomInterval,
            emomTotal,
            formatOptions,
            seed,
            edited: workoutEdited,
          })
        : null,
    [
      workout,
      type,
      focus,
      targetTime,
      selectedEquipment,
      emomMode,
      emomInterval,
      emomTotal,
      formatOptions,
      seed,
      workoutEdited,
    ]
  )

  const share = useWorkoutShare(buildShareSpec)
  // Reuse the same spec the share menu builds so the feedback widget's
  // sourceUrl matches the seed permalink without duplicating link logic.
  const feedbackSourceUrl = buildShareSpec()?.buildLink()

  const generateNewWorkout = useCallback(
    async (e?: React.FormEvent | React.MouseEvent) => {
      e?.preventDefault()
      setIsLoading(true)
      setError(null)
      setShowCustomize(false)
      setGeneration((g) => g + 1)
      setCompletion(null)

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
        formatOptions,
        pendingSeed,
        lockedMovements,
        userPrefs: userPrefsState,
        overloadOn,
      })

      try {
        const resolvedSeed = isValidSeed(config.seed) ? config.seed : makeSeed()
        const { seed: _drop, ...genConfig } = config
        void _drop
        const data: GeneratedWorkout & { seed?: string } = {
          ...generateWorkout({ ...genConfig, rng: rngFromSeed(resolvedSeed) }),
          seed: resolvedSeed,
        }
        if (data.movements.length === 0) {
          setWorkout(null)
          setError(
            'No movements match your settings. Try adding equipment, changing focus, or unbanning a movement.'
          )
          return
        }
        setWorkout(data)
        setWorkoutEdited(seedCannotReproduce(config))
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
      formatOptions,
      pendingSeed,
      workout,
      lockedIndices,
      userPrefsState,
      overloadOn,
    ]
  )

  // 1co: when a seed link landed and prefs have been hydrated, fire the
  // first generation automatically. The ref guards against double-fire if
  // generateNewWorkout's identity changes before the effect runs.
  useEffect(() => {
    if (!shouldAutoGenerate || autogenerateFiredRef.current) return
    autogenerateFiredRef.current = true
    setShouldAutoGenerate(false)
    void generateNewWorkout()
  }, [shouldAutoGenerate, generateNewWorkout])

  const syncEntryAfterSwap = useCallback(
    (newMovements: WorkoutMovement[], estimatedTime: number) => {
      const previous = workout?.movements ?? []
      setRpeValues((prev) =>
        newMovements.map((m, i) =>
          previous[i]?.exercise.name === m.exercise.name ? prev[i] : undefined
        )
      )
      if (currentEntryId)
        setHistory(updateEntryMovements(currentEntryId, newMovements, estimatedTime))
    },
    [workout, currentEntryId]
  )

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
        setError('No alternative exercises match — widen equipment or focus.')
        window.setTimeout(
          () =>
            setError((e) =>
              e === 'No alternative exercises match — widen equipment or focus.' ? null : e
            ),
          3000
        )
        return
      }
      const newMovements = workout.movements.map((m, i) => (i === index ? next : m))
      const estimatedTime = estimateSeconds(type, workout, newMovements)
      setWorkout({ ...workout, movements: newMovements, estimatedTime })
      setWorkoutEdited(true)
      syncEntryAfterSwap(newMovements, estimatedTime)
      // Replacing a pinned movement implicitly unpins it — user clearly
      // wanted a different exercise at that slot.
      unpinMovement(index)
      // Don't save to history — user is iterating, not committing.
    },
    [
      workout,
      focus,
      type,
      targetTime,
      selectedEquipment,
      userPrefsState,
      unpinMovement,
      syncEntryAfterSwap,
    ]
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
      formatOptions,
    })
    const url = `${window.location.origin}${window.location.pathname}?${qs}`
    try {
      await navigator.clipboard.writeText(url)
      setSetupLinkStatus('Setup link copied!')
    } catch {
      setSetupLinkStatus(url)
    }
    window.setTimeout(() => setSetupLinkStatus(null), 3000)
  }, [focus, type, targetTime, selectedEquipment, emomMode, emomInterval, emomTotal, formatOptions])

  const loadFromHistory = (entry: HistoryEntry) => {
    const type = entry.type
    if (type === 'hyrox-wod') return
    setPrefs((p) => ({ ...p, type, focus: entry.focus, targetTime: entry.targetTime }))
    setWorkout(entry.workout)
    setWorkoutEdited(true)
    setSeed((entry.workout as { seed?: string }).seed ?? null)
    clearPins()
    setCompletion(null)
    setCurrentEntryId(entry.id)
    setRpeValues(entry.rpePerMovement ?? new Array(entry.workout.movements.length).fill(undefined))
    setRpeStatus(null)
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
    const estimatedTime = estimateSeconds(type, workout, newMovements)
    setWorkout({ ...workout, movements: newMovements, estimatedTime })
    setWorkoutEdited(true)
    syncEntryAfterSwap(newMovements, estimatedTime)
    return true
  }

  const handleToggleFavourite = (id: string) => setHistory(toggleFavourite(id))
  const handleRemove = (id: string) => setHistory(removeEntry(id))

  // CustomizeDrawer change handlers — every config change implicitly clears
  // the displayed workout so the next generate uses the new inputs.
  const handleChangeFocus = (v: WorkoutFocus) => {
    setFocus(v)
    setWorkout(null)
  }
  const handleChangeType = (v: WorkoutType) => {
    setType(v)
    setTargetTime(
      v === 'totalreps'
        ? WORKOUT_CONFIG.totalRepsOptions[0].value
        : WORKOUT_CONFIG.timeOptions[1].value
    )
    setWorkout(null)
  }
  const handleChangeTargetTime = (v: number) => {
    setTargetTime(v)
    setWorkout(null)
  }
  const handleChangeEmomMode = (v: EmomMode) => {
    setEmomMode(v)
    setWorkout(null)
  }
  const handleChangeEmomInterval = (v: number) => {
    setEmomInterval(v)
    setWorkout(null)
  }
  const handleChangeEmomTotal = (v: number) => {
    setEmomTotal(v)
    setWorkout(null)
  }
  const handleChangeFormatOptions = (patch: FormatOptions) => {
    setPrefs((p) => ({ ...p, formatOptions: { ...p.formatOptions, ...patch } }))
    setWorkout(null)
  }
  const handleSaveRpe = () => {
    if (!currentEntryId) return
    setEntryRpe(currentEntryId, rpeValues)
    setHistory(loadHistory())
    setRpeStatus('Saved')
    setTimeout(() => setRpeStatus(null), 1500)
  }

  const handleToggleEquipment = (value: Equipment) => {
    const removing = selectedEquipment.includes(value)
    const next = removing
      ? selectedEquipment.filter((e) => e !== value)
      : [...selectedEquipment, value]
    setEquipment(() => next)
    // Removing: try to substitute affected rows in place; otherwise clear.
    // Adding: clear so next generate uses the wider equipment set.
    if (removing && workout) {
      const swapped = trySubstituteForEquipment(next)
      if (!swapped) setWorkout(null)
    } else if (!removing) {
      setWorkout(null)
    }
  }

  const resultRef = useRevealResult<HTMLDivElement>(isLoading ? null : generation)

  const headerButtonClassName =
    'inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-none sm:flex-none ' +
    'border-2 border-ink bg-bone px-3 py-2 text-sm font-medium text-ink hover:bg-bone-2 ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 ' +
    'dark:border-bone dark:bg-ink-2 dark:text-bone dark:hover:bg-ink-3 dark:focus-visible:ring-lime'

  const generateButton = (
    <Button
      type="button"
      size="lg"
      onClick={generateNewWorkout}
      disabled={isLoading}
      className="min-h-[52px] w-full gap-2 text-base"
    >
      <Sparkles aria-hidden="true" />
      {isLoading ? 'Generating…' : workout ? 'Generate Another' : 'Generate Workout'}
    </Button>
  )

  return (
    <div className="rounded-none border-2 border-ink bg-bone p-4 shadow-brutal dark:border-bone dark:bg-ink-2 sm:p-6">
      {/* Hero CTA */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink dark:text-bone sm:text-xl">
            Ready to move?
          </h2>
          <p className="text-sm text-fg-muted dark:text-fg-muted">
            {WORKOUT_CONFIG.focusOptions.find((o) => o.value === focus)?.label} ·{' '}
            {WORKOUT_CONFIG.typeOptions.find((o) => o.value === type)?.label}
            {type === 'totalreps' && ` · ${targetTime} reps`}
            {type !== '21-15-9' &&
              type !== 'emom' &&
              type !== 'deathby' &&
              type !== 'totalreps' &&
              ` · ${targetTime} min`}
          </p>
        </div>
        <div className="mt-2 flex gap-2 sm:mt-0">
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            aria-label="View workout history"
            aria-expanded={showHistory}
            className={headerButtonClassName}
          >
            <History className="h-4 w-4" aria-hidden="true" />
            <span>History</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCustomize((v) => !v)}
            aria-label="Customize workout"
            aria-expanded={showCustomize}
            className={headerButtonClassName}
          >
            <Settings2 className="h-4 w-4" aria-hidden="true" />
            <span>Customize</span>
          </button>
        </div>
      </div>

      <ActiveSettingsChips
        type={type}
        selectedEquipment={selectedEquipment}
        emomMode={emomMode}
        emomInterval={emomInterval}
        emomTotal={emomTotal}
        formatOptions={formatOptions}
        userPrefs={userPrefsState}
        overloadOn={overloadOn}
        bookendOn={bookendOn}
        onClick={() => setShowCustomize(true)}
      />

      {!showCustomize && <div className="mt-4">{generateButton}</div>}

      {/* History panel */}
      {showHistory && (
        <HistoryPanel
          history={history.filter((entry) => entry.source !== 'hyrox-wod')}
          onToggleFavourite={handleToggleFavourite}
          onLoadFromHistory={loadFromHistory}
          onRemove={handleRemove}
        />
      )}

      {/* Customize drawer */}
      {showCustomize && (
        <Suspense fallback={null}>
          <CustomizeDrawer
            focus={focus}
            type={type}
            targetTime={targetTime}
            selectedEquipment={selectedEquipment}
            emomMode={emomMode}
            emomInterval={emomInterval}
            emomTotal={emomTotal}
            formatOptions={formatOptions}
            onChangeFormatOptions={handleChangeFormatOptions}
            userPrefs={userPrefsState}
            overloadOn={overloadOn}
            bookendOn={bookendOn}
            shareStatus={setupLinkStatus}
            onChangeFocus={handleChangeFocus}
            onChangeType={handleChangeType}
            onChangeTargetTime={handleChangeTargetTime}
            onChangeEmomMode={handleChangeEmomMode}
            onChangeEmomInterval={handleChangeEmomInterval}
            onChangeEmomTotal={handleChangeEmomTotal}
            onApplyPreset={applyPreset}
            onToggleEquipment={handleToggleEquipment}
            onSetIntensityTier={(tier) => {
              handleSetIntensityTier(tier)
              setWorkout(null)
            }}
            onToggleInjury={(flag) => {
              handleToggleInjury(flag)
              setWorkout(null)
            }}
            onChangeOverload={(on) => {
              setOverloadOn(on)
              setWorkout(null)
            }}
            onChangeBookend={setBookendOn}
            onCopySetupLink={copySetupLink}
          />
        </Suspense>
      )}
      {showCustomize && (
        <div className="sticky bottom-0 z-10 -mx-4 border-t-2 border-ink bg-bone px-4 py-3 dark:border-bone dark:bg-ink-2 sm:-mx-6 sm:px-6">
          {generateButton}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-none bg-danger/10 p-4 text-danger-text dark:bg-danger/50 dark:text-danger"
        >
          {error}
        </div>
      )}

      {isLoading && (
        <div className="mt-4 space-y-3 rounded-none bg-bone-2 p-4 dark:bg-ink-2">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-5 w-1/2" />
          <span className="sr-only">Generating workout…</span>
        </div>
      )}

      {!isLoading && workout && seed !== null && seed === staleLinkSeed && (
        <p
          role="status"
          className="mt-4 border-l-4 border-ink bg-surface-2 p-3 text-sm text-fg dark:border-lime dark:bg-ink"
        >
          This link was made with an older exercise list. The workout below is rebuilt from the same
          seed and may differ from the one that was shared.
        </p>
      )}

      {completion && (
        <WorkoutCompleteCard
          stats={completion.stats}
          difficulty={{ generatorId: 'workout-generator', seed, sourceUrl: feedbackSourceUrl }}
        >
          {completion.saved}
          {!isFeedbackEnabled() && ' How hard did it feel? Log it below.'}
        </WorkoutCompleteCard>
      )}

      {!isLoading && workout && (
        <WorkoutDisplay
          workout={workout}
          type={type}
          focus={focus}
          targetTime={targetTime}
          bookendOn={bookendOn}
          history={history}
          lockedIndices={lockedIndices}
          userPrefs={userPrefsState}
          currentEntryId={currentEntryId}
          rpeValues={rpeValues}
          rpeStatus={rpeStatus}
          seed={seed}
          shareUrl={feedbackSourceUrl}
          share={share}
          containerRef={resultRef}

          onToggleFavoriteExercise={handleToggleFavoriteExercise}
          onToggleBannedExercise={handleToggleBannedExercise}
          onTogglePin={togglePin}
          onReplaceMovement={handleReplaceMovement}
          onChangeRpe={setRpeValues}
          onSaveRpe={handleSaveRpe}
          onStartRunner={() => {
            setCompletion(null)
            setRunnerOpen(true)
          }}
          renderIcon={(iconName) => <IconComponent iconName={iconName} />}
        />
      )}

      {workout && runnerOpen && (
        <Suspense fallback={null}>
          <ActiveWorkoutRunner
            isOpen={runnerOpen}
            onClose={() => setRunnerOpen(false)}
            onComplete={(elapsedSeconds) => {
              const saved =
                !!currentEntryId && markEntryCompleted(currentEntryId, Date.now(), { repeat: true })
              if (saved) setHistory(loadHistory())
              else recordSession()
              setCompletion({
                stats: [
                  ['Time', formatElapsed(elapsedSeconds)],
                  ['Rounds', workout.rounds > 0 ? String(workout.rounds) : '—'],
                  ['Movements', String(workout.movements.length)],
                ],
                saved: saved ? 'Saved to your history.' : 'Counted towards your streak.',
              })
            }}
            workout={workout}
            type={type}
            targetTime={targetTime}
          />
        </Suspense>
      )}
    </div>
  )
}

export default WorkoutGenerator
