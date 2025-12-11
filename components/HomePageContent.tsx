'use client'

import { HomeCard } from '@/components/HomeCard'
import { QuickStartGuide } from '@/components/QuickStartGuide'
import { HowItWorks } from '@/components/HowItWorks'
import { WhoUsesThis } from '@/components/WhoUsesThis'
import { KeyFeatures } from '@/components/KeyFeatures'
import { HomepageFAQ } from '@/components/HomepageFAQ'
import { navigationItems } from '@/config/navigation'
import {
  FadeInUp,
  FadeInView,
  StaggerContainerView,
  StaggerItem,
  PageTransition,
} from '@/components/animations'

export function HomePageContent() {
  return (
    <PageTransition>
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-4xl">
        <FadeInUp>
          <h1 className="mb-8 rounded-xl border border-verdigris bg-celeste p-4 text-3xl font-bold text-paynes shadow-md dark:border-gray-700 dark:bg-gray-800 dark:text-white">
            Iron Volume
          </h1>
        </FadeInUp>

        <FadeInUp delay={0.15}>
          <div className="mb-8 rounded-xl border border-verdigris bg-powder p-4 text-lg text-paynes shadow-md dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
            <p>
              This site provides simple tools for generating workouts that enable you to push your
              performance. Whether you need a quick warmup, WOD, finisher or Hyrox training session,
              this website has got you covered.
            </p>
          </div>
        </FadeInUp>

        <FadeInUp delay={0.3}>
          <QuickStartGuide />
        </FadeInUp>

        <StaggerContainerView staggerDelay={0.1} className="grid gap-4 sm:grid-cols-1">
          {navigationItems.map((item) => (
            <StaggerItem key={item.href}>
              <HomeCard {...item} />
            </StaggerItem>
          ))}
        </StaggerContainerView>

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
    </PageTransition>
  )
}
