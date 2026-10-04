import { getSEOTags } from './seo'

/** RSS alternate-link entries for pages under /hyrox-wod, added alongside the site feed. */
export const hyroxWodFeedAlternates = [
  { url: '/feed.xml', title: 'Iron Volume Blog' },
  { url: '/hyrox-wod/feed.xml', title: 'HYROX Workout of the Day' },
]

// Page-specific SEO configurations with targeted keywords
export const seoConfigs = {
  home: getSEOTags({
    title: 'Iron Volume | Free Workout, HYROX & WOD Generator',
    description:
      'Free training tools for functional fitness, WODs, and HYROX. Generate randomized WODs, race-prep workouts, and deck-of-cards challenges in seconds.',
    canonicalUrlRelative: '/',
  }),

  workouts: getSEOTags({
    title: 'Free WOD Generator | CrossFit & Endurance Workout Builder | Iron Volume',
    description:
      "Generate free CrossFit WODs, endurance workouts, and warm-up routines in seconds. Choose focus, equipment, and time cap. Iron Volume's free wod generator supports couplets, triplets, EMOMs, 21-15-9, and more.",
    canonicalUrlRelative: '/workout-generator',
  }),

  hyroxworkouts: getSEOTags({
    title: 'HYROX Workout Generator | Free Race-Prep WOD Tool | Iron Volume',
    description:
      "Build free HYROX WODs for race prep, transition drills, and station conditioning. Iron Volume's HYROX workout generator supports transition, generic, and WOD modes — scaled to any race-distance percentage.",
    canonicalUrlRelative: '/hyrox-workout-generator',
  }),

  hyroxWod: getSEOTags({
    title: 'HYROX Workout of the Day | Free Daily WOD | Iron Volume',
    description:
      "A new HYROX WOD every day, the same for everyone. See today's format and stations, browse the last week, and learn how to use daily WODs in training.",
    canonicalUrlRelative: '/hyrox-wod',
  }),

  deckofcards: getSEOTags({
    title: 'Deck of Cards Workout Generator | Random Fitness Challenges',
    description:
      'Create unpredictable deck of cards workouts for fun and challenging fitness routines. Random workout generator using playing card methodology for variety.',
    canonicalUrlRelative: '/deckofcards',
  }),

  coreActivation: getSEOTags({
    title: 'Daily Core Activation Generator | Core Warmup Exercises | Iron Volume',
    description:
      'Daily core activation exercises from distinct movement modalities — rotation, anti-rotation, flexion, extension, and lateral movements. Iron Volume rotates the set each day to prevent habituation.',
    canonicalUrlRelative: '/core-activation',
  }),

  kettlebellComplex: getSEOTags({
    title: 'Kettlebell Complex Generator | Single & Double Bell | Iron Volume',
    description:
      'Free kettlebell complex generator for one or two bells. Each move starts where the last ended, so the bell never touches down. Build a 2–5 move chain.',
    keywords: [
      'kettlebell complex generator',
      'kettlebell complex',
      'kettlebell flow generator',
      'kettlebell chain workout',
      'single kettlebell complex',
      'double kettlebell complex',
      'Iron Volume kettlebell',
    ],
    canonicalUrlRelative: '/kettlebell-complex-generator',
  }),

  kettlebellWod: getSEOTags({
    title: 'Kettlebell Complex of the Day | Free Daily Complex | Iron Volume',
    description:
      "A new kettlebell complex every day, the same for everyone. See today's chain of movements, browse the last week, and open it in the generator to change bells or length.",
    canonicalUrlRelative: '/kettlebell-wod',
  }),

  hyroxPacing: getSEOTags({
    title: 'HYROX Pacing Calculator | Free Race-Day Split Targets | Iron Volume',
    description:
      'Calculate your HYROX race-day split targets for every run and station. Enter your goal time, choose your division, and get 16 per-segment splits that sum exactly to your goal. Free on Iron Volume.',
    canonicalUrlRelative: '/hyrox-pacing-calculator',
  }),

  athxBenchmark: getSEOTags({
    title: 'ATHX Benchmark Calculator | Free Zone Score Estimator | Iron Volume',
    description:
      'Estimate your ATHX zone scores: strength total (strict press, squat, deadlift), endurance distance (run/row), and MetCon X time. Enter your numbers, get a shareable result. Free on Iron Volume.',
    canonicalUrlRelative: '/athx-benchmark-calculator',
  }),
}
