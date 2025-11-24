'use client'

import React, { useState, useEffect } from 'react'
import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface InteractiveTutorialProps {
  isOpen: boolean
  onClose: () => void
}

export const TutorialLauncher: React.FC = () => {
  const [showTutorial, setShowTutorial] = useState(false)
  const [TutorialComponent, setTutorialComponent] =
    useState<React.ComponentType<InteractiveTutorialProps> | null>(null)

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

  const handleStartTutorial = async () => {
    setShowTutorial(true)
    // Lazy load the tutorial component only when user clicks
    if (!TutorialComponent) {
      const { InteractiveTutorial: Tutorial } = await import('./InteractiveTutorial')
      setTutorialComponent(() => Tutorial)
    }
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
          Tutorial
        </Button>
      </div>

      {TutorialComponent && (
        <TutorialComponent isOpen={showTutorial} onClose={handleCloseTutorial} />
      )}
    </>
  )
}
