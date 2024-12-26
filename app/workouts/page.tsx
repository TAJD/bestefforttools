import React from 'react'
import WorkoutGenerator from '@/components/WorkoutGenerator'
import { PageTitle } from '@/components/ui/page-title'
import config from '@/config'
import { getSEOTags } from '@/lib/seo'

export const metadata = getSEOTags({
  title: 'Workouts',
  description: 'Generate workouts, WODs and warm ups.',
  openGraph: {
    url: config.appUrl,
  },
  canonicalUrlRelative: '/timer',
})

export default function WorkoutPage() {
  return (
    <>
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
        <PageTitle title="Workout Generator" />
        <WorkoutGenerator />
      </div>
    </>
  )
}
