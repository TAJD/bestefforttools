import React from 'react'
import { Check } from 'lucide-react'

export const KeyFeatures: React.FC = () => {
  const features = [
    { title: 'Free forever', description: 'No subs. No fees. No ads.' },
    { title: '100+ exercises', description: 'Strength, cardio, and functional.' },
    { title: 'Equipment flex', description: 'Bodyweight, basic kit, or full gym.' },
    { title: 'HYROX prep', description: 'Race-specific stations and transitions.' },
    { title: 'Instant', description: 'Workouts in seconds, not hours.' },
    { title: 'Multiple formats', description: 'WOD, EMOM, 21-15-9, deck of cards.' },
    { title: 'Any duration', description: '5-minute finishers to 60-minute sessions.' },
    { title: 'No account', description: 'Land, generate, train. Done.' },
  ]

  return (
    <section className="border-2 border-ink bg-bone dark:border-bone dark:bg-ink">
      <div className="border-b-2 border-ink p-6 dark:border-bone">
        <div className="mb-1 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
          / Features
        </div>
        <h2 className="font-display text-3xl tracking-wide text-fg sm:text-4xl">What it does</h2>
      </div>
      <div className="grid gap-0 sm:grid-cols-2">
        {features.map((feature, index) => (
          <div
            key={index}
            className={`flex items-start gap-3 p-5 ${
              index < features.length - 2 ? 'border-b-2 border-ink dark:border-bone' : ''
            } ${index % 2 === 0 ? 'sm:border-r-2 sm:border-ink sm:dark:border-bone' : ''} ${
              index >= features.length - 2
                ? 'max-sm:border-b-2 max-sm:border-ink max-sm:last:border-b-0 max-sm:dark:border-bone'
                : ''
            }`}
          >
            <div className="flex h-6 w-6 shrink-0 items-center justify-center border-2 border-ink bg-lime dark:border-bone">
              <Check className="h-4 w-4 text-ink" strokeWidth={3} aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-lg tracking-wide text-fg">{feature.title}</h3>
              <p className="text-sm text-fg-muted">{feature.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
