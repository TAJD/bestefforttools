import React from 'react'
import WorkoutGenerator from '@/components/WorkoutGenerator'
import { WorkoutTutorial } from '@/components/WorkoutTutorial'
import { TutorialLauncher } from '@/components/TutorialLauncher'
import { PageTitle } from '@/components/ui/page-title'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { FaqSection } from '@/components/FaqSection'
import { seoConfigs } from '@/lib/seoConfigs'
import {
  howToStructuredData,
  softwareApplicationStructuredData,
  breadcrumbStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'
import { WOD_FAQS } from './faqs'

export const metadata = seoConfigs.workouts

const structuredData = softwareApplicationStructuredData({
  name: 'Free Workout Generator',
  description:
    'Generate custom CrossFit and functional fitness workouts instantly. Customize by focus, time, equipment, and workout type.',
  url: `${config.appUrl}/workout-generator`,
  category: 'Workout Planning',
})

const howToData = howToStructuredData({
  name: 'How to Generate a Custom Workout',
  description:
    'Build a randomized but balanced WOD in under a minute by setting focus, workout type, time cap, and the equipment you actually have.',
  totalTime: 'PT1M',
  steps: [
    {
      name: 'Pick a focus',
      text: 'Choose Total Body, Lower, or Upper. Focus drives which exercises are eligible — Lower bias for posterior-chain dominant moves, Upper for pulls/pushes, Total for a balanced mix.',
    },
    {
      name: 'Choose a workout type',
      text: 'Couplet (2 movements), Triplet (3), 21-15-9, Total Reps, or EMOM. Each type produces a different stimulus — pick based on what you want today: density (EMOM), volume (Total Reps), or classic AMRAP (Couplet/Triplet).',
    },
    {
      name: 'Set a time target',
      text: 'Use the slider to choose a target duration. The generator solves for movements and rep counts that should land near your target — longer targets give the engine more room to balance the workout.',
    },
    {
      name: 'Pick an equipment preset',
      text: 'Bodyweight, Travel, Home, Gym, or All. The list filters to exercises that actually use what you have — no kettlebell snatches when you only have a yoga mat.',
    },
    {
      name: 'Generate and read the result',
      text: 'Tap Generate. Each line is a movement with its rep or time prescription. Re-roll until the workout feels right, then start training, save it to history, or share it as text or an image.',
    },
  ],
})

const faqData = faqStructuredData(WOD_FAQS)

const breadcrumbData = breadcrumbStructuredData([
  { name: 'Home', url: config.appUrl },
  { name: 'Workout Generator', url: `${config.appUrl}/workout-generator` },
])

export default function WorkoutPage() {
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
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
        <Breadcrumbs items={[{ label: 'Workout Generator', href: '/workout-generator' }]} />

        <PageTitle title="Free WOD Generator" />

        <WorkoutTutorial />
        <TutorialLauncher />
        <div data-testid="tool">
          <WorkoutGenerator />
        </div>

        <div
          data-testid="seo-copy"
          className="rounded-none border border-ink bg-bone p-5 dark:border-bone dark:bg-ink-2/50"
        >
          <p className="text-sm leading-relaxed text-fg">
            Iron Volume&apos;s free WOD generator builds balanced, randomized workouts from a
            library of 100+ functional fitness exercises in under a minute. No programming
            experience needed — set your focus, pick your available equipment, choose a time cap,
            and the engine handles the rest.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-fg">
            Four equipment presets — Bodyweight, Travel, Home, and Gym — filter the exercise pool to
            what you actually have access to. The CrossFit WOD generator supports couplets,
            triplets, 21-15-9 ladders, EMOM blocks, and total-rep challenges, as well as endurance
            WODs that mix running and rowing intervals with weighted movements for longer-duration
            conditioning. Need a CrossFit warm-up generator instead? Keep the time cap short, set
            focus to upper or lower body, and use the Bodyweight preset for a joint-prep sequence
            that won&apos;t wreck you before the main session.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-fg">
            Every result is shareable via text or image, and the workout history tile on the home
            screen lets you track what you&apos;ve done and spot training gaps over time. Re-roll as
            many times as you like until the stimulus matches your goal for the session. Whether you
            want a 10-minute finisher or a 45-minute endurance WOD, Iron Volume&apos;s free workout
            generator produces a fresh, well-balanced session every time.
          </p>
        </div>

        <FaqSection faqs={WOD_FAQS} headingId="wod-faq-heading" />
      </div>
    </>
  )
}
