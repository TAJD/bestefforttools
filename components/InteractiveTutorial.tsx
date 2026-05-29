'use client'

import React, { useState } from 'react'
import { X, ChevronLeft, ChevronRight, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface TutorialStep {
  id: string
  title: string
  content: string
  target?: string
  action?: string
}

const tutorialSteps: TutorialStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Workout Generator!',
    content:
      "Let's take a quick tour to show you how to create your perfect workout in just a few steps.",
    action: 'Get Started',
  },
  {
    id: 'focus',
    title: 'Step 1: Choose Your Focus',
    content:
      'Select what you want to train today. Pick Upper Body for arms and chest, Lower Body for legs, Full Body for everything, or Cardio for heart-pumping exercises.',
    target: 'focus-select',
  },
  {
    id: 'type',
    title: 'Step 2: Select Workout Type',
    content:
      'Choose your workout style. WOD is intense and challenging, Warm-up is gentle preparation, Finisher is short and punishing, Strength builds muscle.',
    target: 'type-select',
  },
  {
    id: 'time',
    title: 'Step 3: Set Your Time',
    content:
      'How long do you want to train? Pick based on your schedule - even 10 minutes can be effective!',
    target: 'time-select',
  },
  {
    id: 'equipment',
    title: 'Step 4: Available Equipment',
    content:
      'Tell us what equipment you have access to. No equipment? No problem! Bodyweight workouts are incredibly effective.',
    target: 'equipment-section',
  },
  {
    id: 'generate',
    title: 'Step 5: Generate Your Workout',
    content:
      'Hit the generate button and get your personalized workout! You can generate new workouts anytime for variety.',
    target: 'generate-button',
  },
  {
    id: 'complete',
    title: "You're All Set!",
    content:
      'Now you know how to create amazing workouts. Remember, consistency is key - come back regularly for new challenges!',
    action: 'Start Working Out',
  },
]

interface InteractiveTutorialProps {
  isOpen: boolean
  onClose: () => void
}

export const InteractiveTutorial: React.FC<InteractiveTutorialProps> = ({ isOpen, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0)

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      handleClose()
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleClose = () => {
    setCurrentStep(0) // Reset to first step when closing
    setTimeout(() => {
      onClose()
    }, 300)
  }

  const handleSkip = () => {
    try {
      localStorage.setItem('tutorialCompleted', 'true')
    } catch (error) {
      // Handle localStorage errors gracefully
      console.error('Error saving to localStorage:', error)
    }
    handleClose()
  }

  if (!isOpen) return null

  const currentStepData = tutorialSteps[currentStep]
  const isFirstStep = currentStep === 0
  const isLastStep = currentStep === tutorialSteps.length - 1

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overscroll-contain bg-ink bg-opacity-80">
      <div
        className={`transition-all duration-300 ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
      >
        <Card className="mx-4 w-full max-w-md border-2 border-ink bg-bone dark:border-ink dark:bg-ink-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Play className="h-5 w-5 text-lime dark:text-lime" aria-hidden="true" />
                <CardTitle className="text-xl text-fg dark:text-bone">
                  {currentStepData.title}
                </CardTitle>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClose}
                aria-label="Close tutorial"
                className="text-fg-muted hover:text-fg dark:text-fg-muted dark:hover:text-fg"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            <CardDescription className="text-fg dark:text-fg-muted">
              Step {currentStep + 1} of {tutorialSteps.length}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="leading-relaxed text-fg">{currentStepData.content}</p>

            <div className="flex items-center justify-between pt-4">
              <div className="flex gap-2">
                {!isFirstStep && (
                  <Button type="button" variant="outline" onClick={handlePrevious} size="sm">
                    <ChevronLeft className="mr-1 h-4 w-4" aria-hidden="true" />
                    Previous
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleSkip}
                  size="sm"
                  className="text-fg-muted"
                >
                  Skip Tutorial
                </Button>
              </div>

              <Button type="button" onClick={handleNext} className="bg-ink text-bone hover:bg-ink">
                {isLastStep ? (
                  // cofferdam-ignore: Refactor.PreferNullishCoalescing: button label fallback — empty-string action would render an empty button
                  currentStepData.action || 'Finish'
                ) : (
                  <>
                    {/* cofferdam-ignore: Refactor.PreferNullishCoalescing: button label fallback — empty-string action would render an empty button */}
                    {currentStepData.action || 'Next'}
                    <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </div>

            <div className="flex gap-1 pt-2">
              {tutorialSteps.map((_, index) => (
                <div
                  key={index}
                  className={`h-2 flex-1 rounded-none transition-colors ${
                    index <= currentStep ? 'bg-ink dark:bg-lime' : 'bg-surface-2 dark:bg-ink-3'
                  }`}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
