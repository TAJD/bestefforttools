import React from 'react'

import { PageTitle } from '@/components/ui/page-title'
import config from '@/config'
import { getSEOTags } from '@/lib/seo'
import HyroxWorkoutGenerator from '@/components/HyroxWorkoutGenerator'

export const metadata = getSEOTags({
  title: 'Hyrox Workout Generator',
  description: 'Generate Hyrox workouts quickly and easily.',
  openGraph: {
    url: config.appUrl + '/hyroxworkouts',
  },
  canonicalUrlRelative: '/hyroxworkouts',
  keywords: [
    'HYROX',
    'HYROX workout',
    'HYROX training',
    'HYROX competition',
    'HYROX WOD',
    'HYROX preparation',
    'HYROX generator',
    'Functional fitness',
    'Endurance workout',
    'Sled push',
    'Sled pull',
    'Farmers carry',
    'Sandbag lunges',
    'Rowing workout',
    'SkiErg workout',
    'Wall balls',
    'Burpees',
    'Race preparation',
    'Indoor workout',
    'Functional training',
    'HIIT workout',
    'Endurance race',
    'Competition prep',
    'Athletic workout',
    'Fitness challenge',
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
