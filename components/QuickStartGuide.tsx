'use client'

import React, { useState } from 'react'
import { ChevronDown, Play, Target, Timer, Dumbbell } from 'lucide-react'
import Link from 'next/link'
import { AnimateHeight, motion } from '@/components/animations'

const quickStartSteps = [
  {
    icon: Target,
    title: 'Choose Focus',
    description: 'Select muscle groups or training style',
    example: 'Full Body for compound movements',
  },
  {
    icon: Play,
    title: 'Pick Type',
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
    <div className="border-2 border-ink bg-surface-2 dark:border-bone dark:bg-ink-2">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        className="flex w-full items-center justify-between p-6 text-left hover:bg-ink/5 dark:hover:bg-bone/5"
      >
        <div>
          <div className="mb-1 font-mono text-[10px] font-bold uppercase tracking-widest text-brand">
            / Getting Started
          </div>
          <h3 className="font-display text-2xl tracking-wide text-fg">Quick Start Guide</h3>
          <p className="mt-1 text-sm text-fg-muted">Four steps from zero to workout.</p>
        </div>
        <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="h-6 w-6 text-fg" aria-hidden="true" />
        </motion.div>
      </button>
      <AnimateHeight isOpen={isExpanded}>
        <div className="border-t-2 border-ink p-6 dark:border-bone">
          <div className="grid gap-0 border-2 border-ink dark:border-bone sm:grid-cols-2">
            {quickStartSteps.map((step, index) => (
              <div
                key={index}
                className={`flex items-start gap-4 bg-bone p-4 dark:bg-ink ${
                  index < 2 ? 'sm:border-b-2 sm:border-ink sm:dark:border-bone' : ''
                } ${index % 2 === 0 ? 'sm:border-r-2 sm:border-ink sm:dark:border-bone' : ''}`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink bg-lime text-ink dark:border-bone">
                  <step.icon className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
                </div>
                <div className="flex-1">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
                    Step {index + 1}
                  </div>
                  <h4 className="font-display text-lg tracking-wide text-fg">{step.title}</h4>
                  <p className="text-sm text-fg-muted">{step.description}</p>
                  <p className="mt-1 font-mono text-[11px] text-fg-muted">e.g., {step.example}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link
              href="/workout-generator"
              className="inline-flex items-center gap-2 border-2 border-ink bg-ink px-6 py-3 font-display text-lg tracking-widest text-bone no-underline shadow-brutal transition hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-brutal-lg dark:border-bone dark:bg-lime dark:text-ink"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              START NOW
            </Link>
          </div>
        </div>
      </AnimateHeight>
    </div>
  )
}
