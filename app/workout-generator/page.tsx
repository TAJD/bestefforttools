import React from 'react'
import WorkoutGenerator from '@/components/WorkoutGenerator'
import { WorkoutTutorial } from '@/components/WorkoutTutorial'
import { TutorialLauncher } from '@/components/InteractiveTutorial'
import { PageTitle } from '@/components/ui/page-title'
import { seoConfigs } from '@/lib/seoConfigs'
import { softwareApplicationStructuredData } from '@/lib/structuredData'
import config from '@/config'

export const metadata = seoConfigs.workouts

const structuredData = softwareApplicationStructuredData({
  name: 'Free Workout Generator',
  description:
    'Generate custom CrossFit and functional fitness workouts instantly. Customize by focus, time, equipment, and workout type.',
  url: `${config.appUrl}/workout-generator`,
  category: 'Workout Planning',
})

export default function WorkoutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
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
