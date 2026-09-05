import { useEffect, useRef, useState } from 'react'
import { PageTitle } from '@/components/ui/page-title'
import { Link } from '@/components/Link'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { DailyHyroxWod } from '../components/DailyHyroxWod'
import { HyroxTransitionModal } from '@/components/HyroxTransitionModal'
import { HyroxGenericModal } from '@/components/HyroxGenericModal'
import { HyroxWodModal } from '@/components/HyroxWodModal'
import { FaqSection } from '@/components/FaqSection'
import { getDailyWodByDate, listDailyWodDates } from '@/lib/dailyWodArchive'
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
import { softwareApplicationStructuredData, faqStructuredData } from '@/lib/structuredData'
import config from '@/config'
import { HYROX_GENERATOR_FAQS } from './hyroxGeneratorFaqs'
import { HyroxQuickStart } from './HyroxQuickStart'

const structuredData = softwareApplicationStructuredData({
  name: 'HYROX Workout Generator',
  description:
    'Free HYROX workout generator for transition drills, generic station conditioning, and WOD-format sessions.',
  url: `${config.appUrl}/hyrox-workout-generator`,
  category: 'HYROX Training',
})
const faqData = faqStructuredData(HYROX_GENERATOR_FAQS)

export function HyroxWorkoutGenerator() {
  const daily = getDailyWodByDate(listDailyWodDates()[0])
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
      />
      <main>
        <nav>
          <Link href="/">Home</Link>
        </nav>
        <Breadcrumbs
          items={[{ label: 'HYROX Workout Generator', href: '/hyrox-workout-generator' }]}
        />
        <PageTitle title="HYROX Workout Generator" />

        <HyroxQuickStart />

        <DailyHyroxWod daily={daily} />

        <section>
          <h2>Transition Workouts</h2>
          <p>
            Focus on specific HYROX exercise transitions with adjacent movements for race
            preparation.
          </p>
          <button ref={transitionTriggerRef} onClick={() => setTransitionModalOpen(true)}>
            Create Transition Workout
          </button>
        </section>

        <section>
          <h2>Generic Workouts</h2>
          <p>Customize your training with any combination of HYROX exercises and equipment.</p>
          <button ref={genericTriggerRef} onClick={() => setGenericModalOpen(true)}>
            Create Generic Workout
          </button>
        </section>

        <section>
          <h2>WOD Mode</h2>
          <p>Pair 2–4 HYROX stations and pick a format — AMRAP, EMOM, 21-15-9, or intervals.</p>
          <button ref={wodTriggerRef} onClick={() => setWodModalOpen(true)}>
            Create WOD
          </button>
        </section>

        <p>
          Choose your training style: race transitions, custom combinations, or format-driven WODs
          for discipline practice.
        </p>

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
            The race-distance percentage slider scales all volumes to 25%, 50%, 75%, or 100% of race
            distance, making it straightforward to periodize intensity across a training cycle
            without manually adjusting every rep count. Whether you&apos;re eight weeks out building
            base or in peak week, Iron Volume&apos;s HYROX WOD generator has a session ready.
          </p>
        </section>

        <FaqSection faqs={HYROX_GENERATOR_FAQS} headingId="hyrox-generator-faq-heading" />
      </main>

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
