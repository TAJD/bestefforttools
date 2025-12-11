'use client'

import React, { useState } from 'react'
import { ChevronDown, Play, Target, Timer, Dumbbell } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { AnimateHeight, motion } from '@/components/animations'

const quickStartSteps = [
  {
    icon: Target,
    title: 'Choose Your Focus',
    description: 'Select muscle groups or training style',
    example: 'Full Body for compound movements',
  },
  {
    icon: Play,
    title: 'Pick Workout Type',
    description: 'WOD, Warm-up, Finisher, or Strength',
    example: 'WOD for high-intensity training',
  },
  {
    icon: Timer,
    title: 'Set Time',
    description: 'Choose workout duration',
    example: '20 minutes for a quick session',
  },
  {
    icon: Dumbbell,
    title: 'Select Equipment',
    description: 'Check what you have available',
    example: 'Bodyweight only or full gym',
  },
]

export const QuickStartGuide: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <Card className="mb-8 border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg text-green-900 dark:text-green-100">
              Quick Start Guide
            </CardTitle>
            <CardDescription className="text-green-700 dark:text-green-300">
              New here? Get started in 4 simple steps
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-green-700 dark:text-green-300"
          >
            <motion.div
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="h-4 w-4" />
            </motion.div>
          </Button>
        </div>
      </CardHeader>
      <AnimateHeight isOpen={isExpanded}>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            {quickStartSteps.map((step, index) => (
              <div
                key={index}
                className="flex items-start gap-3 rounded-lg bg-green-100 p-3 dark:bg-green-900"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-white">
                  <step.icon className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-green-900 dark:text-green-100">{step.title}</h4>
                  <p className="text-sm text-green-700 dark:text-green-300">{step.description}</p>
                  <p className="mt-1 text-xs text-green-600 dark:text-green-400">
                    e.g., {step.example}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link href="/workout-generator">
              <Button className="bg-green-600 text-white hover:bg-green-700">
                <Play className="mr-2 h-4 w-4" />
                Start Creating Workouts
              </Button>
            </Link>
          </div>
        </CardContent>
      </AnimateHeight>
    </Card>
  )
}
