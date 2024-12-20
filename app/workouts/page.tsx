'use client'

import React from 'react'
import WorkoutGenerator from '@/components/WorkoutGenerator'
import Header from '@/components/Header'

export default function WorkoutPage() {
  return (
    <>
      <Header />
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
        <h1 className="text-light-white mb-8 rounded-lg border bg-gray-800 p-2 text-3xl font-bold shadow-md">
          Workout Generator
        </h1>
        <WorkoutGenerator />
      </div>
    </>
  )
}
