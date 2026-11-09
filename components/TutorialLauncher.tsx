'use client'

import React, { useState, useEffect } from 'react'
import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { STORAGE_KEYS } from '@/lib/storageKeys'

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
      const completed = localStorage.getItem(STORAGE_KEYS.interactiveTutorialCompleted)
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
      <div className="flex justify-start">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleStartTutorial}
          className="border-ink text-brand hover:bg-surface-2 dark:border-bone dark:text-lime dark:hover:bg-ink-2"
        >
          <Play className="mr-2 h-4 w-4" aria-hidden="true" />
          Interactive tutorial
        </Button>
      </div>

      {TutorialComponent && (
        <TutorialComponent isOpen={showTutorial} onClose={handleCloseTutorial} />
      )}
    </>
  )
}
