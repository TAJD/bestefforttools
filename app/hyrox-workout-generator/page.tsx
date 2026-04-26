'use client'

import React, { useState } from 'react'
import { PageTitle } from '@/components/ui/page-title'
import { HyroxTransitionModal } from '@/components/HyroxTransitionModal'
import { HyroxGenericModal } from '@/components/HyroxGenericModal'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowRight, Zap, Settings } from 'lucide-react'

export default function WorkoutPage() {
  const [transitionModalOpen, setTransitionModalOpen] = useState(false)
  const [genericModalOpen, setGenericModalOpen] = useState(false)

  return (
    <>
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-4xl">
        <PageTitle title="HYROX Workout Generator" />

        <div className="grid gap-6 sm:grid-cols-2">
          <Card className="border-ink bg-surface-2 dark:border-bone dark:bg-ink-2">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Zap className="h-6 w-6 text-lime dark:text-lime" />
                <CardTitle className="text-xl text-fg dark:text-bone">
                  Transition Workouts
                </CardTitle>
              </div>
              <CardDescription className="text-fg dark:text-fg-muted">
                Focus on specific HYROX exercise transitions with adjacent movements for race
                preparation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="mb-4 space-y-1 text-sm text-fg dark:text-fg-muted">
                <li>• Select a primary HYROX exercise</li>
                <li>• Train with previous/next exercises</li>
                <li>• Adjust race distance percentage</li>
                <li>• Perfect for competition prep</li>
              </ul>
              <Button
                onClick={() => setTransitionModalOpen(true)}
                className="w-full bg-ink text-bone hover:bg-ink"
              >
                Create Transition Workout
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>

          <Card className="border-ink bg-surface-2 dark:border-ink dark:bg-ink-2">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Settings className="h-6 w-6 text-ink dark:text-fg-muted" />
                <CardTitle className="text-xl text-fg dark:text-fg">Generic Workouts</CardTitle>
              </div>
              <CardDescription className="text-fg dark:text-fg-muted">
                Customize your training with any combination of HYROX exercises and equipment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="mb-4 space-y-1 text-sm text-fg dark:text-fg-muted">
                <li>• Choose number of exercises</li>
                <li>• Select available equipment</li>
                <li>• Mix any HYROX movements</li>
                <li>• Perfect for general training</li>
              </ul>
              <Button
                onClick={() => setGenericModalOpen(true)}
                className="w-full bg-lime text-bone hover:bg-lime/80"
              >
                Create Generic Workout
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="text-center text-sm text-fg-muted">
          <p>
            Choose your training style: specific transitions for race prep or custom combinations
            for variety
          </p>
        </div>
      </div>

      <HyroxTransitionModal
        isOpen={transitionModalOpen}
        onClose={() => setTransitionModalOpen(false)}
      />

      <HyroxGenericModal isOpen={genericModalOpen} onClose={() => setGenericModalOpen(false)} />
    </>
  )
}
