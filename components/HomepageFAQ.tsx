'use client'

import React, { useState } from 'react'
import { Plus } from 'lucide-react'
import Link from '@/components/Link'
import { AnimateHeight } from '@/components/animations'

interface FAQItem {
  question: string
  answer: string | React.ReactNode
}

const faqData: FAQItem[] = [
  {
    question: 'How do I create a WOD?',
    answer: (
      <>
        Head to the{' '}
        <Link href="/workout-generator" className="text-lime underline-offset-4">
          Workout Generator
        </Link>
        , pick WOD as your type, choose your focus and time, select your kit, and hit generate.
        Every WOD is randomised — never the same twice.
      </>
    ),
  },
  {
    question: 'What is a HYROX workout?',
    answer:
      'HYROX is a global fitness race combining running with functional stations — sled pushes, sled pulls, burpee broad jumps, rowing, ski erg, sandbag lunges, wall balls. Our HYROX generator builds competition-specific sessions for race-day transitions.',
  },
  {
    question: 'What are the best warm-ups?',
    answer:
      '5–15 minutes of dynamic movement: air squats, jumping jacks, mountain climbers, inchworms, arm circles. The warm-up generator builds one around your main session focus.',
  },
  {
    question: 'Is Iron Volume free?',
    answer: 'Yes. No subscriptions, no hidden fees, no account needed. Every feature is free.',
  },
  {
    question: 'What equipment do I need?',
    answer:
      'Whatever you have. Filter by bodyweight, dumbbells, barbells, kettlebells, bands, pull-up bars, rowers, ski ergs — and the generator only pulls exercises you can actually do.',
  },
  {
    question: 'Can I use this at home?',
    answer: 'Yes — pick "bodyweight only" or add basic kit. Many users train entirely from home.',
  },
]

export const HomepageFAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const toggleFAQ = (index: number) => setOpenIndex(openIndex === index ? null : index)

  return (
    <section className="border-2 border-ink bg-bone dark:border-bone dark:bg-ink">
      <div className="border-b-2 border-ink p-6 dark:border-bone">
        <div className="mb-1 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
          / FAQ
        </div>
        <h2 className="font-display text-3xl tracking-wide text-fg sm:text-4xl">Questions</h2>
      </div>
      <div>
        {faqData.map((faq, index) => (
          <div
            key={index}
            className={`${
              index < faqData.length - 1 ? 'border-b-2 border-ink dark:border-bone' : ''
            }`}
          >
            <h3 className="font-display text-lg tracking-wide text-fg sm:text-xl">
              <button
                onClick={() => toggleFAQ(index)}
                className={
                  'flex w-full items-center justify-between gap-4 p-6 text-left' +
                  ' transition-colors hover:bg-ink/5 dark:hover:bg-bone/5'
                }
                aria-expanded={openIndex === index}
                aria-controls={`faq-answer-${index}`}
              >
                <span className="font-display text-lg tracking-wide text-fg sm:text-xl">
                  {faq.question}
                </span>
                <div
                  className={
                    'flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink' +
                    ' transition-transform duration-200 dark:border-bone'
                  }
                  style={{ transform: `rotate(${openIndex === index ? 45 : 0}deg)` }}
                >
                  <Plus className="h-4 w-4 text-fg" strokeWidth={3} aria-hidden="true" />
                </div>
              </button>
            </h3>
            <AnimateHeight isOpen={openIndex === index}>
              <div id={`faq-answer-${index}`} className="px-6 pb-6">
                <p className="text-fg-muted">{faq.answer}</p>
              </div>
            </AnimateHeight>
          </div>
        ))}
      </div>
    </section>
  )
}
