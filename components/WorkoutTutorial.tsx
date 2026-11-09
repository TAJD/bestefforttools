'use client'

import React, { useState, useSyncExternalStore } from 'react'
import { ChevronDown, ChevronUp, HelpCircle, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { STORAGE_KEYS } from '@/lib/storageKeys'

const DISMISS_KEY = STORAGE_KEYS.workoutTutorialDismissed

function subscribeToDismissed(callback: () => void) {
  window.addEventListener('storage', callback)
  return () => window.removeEventListener('storage', callback)
}

function getDismissedSnapshot() {
  try {
    return localStorage.getItem(DISMISS_KEY) === 'true'
  } catch (error) {
    console.error('Error accessing localStorage:', error)
    return false
  }
}

// Server never has localStorage; matching this on first client render avoids
// a hydration mismatch (useSyncExternalStore reconciles the real value right
// after hydration without React treating it as a mismatch).
function getServerDismissedSnapshot() {
  return false
}

interface TutorialStep {
  id: string
  title: string
  description: string
  details: string[]
}

const tutorialSteps: TutorialStep[] = [
  {
    id: 'focus',
    title: 'Choose Your Focus',
    description: 'Select what muscle groups or training style you want to target',
    details: [
      'Upper Body: Chest, shoulders, arms, and back exercises',
      'Lower Body: Legs, glutes, and lower body power movements',
      'Full Body: Compound movements that work multiple muscle groups',
      'Cardio: High-intensity cardiovascular exercises',
    ],
  },
  {
    id: 'type',
    title: 'Select Workout Type',
    description: 'Choose the style and intensity of your workout',
    details: [
      'WOD (Workout of the Day): High-intensity structured workout',
      'Warm-up: Light exercises to prepare your body',
      'Finisher: Short, intense exercises to end your session',
      'Strength: Focus on building muscle and power',
    ],
  },
  {
    id: 'time',
    title: 'Set Target Time',
    description: 'Choose how long you want your workout to last',
    details: [
      'Short (10-15 min): Quick sessions for busy schedules',
      'Medium (20-30 min): Standard workout duration',
      'Long (45+ min): Extended training sessions',
    ],
  },
  {
    id: 'equipment',
    title: 'Select Equipment',
    description: 'Choose what equipment you have available',
    details: [
      'Check only the equipment you have access to',
      'The workout will be generated using only selected equipment',
      'More equipment options = more exercise variety',
    ],
  },
  {
    id: 'generate',
    title: 'Generate & Use',
    description: 'Create your workout and start training',
    details: [
      'Click "Generate Workout" to create your personalized routine',
      'Follow the exercises in order with specified reps/time',
      'Rest as needed between exercises',
      'Generate a new workout anytime for variety',
    ],
  },
]

export const WorkoutTutorial: React.FC<{ action?: React.ReactNode }> = ({ action }) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const persistedDismissed = useSyncExternalStore(
    subscribeToDismissed,
    getDismissedSnapshot,
    getServerDismissedSnapshot
  )
  // Lets "Show Tutorial" bring it back for this session without touching the
  // persisted flag; null means "defer to the persisted value".
  const [sessionOverride, setSessionOverride] = useState<boolean | null>(null)
  const isDismissed = sessionOverride ?? persistedDismissed

  const handleDismiss = () => {
    setSessionOverride(true)
    try {
      localStorage.setItem(DISMISS_KEY, 'true')
    } catch (error) {
      // Handle localStorage errors gracefully
      console.error('Error saving to localStorage:', error)
    }
  }

  const handleToggle = () => {
    setIsExpanded(!isExpanded)
  }

  if (isDismissed) {
    return (
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSessionOverride(false)}
          className="text-sm"
        >
          <HelpCircle className="mr-2 h-4 w-4" aria-hidden="true" />
          Show Tutorial
        </Button>
        {action}
      </div>
    )
  }

  return (
    <Card className="border-ink bg-surface-2 dark:border-bone dark:bg-ink-2">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-ink dark:text-lime" aria-hidden="true" />
            <CardTitle className="text-lg text-fg dark:text-bone">
              How to Use the Workout Generator
            </CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleToggle}
              aria-label={isExpanded ? 'Collapse tutorial' : 'Expand tutorial'}
              className="text-fg dark:text-fg-muted"
            >
              {isExpanded ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleDismiss}
              aria-label="Dismiss tutorial"
              className="text-fg dark:text-fg-muted"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
        <CardDescription className="text-fg dark:text-fg-muted">
          New to workout generation? Follow this guide to create your perfect workout.
        </CardDescription>
        {action && <div className="pt-2">{action}</div>}
      </CardHeader>
      {isExpanded && (
        <CardContent className="pt-0">
          <div className="space-y-4">
            {tutorialSteps.map((step, index) => (
              <div key={step.id} className="border-l-2 border-ink pl-4 dark:border-bone">
                <div className="mb-2 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-none bg-ink text-sm font-semibold text-bone dark:bg-lime dark:text-ink">
                    {index + 1}
                  </span>
                  <h3 className="font-semibold text-fg dark:text-bone">{step.title}</h3>
                </div>
                <p className="mb-2 text-fg dark:text-fg">{step.description}</p>
                <ul className="space-y-1 text-sm text-fg dark:text-fg-muted">
                  {step.details.map((detail, detailIndex) => (
                    <li key={detailIndex} className="flex items-start gap-2">
                      <span className="mt-1 text-ink dark:text-lime" aria-hidden="true">
                        •
                      </span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-none bg-surface-2 p-4 dark:bg-ink-2">
            <p className="text-sm text-fg dark:text-fg">
              <strong>Pro Tip:</strong> Don&apos;t see this tutorial again? Click the X button to
              dismiss it permanently, or use the &quot;Show Tutorial&quot; button to bring it back
              anytime.
            </p>
          </div>
        </CardContent>
      )}
    </Card>
  )
}
