import React from 'react'
import { Users, Trophy, Dumbbell, Home } from 'lucide-react'

export const WhoUsesThis: React.FC = () => {
  const audiences = [
    {
      icon: Trophy,
      title: 'HYROX Athletes',
      description:
        'Competitors training for transitions, race-specific endurance, and peak competition prep.',
    },
    {
      icon: Dumbbell,
      title: 'CrossFit',
      description:
        'Box members and box-optional athletes supplementing programming with fresh WODs.',
    },
    {
      icon: Home,
      title: 'Home Gym',
      description: 'Equipment-filtered workouts — from bodyweight-only to full home setups.',
    },
    {
      icon: Users,
      title: 'Coaches',
      description: 'Trainers pulling varied programming for clients in seconds instead of hours.',
    },
  ]

  return (
    <section className="border-2 border-ink bg-bone dark:border-bone dark:bg-ink">
      <div className="border-b-2 border-ink p-6 dark:border-bone">
        <div className="mb-1 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
          / Who uses this
        </div>
        <h2 className="font-display text-3xl tracking-wide text-fg sm:text-4xl">
          Built for athletes
        </h2>
      </div>
      <div className="grid gap-0 sm:grid-cols-2">
        {audiences.map((audience, index) => (
          <div
            key={index}
            className={`flex items-start gap-4 p-6 ${
              index < 2 ? 'border-b-2 border-ink dark:border-bone' : ''
            } ${index % 2 === 0 ? 'sm:border-r-2 sm:border-ink sm:dark:border-bone' : ''} ${
              index >= audiences.length - 2
                ? 'max-sm:border-b-2 max-sm:border-ink max-sm:last:border-b-0 max-sm:dark:border-bone'
                : ''
            }`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink bg-bone text-ink dark:border-bone dark:bg-ink dark:text-bone">
              <audience.icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </div>
            <div>
              <h3 className="mb-1 font-display text-xl tracking-wide text-fg">{audience.title}</h3>
              <p className="text-sm text-fg-muted">{audience.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
