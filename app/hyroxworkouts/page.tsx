import React from 'react'

import { PageTitle } from '@/components/ui/page-title'
import config from '@/config'
import { getSEOTags } from '@/lib/seo'
import HyroxWorkoutGenerator from '@/components/HyroxWorkoutGenerator'

export const metadata = getSEOTags({
  title: 'Hyrox Workout Generator',
  description: 'Generate workouts, WODs and warm ups.',
  openGraph: {
    url: config.appUrl,
  },
  canonicalUrlRelative: '/timer',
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
  ],
})

export default function WorkoutPage() {
  return (
    <>
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
        <PageTitle title="Hyrox Workout Generator" />
        <HyroxWorkoutGenerator />
      </div>
    </>
  )
}
