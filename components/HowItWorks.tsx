import React from 'react'
import { Target, Settings, Zap } from 'lucide-react'

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      icon: Target,
      title: 'Choose Your Goals',
      description:
        'Select your workout focus, whether it\'s full body training, specific muscle groups, or competition prep for events like HYROX. Pick from WODs, warm-ups, strength sessions, or finishers.',
    },
    {
      icon: Settings,
      title: 'Customize Your Workout',
      description:
        'Set your available time, select equipment you have access to, and choose your preferred workout type. Our algorithm considers your constraints to create the perfect routine.',
    },
    {
      icon: Zap,
      title: 'Generate & Train',
      description:
        'Click generate and receive a professional-quality workout instantly. Each workout includes exercise instructions, rep schemes, and estimated duration. Start training immediately.',
    },
  ]

  return (
    <section className="mb-12 rounded-xl border border-verdigris bg-white p-6 shadow-md dark:border-gray-700 dark:bg-gray-800">
      <h2 className="mb-6 text-2xl font-bold text-paynes dark:text-white">How It Works</h2>
      <div className="grid gap-6 md:grid-cols-3">
        {steps.map((step, index) => (
          <div key={index} className="flex flex-col items-start">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-verdigris text-white">
              <step.icon className="h-6 w-6" />
            </div>
            <h3 className="mb-2 text-lg font-semibold text-paynes dark:text-gray-200">
              {index + 1}. {step.title}
            </h3>
            <p className="text-gray-700 dark:text-gray-300">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
