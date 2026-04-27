import React from 'react'
import WorkoutGenerator from '@/components/WorkoutGenerator'
import { WorkoutTutorial } from '@/components/WorkoutTutorial'
import { TutorialLauncher } from '@/components/TutorialLauncher'
import { PageTitle } from '@/components/ui/page-title'
import { seoConfigs } from '@/lib/seoConfigs'
import { howToStructuredData, softwareApplicationStructuredData } from '@/lib/structuredData'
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
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
        <PageTitle title="Workout Generator" />
        <WorkoutTutorial />
        <TutorialLauncher />
        <WorkoutGenerator />
      </div>
    </>
  )
}
