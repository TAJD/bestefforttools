import React from 'react'
import { Check } from 'lucide-react'

export const KeyFeatures: React.FC = () => {
  const features = [
    {
      title: 'Free Forever',
      description: 'No subscriptions, no hidden fees. All features completely free to use.',
    },
    {
      title: '100+ Exercises',
      description:
        'Comprehensive exercise library covering strength, cardio, and functional movements.',
    },
    {
      title: 'Equipment Flexibility',
      description: 'Generate workouts with no equipment, basic gear, or full gym access.',
    },
    {
      title: 'HYROX Specific Training',
      description:
        'Specialized workout generator for HYROX competition prep with race transitions.',
    },
    {
      title: 'Instant Generation',
      description: 'Professional-quality workouts created in seconds, not hours.',
    },
    {
      title: 'Multiple Workout Types',
      description: 'WODs, warm-ups, strength sessions, finishers, and deck of cards workouts.',
    },
    {
      title: 'Time-Based Customization',
      description: 'Perfect for any schedule - from 5-minute finishers to 60-minute sessions.',
    },
    {
      title: 'No Account Required',
      description: 'Start generating workouts immediately without signup or login.',
    },
  ]

  return (
    <section className="mb-12 rounded-xl border border-verdigris bg-white p-6 shadow-md dark:border-gray-700 dark:bg-gray-800">
      <h2 className="mb-6 text-2xl font-bold text-paynes dark:text-white">Key Features</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {features.map((feature, index) => (
          <div key={index} className="flex gap-3">
            <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
              <Check className="h-4 w-4 text-green-600 dark:text-green-300" />
            </div>
            <div>
              <h3 className="font-semibold text-paynes dark:text-gray-200">{feature.title}</h3>
              <p className="text-sm text-gray-700 dark:text-gray-300">{feature.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
