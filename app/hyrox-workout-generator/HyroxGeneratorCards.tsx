'use client'

import React, { useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { HyroxTransitionModal } from '@/components/HyroxTransitionModal'
import { HyroxGenericModal } from '@/components/HyroxGenericModal'
import { HyroxWodModal } from '@/components/HyroxWodModal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowRight, Zap, Settings, Dumbbell } from 'lucide-react'
import { decodeWodSetup, hasWodSetupParams } from '@/lib/hyroxWodSetupLink'
import { decodeTransitionSetup, hasTransitionSetupParams } from '@/lib/hyroxTransitionShareLink'
import { decodeGenericSetup, hasGenericSetupParams } from '@/lib/hyroxGenericShareLink'

export function HyroxGeneratorCards() {
  const searchParams = useSearchParams()
  const params = React.useMemo(
    () => new URLSearchParams(searchParams?.toString() ?? ''),
    [searchParams]
  )
  const decodedWod = React.useMemo(
    () => (hasWodSetupParams(params) ? decodeWodSetup(params) : null),
    [params]
  )
  const decodedTransition = React.useMemo(
    () => (hasTransitionSetupParams(params) ? decodeTransitionSetup(params) : null),
    [params]
  )
  const decodedGeneric = React.useMemo(
    () => (hasGenericSetupParams(params) ? decodeGenericSetup(params) : null),
    [params]
  )

  const [transitionModalOpen, setTransitionModalOpen] = useState(() => Boolean(decodedTransition))
  const [genericModalOpen, setGenericModalOpen] = useState(() => Boolean(decodedGeneric))
  const [wodModalOpen, setWodModalOpen] = useState(() => Boolean(decodedWod))

  const transitionTriggerRef = useRef<HTMLButtonElement>(null)
  const genericTriggerRef = useRef<HTMLButtonElement>(null)
  const wodTriggerRef = useRef<HTMLButtonElement>(null)

  return (
    <>
      <div className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="border-ink bg-surface-2 dark:border-bone dark:bg-ink-2">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Zap className="h-6 w-6 text-lime dark:text-lime" aria-hidden="true" />
                <CardTitle className="text-xl text-fg dark:text-bone">
                  Transition Workouts
                </CardTitle>
              </div>
              <CardDescription className="text-fg dark:text-fg-muted">
                Focus on specific HYROX exercise transitions with adjacent movements for race
                preparation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-3 text-sm italic text-fg-muted">
                When to use: practice running between stations like race day.
              </p>
              <ul className="mb-4 space-y-1 text-sm text-fg dark:text-fg-muted">
                <li>• Select a primary HYROX exercise</li>
                <li>• Train with previous/next exercises</li>
                <li>• Adjust race distance percentage</li>
                <li>• Perfect for competition prep</li>
              </ul>
              <Button
                ref={transitionTriggerRef}
                onClick={() => setTransitionModalOpen(true)}
                className="h-auto min-h-10 w-full whitespace-normal bg-ink py-2 text-center leading-tight text-bone hover:bg-ink"
              >
                Create Transition Workout
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Button>
            </CardContent>
          </Card>

          <Card className="border-2 border-lime bg-surface-2 dark:bg-ink-2">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Settings className="h-6 w-6 text-ink dark:text-fg-muted" aria-hidden="true" />
                  <CardTitle className="text-xl text-fg dark:text-fg">Generic Workouts</CardTitle>
                </div>
                <Badge variant="accent">Start Here</Badge>
              </div>
              <CardDescription className="text-fg dark:text-fg-muted">
                Customize your training with any combination of HYROX exercises and equipment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-3 text-sm italic text-fg-muted">
                When to use: build a custom HYROX-style session from any stations.
              </p>
              <ul className="mb-4 space-y-1 text-sm text-fg dark:text-fg-muted">
                <li>• Choose number of exercises</li>
                <li>• Select available equipment</li>
                <li>• Mix any HYROX movements</li>
                <li>• Perfect for general training</li>
              </ul>
              <Button
                ref={genericTriggerRef}
                onClick={() => setGenericModalOpen(true)}
                className="h-auto min-h-10 w-full whitespace-normal bg-lime py-2 text-center leading-tight text-ink hover:bg-lime-dim-2"
              >
                Create Generic Workout
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Button>
            </CardContent>
          </Card>

          <Card className="border-ink bg-surface-2 dark:border-bone dark:bg-ink-2">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Dumbbell className="h-6 w-6 text-ink dark:text-fg-muted" aria-hidden="true" />
                <CardTitle className="text-xl text-fg dark:text-fg">WOD Mode</CardTitle>
              </div>
              <CardDescription className="text-fg dark:text-fg-muted">
                Pair 2–4 HYROX stations and pick a format — AMRAP, EMOM, 21-15-9, or intervals
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-3 text-sm italic text-fg-muted">
                When to use: run a ready-made HYROX workout of the day.
              </p>
              <ul className="mb-4 space-y-1 text-sm text-fg dark:text-fg-muted">
                <li>• Format-driven, not race-time-driven</li>
                <li>• AMRAP / EMOM / 21-15-9 / intervals</li>
                <li>• Pick the stations you want to drill</li>
                <li>• Perfect for discipline practice</li>
              </ul>
              <Button
                ref={wodTriggerRef}
                onClick={() => setWodModalOpen(true)}
                className="h-auto min-h-10 w-full whitespace-normal bg-ink py-2 text-center leading-tight text-bone hover:bg-ink/90"
              >
                Create WOD
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <HyroxTransitionModal
        isOpen={transitionModalOpen}
        onClose={() => setTransitionModalOpen(false)}
        initialExerciseId={decodedTransition?.exerciseId}
        initialTimeBoxValue={decodedTransition?.timeBoxValue}
        initialPercentageRaceDistance={decodedTransition?.percentageRaceDistance}
        initialIncludeRunning={decodedTransition?.includeRunning}
        initialSeed={decodedTransition?.seed}
        triggerRef={transitionTriggerRef}
      />

      <HyroxGenericModal
        isOpen={genericModalOpen}
        onClose={() => setGenericModalOpen(false)}
        initialTimeBoxValue={decodedGeneric?.timeBoxValue}
        initialExerciseCount={decodedGeneric?.exerciseCount}
        initialSelectedExerciseIds={decodedGeneric?.selectedExerciseIds}
        initialIncludeRunning={decodedGeneric?.includeRunning}
        initialSeed={decodedGeneric?.seed}
        triggerRef={genericTriggerRef}
      />

      <HyroxWodModal
        isOpen={wodModalOpen}
        onClose={() => setWodModalOpen(false)}
        initialFormat={decodedWod?.format}
        initialExerciseIds={decodedWod?.exerciseIds}
        initialDurationMinutes={decodedWod?.durationMinutes}
        initialIntervalSeconds={decodedWod?.intervalSeconds}
        initialWorkSeconds={decodedWod?.workSeconds}
        initialRestSeconds={decodedWod?.restSeconds}
        initialTotalRounds={decodedWod?.totalRounds}
        initialSeed={decodedWod?.seed}
        triggerRef={wodTriggerRef}
      />
    </>
  )
}
