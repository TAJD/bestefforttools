'use client'

import React, { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import Link from 'next/link'
import { AnimateHeight, motion } from '@/components/animations'

interface FAQItem {
  question: string
  answer: string | React.ReactNode
}

const faqData: FAQItem[] = [
  {
    question: 'How do I create a WOD?',
    answer: (
      <>
        Creating a WOD (Workout of the Day) is simple: go to our{' '}
        <Link
          href="/workout-generator"
          className="text-blue-600 hover:underline dark:text-blue-400"
        >
          Workout Generator
        </Link>
        , select &quot;WOD&quot; as your workout type, choose your focus area (e.g., full body,
        upper body), set your available time, and select your equipment. Click generate and
        you&apos;ll receive a professional WOD with exercises, reps, and format. All WODs are
        randomized to keep training fresh and challenging.
      </>
    ),
  },
  {
    question: 'What is a HYROX workout?',
    answer:
      'HYROX is a global fitness race combining running with functional workout stations. A HYROX workout typically includes exercises like sled pushes, sled pulls, burpee broad jumps, rowing, ski erg, sandbag lunges, and wall balls. Our HYROX workout generator creates competition-specific training sessions that help you prepare for race transitions and build the endurance needed for this demanding event.',
  },
  {
    question: 'What are the best warm-up exercises for CrossFit?',
    answer:
      'Effective CrossFit warm-ups include dynamic movements like air squats, jumping jacks, mountain climbers, inchworms, and arm circles. Our warm-up generator creates 5-15 minute routines that prepare your body for intense training by increasing heart rate, mobilizing joints, and activating key muscle groups. Each warm-up is customized based on your main workout focus.',
  },
  {
    question: 'Is Iron Volume free to use?',
    answer:
      "Yes, Iron Volume is completely free to use with no subscriptions, hidden fees, or premium tiers. All features including the workout generator, HYROX training plans, deck of cards workouts, and exercise library are available at no cost. You don't even need to create an account - just visit the site and start generating workouts immediately.",
  },
  {
    question: 'What equipment do I need?',
    answer:
      'You can use Iron Volume with any equipment level - from none at all to a full gym. Our equipment filter lets you select what you have available: bodyweight only, dumbbells, barbells, kettlebells, resistance bands, pull-up bars, rowing machines, and more. The workout generator will only include exercises you can perform with your selected equipment.',
  },
  {
    question: 'Can I use this for home workouts?',
    answer:
      'Absolutely! Iron Volume is perfect for home workouts. Select "bodyweight only" or add basic equipment like dumbbells or resistance bands. Many users train exclusively from home using our generator to create varied, effective routines without needing a gym membership.',
  },
]

export const HomepageFAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <section className="mb-12 rounded-xl border border-verdigris bg-white p-6 shadow-md dark:border-gray-700 dark:bg-gray-800">
      <h2 className="mb-6 text-2xl font-bold text-paynes dark:text-white">
        Frequently Asked Questions
      </h2>
      <div className="space-y-4">
        {faqData.map((faq, index) => (
          <div key={index} className="rounded-lg border border-gray-200 dark:border-gray-700">
            <button
              onClick={() => toggleFAQ(index)}
              className="flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-700"
              aria-expanded={openIndex === index}
            >
              <h3 className="font-semibold text-paynes dark:text-gray-200">{faq.question}</h3>
              <motion.div
                animate={{ rotate: openIndex === index ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="h-5 w-5 flex-shrink-0 text-paynes dark:text-gray-200" />
              </motion.div>
            </button>
            <AnimateHeight isOpen={openIndex === index}>
              <div className="border-t border-gray-200 p-4 dark:border-gray-700">
                <p className="text-gray-700 dark:text-gray-300">{faq.answer}</p>
              </div>
            </AnimateHeight>
          </div>
        ))}
      </div>
    </section>
  )
}
