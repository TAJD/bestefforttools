'use client'

import React, { Suspense, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { PageTitle } from '@/components/ui/page-title'
import { HyroxTransitionModal } from '@/components/HyroxTransitionModal'
import { HyroxGenericModal } from '@/components/HyroxGenericModal'
import { HyroxWodModal } from '@/components/HyroxWodModal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { QuickStartGuide } from '@/components/QuickStartGuide'
import {
  ArrowRight,
  Zap,
  Settings,
  Dumbbell,
  ListChecks,
  SlidersHorizontal,
  Play,
} from 'lucide-react'
import { decodeWodSetup, hasWodSetupParams } from '@/lib/hyroxWodSetupLink'
import { decodeTransitionSetup, hasTransitionSetupParams } from '@/lib/hyroxTransitionShareLink'
import { decodeGenericSetup, hasGenericSetupParams } from '@/lib/hyroxGenericShareLink'

function HyroxWorkoutPageInner() {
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
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-4xl">
        <PageTitle title="HYROX Workout Generator" />

        <div className="rounded-none border border-ink bg-bone p-5 dark:border-bone dark:bg-ink-2/50">
          <p className="text-sm leading-relaxed text-fg">
            Iron Volume&apos;s HYROX workout generator builds race-specific training sessions for
            every stage of your prep. Whether you&apos;re drilling the exact transition sequence of
            a real race, mixing stations for general conditioning, or running a format-based WOD,
            the generator gives you a structured session in seconds — no spreadsheet, no programming
            experience needed.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-fg">
            Three modes cover the full prep spectrum. <strong>Transition Workouts</strong> simulate
            the race order: choose a focal station and the generator builds a sequence with the
            adjacent stations and a running interval that mirrors what happens on race day.{' '}
            <strong>Generic Workouts</strong> let you select any combination of HYROX stations
            scaled to the equipment you have — useful on weeks when you want station fitness without
            the cognitive load of simulating a race. <strong>WOD Mode</strong> pairs two to four
            stations with a classic training format — AMRAP, EMOM, 21-15-9, or intervals — for
            discipline-specific conditioning.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-fg">
            The race-distance percentage slider scales all volumes to 25%, 50%, 75%, or 100% of race
            distance, making it straightforward to periodize intensity across a training cycle
            without manually adjusting every rep count. Whether you&apos;re eight weeks out building
            base or in peak week, Iron Volume&apos;s HYROX WOD generator has a session ready.
          </p>
        </div>

        <QuickStartGuide
          eyebrow="/ How This Works"
          title="How This Works"
          subtitle="Three steps from picking a mode to a finished session."
          headingLevel="h2"
          storageKey="hyrox-quick-start-dismissed"
          showCta={false}
          steps={[
            {
              icon: ListChecks,
              title: 'Pick a mode',
              description: 'Match the tool to your goal — not sure? Start with Generic.',
            },
            {
              icon: SlidersHorizontal,
              title: 'Configure it',
              description: 'Set stations, equipment, and race-distance percentage in the modal.',
            },
            {
              icon: Play,
              title: 'Generate & go',
              description: 'Get your session instantly and run it — no setup required.',
            },
          ]}
        />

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

        <div className="text-center text-sm text-fg-muted">
          <p>
            Choose your training style: race transitions, custom combinations, or format-driven WODs
            for discipline practice.
          </p>
        </div>

        <section aria-labelledby="hyrox-faq-heading" className="space-y-3">
          <h2 id="hyrox-faq-heading" className="text-xl font-semibold text-fg dark:text-bone">
            Frequently Asked Questions
          </h2>
          <div className="space-y-2">
            <details className="rounded-none border border-ink dark:border-bone">
              <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-fg dark:text-bone">
                What is a HYROX WOD?
              </summary>
              <div className="border-t border-ink/20 px-4 py-3 text-sm text-fg dark:border-bone/20 dark:text-fg-muted">
                A HYROX WOD (workout of the day) is a training session built around the eight
                official HYROX stations — ski erg, sled push, sled pull, burpee broad jumps, rowing,
                farmers carry, sandbag lunges, and wall balls — combined with running. Unlike
                generic conditioning workouts, a HYROX WOD is designed to mimic or reinforce the
                demands of race day: repeated transitions between high-intensity running and heavy
                functional work.
              </div>
            </details>
            <details className="rounded-none border border-ink dark:border-bone">
              <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-fg dark:text-bone">
                What is the difference between Transition and Generic mode?
              </summary>
              <div className="border-t border-ink/20 px-4 py-3 text-sm text-fg dark:border-bone/20 dark:text-fg-muted">
                Transition mode builds a mini race simulation: pick one focal station and the
                generator constructs a sequence with the adjacent stations from the race order plus
                a running interval, replicating how those movements feel in sequence on race day.
                Generic mode lets you mix any stations with the equipment you have, which is better
                for variety training and station conditioning without the cognitive overhead of race
                simulation.
              </div>
            </details>
            <details className="rounded-none border border-ink dark:border-bone">
              <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-fg dark:text-bone">
                How does the race-distance percentage slider work?
              </summary>
              <div className="border-t border-ink/20 px-4 py-3 text-sm text-fg dark:border-bone/20 dark:text-fg-muted">
                The slider scales all rep counts and run distances to a fraction of official race
                volumes — 25%, 50%, 75%, or 100%. Use 25–50% for mid-week accessory sessions and
                early-cycle training; 75–100% for specific prep weeks or peak testing. This makes
                periodizing across a full HYROX training cycle straightforward without manually
                recalculating every station&apos;s volume.
              </div>
            </details>
            <details className="rounded-none border border-ink dark:border-bone">
              <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-fg dark:text-bone">
                What equipment do I need for HYROX training?
              </summary>
              <div className="border-t border-ink/20 px-4 py-3 text-sm text-fg dark:border-bone/20 dark:text-fg-muted">
                In Generic mode, tick the equipment boxes to match what your gym has; the generator
                only selects stations whose required equipment you can actually hit. If your gym
                lacks a sled, untick it and the generator works around it. Transition mode requires
                whatever equipment the stations in your chosen transition sequence use.
              </div>
            </details>
            <details className="rounded-none border border-ink dark:border-bone">
              <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-fg dark:text-bone">
                Can I share a HYROX workout with my training partner?
              </summary>
              <div className="border-t border-ink/20 px-4 py-3 text-sm text-fg dark:border-bone/20 dark:text-fg-muted">
                Yes. Every generated workout can be shared as a link that encodes your settings —
                station selection, percentage, equipment, and random seed — so your training partner
                opens the same workout in their browser. Useful for remote training partners or for
                logging a specific session to repeat in future weeks.
              </div>
            </details>
          </div>
        </section>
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

export default function WorkoutPage() {
  return (
    <Suspense fallback={null}>
      <HyroxWorkoutPageInner />
    </Suspense>
  )
}
