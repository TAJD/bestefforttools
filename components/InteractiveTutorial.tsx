'use client'

import React, { useState, useEffect } from 'react'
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
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true)
      setCurrentStep(0)
    }
  }, [isOpen])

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
    setIsVisible(false)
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div
        className={`transition-all duration-300 ${isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
      >
        <Card className="mx-4 w-full max-w-md border-2 border-blue-200 bg-white dark:border-blue-700 dark:bg-gray-800">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Play className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <CardTitle className="text-xl text-blue-900 dark:text-blue-100">
                  {currentStepData.title}
                </CardTitle>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClose}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <CardDescription className="text-blue-700 dark:text-blue-300">
              Step {currentStep + 1} of {tutorialSteps.length}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="leading-relaxed text-gray-700 dark:text-gray-300">
              {currentStepData.content}
            </p>

            <div className="flex items-center justify-between pt-4">
              <div className="flex gap-2">
                {!isFirstStep && (
                  <Button type="button" variant="outline" onClick={handlePrevious} size="sm">
                    <ChevronLeft className="mr-1 h-4 w-4" />
                    Previous
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleSkip}
                  size="sm"
                  className="text-gray-500"
                >
                  Skip Tutorial
                </Button>
              </div>

              <Button
                type="button"
                onClick={handleNext}
                className="bg-blue-600 text-white hover:bg-blue-700"
              >
                {isLastStep ? (
                  currentStepData.action || 'Finish'
                ) : (
                  <>
                    {currentStepData.action || 'Next'}
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>

            <div className="flex gap-1 pt-2">
              {tutorialSteps.map((_, index) => (
                <div
                  key={index}
                  className={`h-2 flex-1 rounded-full transition-colors ${
                    index <= currentStep
                      ? 'bg-blue-600 dark:bg-blue-400'
                      : 'bg-gray-200 dark:bg-gray-600'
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

export const TutorialLauncher: React.FC = () => {
  const [showTutorial, setShowTutorial] = useState(false)

  useEffect(() => {
    try {
      const completed = localStorage.getItem('tutorialCompleted')
      if (completed === 'true') {
        // Tutorial already completed
      }
    } catch (error) {
      // Handle localStorage errors gracefully
      console.error('Error accessing localStorage:', error)
    }
  }, [])

  const handleStartTutorial = () => {
    setShowTutorial(true)
  }

  const handleCloseTutorial = () => {
    setShowTutorial(false)
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleStartTutorial}
          className="border-blue-300 text-blue-600 hover:bg-blue-50 dark:border-blue-600 dark:text-blue-400 dark:hover:bg-blue-950"
        >
          <Play className="mr-2 h-4 w-4" />
          Take Interactive Tour
        </Button>
      </div>

      <InteractiveTutorial isOpen={showTutorial} onClose={handleCloseTutorial} />
    </>
  )
}
