import React from 'react'
import WorkoutGenerator from '@/components/WorkoutGenerator'
import { WorkoutTutorial } from '@/components/WorkoutTutorial'
import { TutorialLauncher } from '@/components/InteractiveTutorial'
import { PageTitle } from '@/components/ui/page-title'
import { seoConfigs } from '@/lib/seoConfigs'

export const metadata = seoConfigs.workouts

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
