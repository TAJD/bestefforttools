'use client'

import React, { useState, useSyncExternalStore } from 'react'
import { ChevronDown, Play, Target, Timer, Dumbbell, type LucideIcon } from 'lucide-react'
import Link from '@/components/Link'
import { AnimateHeight } from '@/components/animations'

export interface QuickStartStep {
  icon: LucideIcon
  title: string
  description: string
  example?: string
}

const quickStartSteps: QuickStartStep[] = [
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

// Only 2 and 3-column layouts are used; Tailwind needs static class names.
const gridColsClass: Record<number, string> = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
}

const storedExpansionListeners = new Map<string, Set<() => void>>()

const notifyStoredExpansion = (key: string) => {
  storedExpansionListeners.get(key)?.forEach((listener) => listener())
}

const subscribeToStoredExpansion = (key: string) => (listener: () => void) => {
  let listeners = storedExpansionListeners.get(key)
  if (!listeners) {
    listeners = new Set()
    storedExpansionListeners.set(key, listeners)
  }
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners!.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

const noopSubscribe = () => () => {}

export interface QuickStartGuideProps {
  eyebrow?: string
  title?: string
  subtitle?: string
  steps?: QuickStartStep[]
  ctaHref?: string
  ctaLabel?: string
  showCta?: boolean
  headingLevel?: 'h2' | 'h3'
  /** When set, expand/collapse state persists in localStorage under this key. */
  storageKey?: string
}

export const QuickStartGuide: React.FC<QuickStartGuideProps> = ({
  eyebrow = '/ Getting Started',
  title = 'Quick Start Guide',
  subtitle = 'Four steps from zero to workout.',
  steps = quickStartSteps,
  ctaHref = '/workout-generator',
  ctaLabel = 'START NOW',
  showCta = true,
  headingLevel = 'h3',
  storageKey,
}) => {
  const [localExpanded, setLocalExpanded] = useState(false)
  const storedExpanded = useSyncExternalStore(
    storageKey ? subscribeToStoredExpansion(storageKey) : noopSubscribe,
    () => Boolean(storageKey) && window.localStorage.getItem(storageKey!) === '1',
    () => false
  )
  const isExpanded = storageKey ? storedExpanded : localExpanded

  const toggleExpanded = () => {
    const next = !isExpanded
    if (storageKey) {
      window.localStorage.setItem(storageKey, next ? '1' : '0')
      notifyStoredExpansion(storageKey)
    } else {
      setLocalExpanded(next)
    }
  }

  const columns = steps.length === 4 ? 2 : Math.min(steps.length, 3)
  const Heading = headingLevel
  const StepHeading = headingLevel === 'h2' ? 'h3' : 'h4'

  return (
    <div className="border-2 border-ink bg-surface-2 dark:border-bone dark:bg-ink-2">
      <button
        type="button"
        onClick={toggleExpanded}
        aria-expanded={isExpanded}
        className="flex w-full items-center justify-between p-6 text-left hover:bg-ink/5 dark:hover:bg-bone/5"
      >
        <div>
          <div className="mb-1 font-mono text-[10px] font-bold uppercase tracking-widest text-brand">
            {eyebrow}
          </div>
          <Heading className="font-display text-2xl tracking-wide text-fg">{title}</Heading>
          <p className="mt-1 text-sm text-fg-muted">{subtitle}</p>
        </div>
        <div
          className="transition-transform duration-200"
          style={{ transform: `rotate(${isExpanded ? 180 : 0}deg)` }}
        >
          <ChevronDown className="h-6 w-6 text-fg" aria-hidden="true" />
        </div>
      </button>
      <AnimateHeight isOpen={isExpanded}>
        <div className="border-t-2 border-ink p-6 dark:border-bone">
          <div
            className={`grid gap-0 border-2 border-ink dark:border-bone ${gridColsClass[columns]}`}
          >
            {steps.map((step, index) => {
              const rows = Math.ceil(steps.length / columns)
              const isLastRow = index >= (rows - 1) * columns
              const isLastCol = (index + 1) % columns === 0
              return (
                <div
                  key={index}
                  className={`flex items-start gap-4 bg-bone p-4 dark:bg-ink ${
                    !isLastRow ? 'sm:border-b-2 sm:border-ink sm:dark:border-bone' : ''
                  } ${!isLastCol ? 'sm:border-r-2 sm:border-ink sm:dark:border-bone' : ''}`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink bg-lime text-ink dark:border-bone">
                    <step.icon className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
                  </div>
                  <div className="flex-1">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
                      Step {index + 1}
                    </div>
                    <StepHeading className="font-display text-lg tracking-wide text-fg">
                      {step.title}
                    </StepHeading>
                    <p className="text-sm text-fg-muted">{step.description}</p>
                    {step.example && (
                      <p className="mt-1 font-mono text-[11px] text-fg-muted">
                        e.g., {step.example}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
          {showCta && (
            <div className="mt-6 text-center">
              <Link
                href={ctaHref}
                className="inline-flex items-center gap-2 border-2 border-ink bg-ink px-6 py-3 font-display text-lg tracking-widest text-bone no-underline shadow-brutal transition hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-brutal-lg dark:border-bone dark:bg-lime dark:text-ink"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                {ctaLabel}
              </Link>
            </div>
          )}
        </div>
      </AnimateHeight>
    </div>
  )
}
