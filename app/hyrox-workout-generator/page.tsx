import { Suspense } from 'react'
import { PageTitle } from '@/components/ui/page-title'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { DailyHyroxWod } from '@/components/DailyHyroxWod'
import { FaqSection } from '@/components/FaqSection'
import { Skeleton } from '@/components/ui/skeleton'
import { getDailyWodByDate } from '@/lib/dailyWodArchive'
import { todayDateKey } from '@/lib/dailyHyroxWod'
import { HyroxQuickStart } from './HyroxQuickStart'
import { HyroxGeneratorCards } from './HyroxGeneratorCards'
import { HYROX_GENERATOR_FAQS } from './faqs'

export const revalidate = 3600

function CardsSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <Skeleton className="h-72 rounded-none bg-surface-2 dark:bg-ink-2" />
      <Skeleton className="h-72 rounded-none bg-surface-2 dark:bg-ink-2" />
      <Skeleton className="h-72 rounded-none bg-surface-2 dark:bg-ink-2" />
    </div>
  )
}

export default function WorkoutPage() {
  const daily = getDailyWodByDate(todayDateKey())

  return (
    <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-4xl">
      <Breadcrumbs
        items={[{ label: 'HYROX Workout Generator', href: '/hyrox-workout-generator' }]}
      />

      <PageTitle title="HYROX Workout Generator" />

      <HyroxQuickStart />

      <DailyHyroxWod daily={daily} />

      <div data-testid="tool">
        <Suspense fallback={<CardsSkeleton />}>
          <HyroxGeneratorCards />
        </Suspense>
      </div>

      <div className="text-center text-sm text-fg-muted">
        <p>
          Choose your training style: race transitions, custom combinations, or format-driven WODs
          for discipline practice.
        </p>
      </div>

      <div
        data-testid="seo-copy"
        className="rounded-none border border-ink bg-bone p-5 dark:border-bone dark:bg-ink-2/50"
      >
        <p className="text-sm leading-relaxed text-fg">
          Iron Volume&apos;s HYROX workout generator builds race-specific training sessions for
          every stage of your prep. Whether you&apos;re drilling the exact transition sequence of a
          real race, mixing stations for general conditioning, or running a format-based WOD, the
          generator gives you a structured session in seconds — no spreadsheet, no programming
          experience needed.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-fg">
          Three modes cover the full prep spectrum. <strong>Transition Workouts</strong> simulate
          the race order: choose a focal station and the generator builds a sequence with the
          adjacent stations and a running interval that mirrors what happens on race day.{' '}
          <strong>Generic Workouts</strong> let you select any combination of HYROX stations scaled
          to the equipment you have — useful on weeks when you want station fitness without the
          cognitive load of simulating a race. <strong>WOD Mode</strong> pairs two to four stations
          with a classic training format — AMRAP, EMOM, 21-15-9, or intervals — for
          discipline-specific conditioning.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-fg">
          The race-distance percentage slider scales all volumes to 25%, 50%, 75%, or 100% of race
          distance, making it straightforward to periodize intensity across a training cycle without
          manually adjusting every rep count. Whether you&apos;re eight weeks out building base or
          in peak week, Iron Volume&apos;s HYROX WOD generator has a session ready.
        </p>
      </div>

      <FaqSection faqs={HYROX_GENERATOR_FAQS} headingId="hyrox-faq-heading" />
    </div>
  )
}
