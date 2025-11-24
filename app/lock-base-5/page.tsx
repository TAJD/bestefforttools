import React from 'react'
import { PageTitle } from '@/components/ui/page-title'
import YouTubeEmbed from '@/components/YouTubeEmbed'
import { getSEOTags } from '@/lib/seo'
import Link from 'next/link'

export const metadata = getSEOTags({
  title: 'Lock Base 5 Core Routine | 8-Minute Daily Core Activation',
  description:
    "Dr. Aaron Horschig's research-backed 8-minute core activation routine. Wake up deep core stabilizers and glutes before training with the Lock Base 5 sequence.",
  keywords: [
    'lock base 5',
    'core activation routine',
    'squat university',
    'aaron horschig',
    '8 minute core workout',
    'daily core routine',
    'core stabilization',
    'glute activation',
    'pre-workout routine',
    'core warmup',
  ],
  canonicalUrlRelative: '/lock-base-5',
})

export default function LockBase5Page() {
  return (
    <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-4xl">
      <PageTitle title="The Lock Base 5: 8-Minute Daily Core Routine" />

      <div className="prose prose-lg mx-auto dark:prose-invert">
        <div className="rounded-lg border border-verdigris bg-powder p-6 dark:border-gray-600 dark:bg-gray-800">
          <p className="text-lg leading-relaxed">
            Before you train, consider implementing Dr. Aaron Horschig&apos;s{' '}
            <strong>&ldquo;Lock Base 5&rdquo;</strong> routine—a research-backed 8-minute core activation
            sequence designed to wake up your deep core stabilizers and glutes.
          </p>
        </div>

        <div className="my-8">
          <YouTubeEmbed
            videoId="fAxabPIkAro"
            title="The BEST Daily Core Routine (ONLY 8 MINUTES) - Squat University"
          />
        </div>

        <section>
          <h2 className="mb-4 text-2xl font-bold text-paynes dark:text-gray-100">The Routine</h2>

          <div className="space-y-4">
            <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <h3 className="mb-2 text-xl font-semibold text-paynes dark:text-gray-100">
                1. Lock Clam (Glutes)
              </h3>
              <p className="text-gray-700 dark:text-gray-300">2 sets of 20-25 reps</p>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <h3 className="mb-2 text-xl font-semibold text-paynes dark:text-gray-100">
                2. Front Plank
              </h3>
              <p className="text-gray-700 dark:text-gray-300">2 sets of 30 seconds</p>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <h3 className="mb-2 text-xl font-semibold text-paynes dark:text-gray-100">
                3. Side Plank
              </h3>
              <p className="text-gray-700 dark:text-gray-300">2 sets of 15 seconds (each side)</p>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <h3 className="mb-2 text-xl font-semibold text-paynes dark:text-gray-100">
                4. Shoulder Tap Plank
              </h3>
              <p className="text-gray-700 dark:text-gray-300">20 reps</p>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <h3 className="mb-2 text-xl font-semibold text-paynes dark:text-gray-100">
                5. Prone Hip Extension
              </h3>
              <p className="text-gray-700 dark:text-gray-300">2 sets of 15 reps</p>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <h3 className="mb-2 text-xl font-semibold text-paynes dark:text-gray-100">
                6. Glute Bridge
              </h3>
              <p className="text-gray-700 dark:text-gray-300">10 reps with 5-second holds</p>
            </div>
          </div>
        </section>

        <section className="mt-8">
          <h2 className="mb-4 text-2xl font-bold text-paynes dark:text-gray-100">
            Why This Works
          </h2>
          <p className="text-gray-700 dark:text-gray-300">
            This routine systematically activates the deep core stabilizers and glutes,{' '}
            <strong>priming your nervous system for safe, effective training</strong>. By spending
            just 8 minutes before your workout, you reduce injury risk and improve performance
            across all movement patterns.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="mb-4 text-2xl font-bold text-paynes dark:text-gray-100">
            Combine with Our Tools
          </h2>
          <p className="text-gray-700 dark:text-gray-300">
            For even more variety in your core activation, use our{' '}
            <Link
              href="/core-activation"
              className="font-semibold text-verdigris hover:underline dark:text-teal-400"
            >
              Core Activation Tool
            </Link>{' '}
            to generate randomized exercises targeting different movement patterns each day.
          </p>
        </section>

        <div className="mt-8 rounded-lg border border-blue-200 bg-blue-50 p-6 dark:border-blue-800 dark:bg-blue-950">
          <h3 className="mb-2 text-lg font-semibold text-blue-900 dark:text-blue-100">
            Pro Tips
          </h3>
          <ul className="list-disc space-y-2 pl-6 text-blue-800 dark:text-blue-200">
            <li>Perform this routine before every training session</li>
            <li>Focus on quality movement over speed</li>
            <li>Breathe naturally throughout each exercise</li>
            <li>If 8 minutes feels too long initially, start with 1 set of each exercise</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
