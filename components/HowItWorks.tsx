import React from 'react'
import { Target, Settings, Zap } from 'lucide-react'

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      icon: Target,
      title: 'Set goals',
      description:
        'Pick your focus — full body, specific muscle groups, or HYROX race prep. Choose from WODs, warm-ups, strength sessions, or finishers.',
    },
    {
      icon: Settings,
      title: 'Customise',
      description:
        'Set time, kit, and format. The algorithm respects your constraints and builds the session around them.',
    },
    {
      icon: Zap,
      title: 'Train',
      description:
        'Hit generate. Professional-quality workout in seconds — with instructions, rep schemes, and estimated duration.',
    },
  ]

  return (
    <section className="border-2 border-ink bg-bone dark:border-bone dark:bg-ink">
      <div className="border-b-2 border-ink p-6 dark:border-bone">
        <div className="mb-1 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
          / How it works
        </div>
        <h2 className="font-display text-3xl tracking-wide text-fg sm:text-4xl">Three steps</h2>
      </div>
      <div className="grid gap-0 sm:grid-cols-3">
        {steps.map((step, index) => (
          <div
            key={index}
            className={`p-6 ${index < 2 ? 'sm:border-r-2 sm:border-ink sm:dark:border-bone' : ''}`}
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center border-2 border-ink bg-lime text-ink dark:border-bone">
                <step.icon className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
              </div>
              <span className="font-display text-4xl text-fg/30">0{index + 1}</span>
            </div>
            <h3 className="mb-2 font-display text-xl tracking-wide text-fg">{step.title}</h3>
            <p className="text-sm text-fg-muted">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
