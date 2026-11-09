import { useEffect, useRef, useState } from 'react'
import { PageTitle } from '@/components/ui/page-title'
import { Button } from '@/components/ui/button'
import { ToolPanel } from '@/components/ui/tool-panel'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { DailyHyroxWod } from '../components/DailyHyroxWod'
import { HyroxTransitionModal } from '@/components/HyroxTransitionModal'
import { HyroxGenericModal } from '@/components/HyroxGenericModal'
import { HyroxWodModal } from '@/components/HyroxWodModal'
import { FaqSection } from '@/components/FaqSection'
import { useCurrentDailyWod } from '@/lib/useCurrentDailyWod'
import { decodeWodSetup, hasWodSetupParams, type DecodedWodSetup } from '@/lib/hyroxWodSetupLink'
import {
  decodeTransitionSetup,
  hasTransitionSetupParams,
  type DecodedTransitionSetup,
} from '@/lib/hyroxTransitionShareLink'
import {
  decodeGenericSetup,
  hasGenericSetupParams,
  type DecodedGenericSetup,
} from '@/lib/hyroxGenericShareLink'
import {
  softwareApplicationStructuredData,
  howToStructuredData,
  breadcrumbStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'
import { HYROX_GENERATOR_FAQS } from './hyroxGeneratorFaqs'
import { HyroxQuickStart } from './HyroxQuickStart'
import { ToolPage } from '../components/ToolPage'

const structuredData = softwareApplicationStructuredData({
  name: 'HYROX Workout Generator',
  description:
    'Generate optimized HYROX training workouts with time-based algorithms. Practice transitions and build station endurance.',
  url: `${config.appUrl}/hyrox-workout-generator`,
  category: 'HYROX Training',
})
const howToData = howToStructuredData({
  name: 'How to Train HYROX Stations and Transitions',
  description:
    'Build HYROX-specific training sessions that target either race-day transitions or generic station combinations, scaled to a chosen race-distance percentage.',
  totalTime: 'PT45M',
  steps: [
    {
      name: 'Decide between Transition and Generic mode',
      text: 'Pick Transition Workouts to drill the actual race order — a chosen station and the movements either side of it. Pick Generic Workouts to mix any HYROX stations together for variety, when you want to train station-fitness without simulating the race.',
    },
    {
      name: 'Select your primary station',
      text: 'In Transition mode, choose the station you want to focus on (sled push, wall ball, burpee broad jumps, etc.). The generator pulls the adjacent stations and a running interval to mimic the race flow.',
    },
    {
      name: 'Set the race-distance percentage',
      text: 'Scale the prescribed reps and run distance to a percentage of the full race, from 10% to 150%. Lower percentages are right for early-week sessions; full race-distance is for peak-week simulations.',
    },
    {
      name: 'Pick your equipment in Generic mode',
      text: 'In Generic mode, tick the gear you actually have. The optimizer only selects HYROX stations whose required equipment you can hit — useful if your gym is short a sled or rower.',
    },
    {
      name: 'Run the workout and time your transitions',
      text: 'Treat each transition as part of the work, not rest. The generator outputs target splits per station, so you can compare your transitions to your steady-state station times and find where you actually lose time.',
    },
  ],
})
const breadcrumbData = breadcrumbStructuredData([
  { name: 'Home', url: config.appUrl },
  { name: 'HYROX Workout Generator', url: `${config.appUrl}/hyrox-workout-generator` },
])
const faqData = faqStructuredData(HYROX_GENERATOR_FAQS)

export function HyroxWorkoutGenerator() {
  const { daily, hasDatedPage } = useCurrentDailyWod()
  const [decodedTransition, setDecodedTransition] = useState<DecodedTransitionSetup | null>(null)
  const [decodedGeneric, setDecodedGeneric] = useState<DecodedGenericSetup | null>(null)
  const [decodedWod, setDecodedWod] = useState<DecodedWodSetup | null>(null)
  const [transitionModalOpen, setTransitionModalOpen] = useState(false)
  const [genericModalOpen, setGenericModalOpen] = useState(false)
  const [wodModalOpen, setWodModalOpen] = useState(false)

  const transitionTriggerRef = useRef<HTMLButtonElement>(null)
  const genericTriggerRef = useRef<HTMLButtonElement>(null)
  const wodTriggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    /* eslint-disable react-hooks/set-state-in-effect */
    const params = new URLSearchParams(window.location.search)
    if (hasTransitionSetupParams(params)) {
      setDecodedTransition(decodeTransitionSetup(params))
      setTransitionModalOpen(true)
    }
    if (hasGenericSetupParams(params)) {
      setDecodedGeneric(decodeGenericSetup(params))
      setGenericModalOpen(true)
    }
    if (hasWodSetupParams(params)) {
      setDecodedWod(decodeWodSetup(params))
      setWodModalOpen(true)
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
      />
      <ToolPage wide>
        <Breadcrumbs
          items={[{ label: 'HYROX Workout Generator', href: '/hyrox-workout-generator' }]}
        />
        <PageTitle
          eyebrow="HYROX · Generator"
          title="HYROX Workout Generator"
          description="Race transitions, custom station mixes, or format-driven WODs — pick a mode and get a session in seconds."
        />

        <div data-testid="tool">
          <ToolPanel title="Pick a mode">
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  title: 'Transition Workouts',
                  body: 'Drill one station with the stations either side of it, with optional running.',
                  cta: 'Create Transition Workout',
                  ref: transitionTriggerRef,
                  open: () => setTransitionModalOpen(true),
                },
                {
                  title: 'Generic Workouts',
                  body: 'Any combination of HYROX stations, scaled to your kit.',
                  cta: 'Create Generic Workout',
                  ref: genericTriggerRef,
                  open: () => setGenericModalOpen(true),
                },
                {
                  title: 'WOD Mode',
                  body: 'Pair 2–4 stations with AMRAP, EMOM, 21-15-9 or intervals.',
                  cta: 'Create WOD',
                  ref: wodTriggerRef,
                  open: () => setWodModalOpen(true),
                },
              ].map((mode) => (
                <div
                  key={mode.title}
                  className="flex flex-col border-2 border-ink bg-bone p-4 dark:border-bone dark:bg-ink"
                >
                  <h3 className="mb-1 text-base">{mode.title}</h3>
                  <p className="mb-4 flex-1 text-sm text-fg-muted">{mode.body}</p>
                  <Button
                    ref={mode.ref}
                    type="button"
                    onClick={mode.open}
                    className="h-auto min-h-[44px] w-full whitespace-normal py-2 text-center"
                  >
                    {mode.cta}
                  </Button>
                </div>
              ))}
            </div>
          </ToolPanel>
        </div>

        <DailyHyroxWod daily={daily} hasDatedPage={hasDatedPage} />

        <HyroxQuickStart />

        <section>
          <p>
            Iron Volume&apos;s HYROX workout generator builds race-specific training sessions for
            every stage of your prep. Whether you&apos;re drilling the exact transition sequence of
            a real race, mixing stations for general conditioning, or running a format-based WOD,
            the generator gives you a structured session in seconds — no spreadsheet, no programming
            experience needed.
          </p>
          <p>
            Three modes cover the full prep spectrum. <strong>Transition Workouts</strong> simulate
            the race order: choose a focal station and the generator builds a sequence with the
            adjacent stations and a running interval that mirrors what happens on race day.{' '}
            <strong>Generic Workouts</strong> let you select any combination of HYROX stations
            scaled to the equipment you have — useful on weeks when you want station fitness without
            the cognitive load of simulating a race. <strong>WOD Mode</strong> pairs two to four
            stations with a classic training format — AMRAP, EMOM, 21-15-9, or intervals — for
            discipline-specific conditioning.
          </p>
          <p>
            The race-distance percentage slider scales all volumes from 10% to 150% of race
            distance, making it straightforward to periodize intensity across a training cycle
            without manually adjusting every rep count. Whether you&apos;re eight weeks out building
            base or in peak week, Iron Volume&apos;s HYROX WOD generator has a session ready.
          </p>
        </section>

        <FaqSection faqs={HYROX_GENERATOR_FAQS} headingId="hyrox-generator-faq-heading" />
      </ToolPage>

      <HyroxTransitionModal
        key={decodedTransition ? 'shared' : 'default'}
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
        key={decodedGeneric ? 'shared' : 'default'}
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
        key={decodedWod ? 'shared' : 'default'}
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
