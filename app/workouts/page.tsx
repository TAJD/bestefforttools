import React from 'react'
import WorkoutGenerator from '@/components/WorkoutGenerator'
import { WorkoutTutorial } from '@/components/WorkoutTutorial'
import { TutorialLauncher } from '@/components/InteractiveTutorial'
import { PageTitle } from '@/components/ui/page-title'
import config from '@/config'
import { getSEOTags } from '@/lib/seo'

export const metadata = getSEOTags({
  title: 'Workouts',
  description: 'Generate workouts, WODs and warm ups.',
  openGraph: {
    url: config.appUrl + '/workouts',
  },
  canonicalUrlRelative: '/workouts',
  keywords: [
    'workout',
    'wod',
    'warm up',
    'workout generator',
    'WOD generator',
    'Warm up generator',
    'Workout',
    'WOD',
    'Warm up',
    'Warm up generator',
    'Tactical warm up generator',
    'HIIT workout',
    'Crossfit',
    'Crossfit workout',
    'Crossfit WOD',
    'Crossfit warm up',
    'Crossfit workout generator',
    'Crossfit WOD generator',
    'Crossfit warm up generator',
    'Generate warm up',
    'Generate workout',
    'Generate WOD',
    'Create workout',
    'Create WOD',
    'Free WOD generator',
    'Free workout generator',
    'Free warm up generator',
    'Workout generator',
    'Free workouts',
  ],
})

export default function WorkoutPage() {
  return (
    <>
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
        <PageTitle title="Workout Generator" />
        <WorkoutTutorial />
        <TutorialLauncher />
        <WorkoutGenerator />
      </div>
    </>
  )
}
