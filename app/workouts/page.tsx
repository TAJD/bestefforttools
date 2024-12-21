'use client'

import React from 'react'
import WorkoutGenerator from '@/components/WorkoutGenerator'
import Header from '@/components/Header'
import { PageTitle } from '@/components/ui/page-title'

export default function WorkoutPage() {
  return (
    <>
      <Header />
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
        <PageTitle title="Workout Generator" />
        <WorkoutGenerator />
      </div>
    </>
  )
}
