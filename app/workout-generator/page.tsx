import React from 'react'
import WorkoutGenerator from '@/components/WorkoutGenerator'
import { WorkoutTutorial } from '@/components/WorkoutTutorial'
import { TutorialLauncher } from '@/components/TutorialLauncher'
import { PageTitle } from '@/components/ui/page-title'
import { seoConfigs } from '@/lib/seoConfigs'
import {
  howToStructuredData,
  softwareApplicationStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'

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

const wodFaqs = [
  {
    question: 'What is a WOD generator?',
    answer:
      "A WOD generator (workout of the day generator) creates a randomized but structured training session from a predefined exercise library. Iron Volume's free WOD generator selects movements based on your focus, equipment, and chosen format, then assigns rep counts or time domains calibrated to your target duration.",
  },
  {
    question: 'Can I use this as a CrossFit warm-up generator?',
    answer:
      'Yes. Set the time cap to 5–10 minutes, select Upper or Lower focus, and choose the Bodyweight preset. The generator produces a joint-priming movement sequence at low enough volume to activate the right muscle groups without accumulating fatigue before your main session. Re-roll until you get the movement mix you want.',
  },
  {
    question: 'What workout formats are supported?',
    answer:
      'The generator supports couplet (two movements, AMRAP style), triplet (three movements), 21-15-9 ladders, EMOM (every minute on the minute), and total-reps challenges. Each format produces a different training stimulus — couplets favour engine work, 21-15-9 suits strength-to-conditioning transitions, and EMOMs are best for pacing practice.',
  },
  {
    question: 'Does the generator support endurance WODs?',
    answer:
      'Yes. Endurance WODs in Iron Volume combine running or rowing intervals with weighted functional movements to produce longer-duration conditioning sessions. Set a longer time cap and select movements that mix monostructural cardio with loaded exercises to get a session that trains aerobic capacity alongside strength.',
  },
  {
    question: 'Can I save or share my workout?',
    answer:
      'Yes. Generated workouts can be shared as text or as an image via the share menu. Your workout history is saved locally in your browser, and the home screen shows your last session alongside a streak counter. Share a link to send the exact workout — including the random seed — to a training partner so they can replicate the session.',
  },
]

const faqData = faqStructuredData(wodFaqs)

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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
      />
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
        <PageTitle title="Free WOD Generator" />

        <div className="rounded-none border border-ink bg-bone p-5 dark:border-bone dark:bg-ink-2/50">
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

        <WorkoutTutorial />
        <TutorialLauncher />
        <WorkoutGenerator />

        <section aria-labelledby="wod-faq-heading" className="space-y-3">
          <h2 id="wod-faq-heading" className="text-xl font-semibold text-fg dark:text-bone">
            Frequently Asked Questions
          </h2>
          <div className="space-y-2">
            {wodFaqs.map((faq, i) => (
              <details key={i} className="rounded-none border border-ink dark:border-bone">
                <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-fg dark:text-bone">
                  {faq.question}
                </summary>
                <div className="border-t border-ink/20 px-4 py-3 text-sm text-fg dark:border-bone/20 dark:text-fg-muted">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
