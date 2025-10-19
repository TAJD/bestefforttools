import React from 'react'
import { Users, Trophy, Dumbbell, Home } from 'lucide-react'

export const WhoUsesThis: React.FC = () => {
  const audiences = [
    {
      icon: Trophy,
      title: 'HYROX Athletes',
      description:
        'Competitors preparing for HYROX races use our specialized workout generator to train for transitions, build race-specific endurance, and optimize their competition prep.',
    },
    {
      icon: Dumbbell,
      title: 'CrossFit Enthusiasts',
      description:
        'CrossFit athletes and box members create custom WODs for training outside the gym, supplement their programming, and maintain consistency when traveling.',
    },
    {
      icon: Home,
      title: 'Home Gym Warriors',
      description:
        'People training at home use our equipment-based filters to generate effective workouts with limited equipment, from bodyweight-only to full home gym setups.',
    },
    {
      icon: Users,
      title: 'Personal Trainers',
      description:
        'Fitness coaches and personal trainers leverage our tools to quickly create varied programming for clients, save time on workout design, and maintain training variety.',
    },
  ]

  return (
    <section className="mb-12 rounded-xl border border-verdigris bg-white p-6 shadow-md dark:border-gray-700 dark:bg-gray-800">
      <h2 className="mb-6 text-2xl font-bold text-paynes dark:text-white">
        Who Uses Best Effort Tools
      </h2>
      <div className="grid gap-6 sm:grid-cols-2">
        {audiences.map((audience, index) => (
          <div key={index} className="flex gap-4">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-celeste text-paynes dark:bg-gray-700 dark:text-gray-200">
              <audience.icon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="mb-2 font-semibold text-paynes dark:text-gray-200">
                {audience.title}
              </h3>
              <p className="text-sm text-gray-700 dark:text-gray-300">{audience.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
