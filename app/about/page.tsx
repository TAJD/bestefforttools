import React from 'react'
import Link from 'next/link'
import { getSEOTags } from '@/lib/seo'
import { PageTitle } from '@/components/ui/page-title'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { Target, Zap, Heart, Users } from 'lucide-react'
import { organizationStructuredData } from '@/lib/structuredData'

export const metadata = getSEOTags({
  title: 'About Best Effort Tools | Free Workout Generator',
  description:
    'Learn about Best Effort Tools - free workout generator for CrossFit, HYROX, and functional fitness athletes.',
  keywords: [
    'about best effort tools',
    'workout generator',
    'fitness tools',
    'CrossFit',
    'HYROX',
    'functional fitness',
  ],
  canonicalUrlRelative: '/about',
})

export default function AboutPage() {
  const values = [
    {
      icon: Target,
      title: 'Accessibility',
      description:
        "Fitness tools should be free and available to everyone, regardless of budget or location. We believe quality workout programming shouldn't be behind a paywall.",
    },
    {
      icon: Zap,
      title: 'Simplicity',
      description:
        "Great workouts don't need to be complicated. Our tools are designed to generate effective training in seconds, removing the paralysis of choice.",
    },
    {
      icon: Heart,
      title: 'Community',
      description:
        "We're built by athletes, for athletes. Every feature is designed based on real needs from the CrossFit, HYROX, and functional fitness communities.",
    },
    {
      icon: Users,
      title: 'Variety',
      description:
        'Consistency comes from variety. Our randomized workouts keep training fresh, preventing boredom and ensuring balanced physical development.',
    },
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationStructuredData) }}
      />
      <div className="mx-auto max-w-[95%] space-y-8 py-8 sm:max-w-4xl">
        <Breadcrumbs items={[{ label: 'About', href: '/about' }]} />
        <PageTitle title="About Best Effort Tools" />

        {/* Mission Statement */}
        <section className="rounded-xl border border-verdigris bg-powder p-6 shadow-md dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 text-2xl font-bold text-paynes dark:text-white">Our Mission</h2>
          <p className="mb-4 text-lg text-gray-700 dark:text-gray-300">
            Best Effort Tools exists to make high-quality workout programming accessible to
            everyone. Whether you&apos;re training for a HYROX competition, following CrossFit
            methodology, or simply pursuing functional fitness, you deserve access to effective,
            varied workouts without barriers.
          </p>
          <p className="text-lg text-gray-700 dark:text-gray-300">
            We believe the best workout is the one you actually do. By removing the friction of
            workout planning and providing instant, customized routines, we help athletes focus on
            what matters: showing up and putting in the work.
          </p>
        </section>

        {/* The Story */}
        <section className="rounded-xl border border-verdigris bg-white p-6 shadow-md dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 text-2xl font-bold text-paynes dark:text-white">The Story</h2>
          <div className="space-y-4 text-gray-700 dark:text-gray-300">
            <p>
              Best Effort Tools was born from a simple frustration: spending more time planning
              workouts than actually training. As functional fitness athletes ourselves, we noticed
              a pattern - the paradox of choice was preventing us from just getting started.
            </p>
            <p>
              We built the first version of the workout generator for personal use, helping us
              create varied, time-appropriate workouts in seconds rather than scrolling through
              endless programming options. The response from friends and training partners was
              immediate: &quot;Can I use this too?&quot;
            </p>
            <p>
              What started as a personal tool evolved into a platform serving thousands of athletes
              worldwide. We&apos;ve added HYROX-specific training generators, expanded our exercise
              library to 100+ movements, and built features based on direct feedback from our
              community.
            </p>
            <p>
              Today, Best Effort Tools generates thousands of workouts every week for athletes
              training in gyms, at home, and everywhere in between. And it will always be free.
            </p>
          </div>
        </section>

        {/* Our Values */}
        <section className="rounded-xl border border-verdigris bg-white p-6 shadow-md dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-6 text-2xl font-bold text-paynes dark:text-white">Our Values</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {values.map((value, index) => (
              <div key={index} className="flex gap-4">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-verdigris text-white">
                  <value.icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="mb-2 text-lg font-semibold text-paynes dark:text-gray-200">
                    {value.title}
                  </h3>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{value.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* What We Offer */}
        <section className="rounded-xl border border-verdigris bg-powder p-6 shadow-md dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 text-2xl font-bold text-paynes dark:text-white">What We Offer</h2>
          <div className="space-y-4">
            <div>
              <h3 className="mb-2 font-semibold text-paynes dark:text-gray-200">
                Workout Generator
              </h3>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Create custom WODs, warm-ups, strength sessions, and finishers tailored to your
                time, equipment, and focus area. Supports bodyweight-only to full gym setups.
              </p>
            </div>
            <div>
              <h3 className="mb-2 font-semibold text-paynes dark:text-gray-200">
                HYROX Training Tools
              </h3>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Specialized generators for HYROX competition prep, including transition workouts and
                race-specific training with built-in timing optimization.
              </p>
            </div>
            <div>
              <h3 className="mb-2 font-semibold text-paynes dark:text-gray-200">
                Exercise Library
              </h3>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Detailed guides for 100+ exercises with instructions, form tips, common mistakes,
                and variations for all fitness levels.
              </p>
            </div>
            <div>
              <h3 className="mb-2 font-semibold text-paynes dark:text-gray-200">
                Workout Templates
              </h3>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Pre-designed workout templates for various goals and fitness levels, ready to use or
                customize.
              </p>
            </div>
          </div>
        </section>

        {/* Technology */}
        <section className="rounded-xl border border-verdigris bg-white p-6 shadow-md dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 text-2xl font-bold text-paynes dark:text-white">The Technology</h2>
          <p className="mb-4 text-gray-700 dark:text-gray-300">
            Best Effort Tools is built with modern web technologies to ensure fast, reliable
            performance across all devices. Our workout generation algorithms consider exercise
            timing, equipment compatibility, and movement variety to create balanced, effective
            routines.
          </p>
          <p className="text-gray-700 dark:text-gray-300">
            For HYROX training, we use genetic algorithm optimization to generate workouts that
            match target times while maintaining proper exercise distribution and race-specific
            requirements. This ensures your training mirrors actual competition demands.
          </p>
        </section>

        {/* Contact/Feedback */}
        <section className="rounded-xl bg-celeste p-6 text-center dark:bg-gray-800">
          <h2 className="mb-4 text-2xl font-bold text-paynes dark:text-gray-200">Get Involved</h2>
          <p className="mb-6 text-gray-700 dark:text-gray-300">
            We&apos;re always looking to improve and add features based on athlete feedback. Have an
            idea, found a bug, or just want to say hi?
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Link href="/feedback">
              <button className="rounded-lg bg-paynes px-6 py-3 text-powder transition-colors hover:bg-paynes/90">
                Send Feedback
              </button>
            </Link>
            <a
              href="https://github.com/TAJD/bestefforttools"
              target="_blank"
              rel="noopener noreferrer"
            >
              <button className="rounded-lg bg-verdigris px-6 py-3 text-powder transition-colors hover:bg-verdigris/90">
                View on GitHub
              </button>
            </a>
          </div>
        </section>

        {/* Footer CTA */}
        <section className="text-center">
          <h2 className="mb-4 text-2xl font-bold text-paynes dark:text-white">
            Ready to Start Training?
          </h2>
          <p className="mb-6 text-gray-700 dark:text-gray-300">
            Join thousands of athletes using Best Effort Tools to power their training.
          </p>
          <Link href="/workout-generator">
            <button className="rounded-lg bg-paynes px-8 py-4 text-lg text-powder transition-colors hover:bg-paynes/90">
              Generate Your First Workout
            </button>
          </Link>
        </section>
      </div>
    </>
  )
}
