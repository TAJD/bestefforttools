'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Pause, Play } from 'lucide-react'

import { ContinueLastSession } from '@/components/ContinueLastSession'
import { DailyHyroxWod } from '@/components/DailyHyroxWod'
import { HomeCard } from '@/components/HomeCard'
import { QuickStartGuide } from '@/components/QuickStartGuide'
import { HowItWorks } from '@/components/HowItWorks'
import { WhoUsesThis } from '@/components/WhoUsesThis'
import { KeyFeatures } from '@/components/KeyFeatures'
import { HomepageFAQ } from '@/components/HomepageFAQ'
import { navigationItems } from '@/config/navigation'
import { FadeInUp, FadeInView, StaggerContainerView, StaggerItem } from '@/components/animations'
import type { DailyWodSnapshot } from '@/lib/dailyWodArchive'

interface HomePageContentProps {
  /** Server-computed WOD to render immediately, skipping the client-side compute. */
  daily?: DailyWodSnapshot | null
}

export function HomePageContent({ daily }: HomePageContentProps) {
  const [isMarqueePaused, setIsMarqueePaused] = useState(false)

  return (
    <div>
      {/* Hero — brutalist, full-bleed, heavy type */}
      <section className="border-b-2 border-ink bg-bone dark:border-ink-3 dark:bg-ink">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
          <FadeInUp>
            <div>
              <div className="mb-6 inline-flex items-center gap-2 border-2 border-ink bg-lime px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-ink">
                <span className="inline-block h-2 w-2 animate-pulse rounded-none bg-ink" />
                Free · No Signup
              </div>
              <h1 className="heading-hero mb-6 font-display text-ink dark:text-bone">
                Program the
                <br />
                <span className="bg-ink px-3 text-bone dark:bg-lime dark:text-ink">work</span>
                . Skip the
                <br />
                spreadsheet.
              </h1>
              <p className="mb-8 max-w-xl text-lg leading-relaxed text-ink/80 dark:text-bone/80">
                Randomised workouts, HYROX race prep, and deck-of-cards finishers — generated in
                seconds, tuned to your kit and your clock.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/workout-generator" className="btn-primary no-underline">
                  Generate a WOD
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/hyrox-workout-generator" className="btn-outline no-underline">
                  HYROX Prep
                </Link>
              </div>

              {/* Stat strip */}
              <dl className="mt-12 grid max-w-md grid-cols-3 gap-0 border-2 border-ink dark:border-bone">
                {[
                  { k: '100+', v: 'Exercises' },
                  { k: '5', v: 'Formats' },
                  { k: '∞', v: 'Workouts' },
                ].map((s, i) => (
                  <div
                    key={s.v}
                    className={`px-3 py-4 text-center ${
                      i < 2 ? 'border-r-2 border-ink dark:border-bone' : ''
                    }`}
                  >
                    <dt className="font-display text-3xl text-ink dark:text-bone">{s.k}</dt>
                    <dd className="mt-1 font-mono text-[10px] uppercase tracking-widest text-ink/70 dark:text-bone/70">
                      {s.v}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </FadeInUp>

          <FadeInUp delay={0.15}>
            <DailyHyroxWod className="h-full" daily={daily} />
          </FadeInUp>
        </div>
      </section>

      {/* Marquee — pinned to viewport bottom while scrolling; decorative */}
      <div className="fixed inset-x-0 bottom-0 z-40 overflow-hidden border-t-2 border-ink bg-lime py-2 dark:border-bone">
        <div
          aria-hidden="true"
          className={
            'flex whitespace-nowrap font-mono text-xs font-bold uppercase tracking-widest text-ink' +
            ' motion-safe:animate-[marquee_30s_linear_infinite]'
          }
          style={isMarqueePaused ? { animationPlayState: 'paused' } : undefined}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="mx-6 inline-flex items-center gap-6">
              <span>WOD</span>
              <span>·</span>
              <span>HYROX</span>
              <span>·</span>
              <span>EMOM</span>
              <span>·</span>
              <span>21-15-9</span>
              <span>·</span>
              <span>Deck of Cards</span>
              <span>·</span>
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setIsMarqueePaused((paused) => !paused)}
          aria-label={isMarqueePaused ? 'Resume scrolling ticker' : 'Pause scrolling ticker'}
          className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center border-2 border-ink bg-bone text-ink"
        >
          {isMarqueePaused ? (
            <Play className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Pause className="h-3 w-3" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Content — pb-12 reserves space so the fixed marquee never hides content */}
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 pb-20 sm:px-6 sm:py-16 sm:pb-24">
        <ContinueLastSession />
        <FadeInUp delay={0.1}>
          <QuickStartGuide headingLevel="h2" />
        </FadeInUp>

        <section>
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-display text-4xl text-ink dark:text-bone">Pick your tool</h2>
            <span className="hidden font-mono text-[10px] uppercase tracking-widest text-fg-muted sm:block">
              ↓ {navigationItems.filter((i) => i.href !== '/' && i.description).length} available
            </span>
          </div>
          <StaggerContainerView
            staggerDelay={0.08}
            className="grid gap-0 border-2 border-ink dark:border-bone sm:grid-cols-2"
          >
            {navigationItems.map((item) => (
              <StaggerItem key={item.href}>
                <HomeCard {...item} />
              </StaggerItem>
            ))}
          </StaggerContainerView>
        </section>

        <FadeInView delay={0.1}>
          <HowItWorks />
        </FadeInView>
        <FadeInView delay={0.1}>
          <WhoUsesThis />
        </FadeInView>
        <FadeInView delay={0.1}>
          <KeyFeatures />
        </FadeInView>
        <FadeInView delay={0.1}>
          <HomepageFAQ />
        </FadeInView>
      </div>
    </div>
  )
}
