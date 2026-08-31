import { getSEOTags } from './seo'

// Page-specific SEO configurations with targeted keywords
export const seoConfigs = {
  home: getSEOTags({
    title: 'Iron Volume | Free Workout, HYROX & WOD Generator',
    description:
      'Free training tools for functional fitness, WODs, and HYROX. Generate randomized WODs, race-prep workouts, and deck-of-cards challenges in seconds.',
    keywords: [
      'Iron Volume',
      'free fitness tools',
      'functional fitness app',
      'WOD training tools',
      'HYROX training tools',
    ],
    canonicalUrlRelative: '/',
  }),

  workouts: getSEOTags({
    title: 'Free WOD Generator | CrossFit & Endurance Workout Builder | Iron Volume',
    description:
      "Generate free CrossFit WODs, endurance workouts, and warm-up routines in seconds. Choose focus, equipment, and time cap. Iron Volume's free wod generator supports couplets, triplets, EMOMs, 21-15-9, and more.",
    keywords: [
      'free wod generator',
      'crossfit wod generator',
      'endurance wod generator',
      'crossfit warm up generator',
      'workout generator',
      'random WOD creator',
      'Iron Volume workout generator',
    ],
    canonicalUrlRelative: '/workout-generator',
  }),

  hyroxworkouts: getSEOTags({
    title: 'HYROX Workout Generator | Free Race-Prep WOD Tool | Iron Volume',
    description:
      "Build free HYROX WODs for race prep, transition drills, and station conditioning. Iron Volume's HYROX workout generator supports transition, generic, and WOD modes — scaled to any race-distance percentage.",
    keywords: [
      'HYROX workout generator',
      'hyrox wod generator',
      'HYROX race prep',
      'HYROX transition training',
      'Iron Volume HYROX',
    ],
    canonicalUrlRelative: '/hyrox-workout-generator',
  }),

  deckofcards: getSEOTags({
    title: 'Deck of Cards Workout Generator | Random Fitness Challenges',
    description:
      'Create unpredictable deck of cards workouts for fun and challenging fitness routines. Random workout generator using playing card methodology for variety.',
    keywords: [
      'deck of cards workout',
      'card workout generator',
      'playing card workout',
      'random workout generator',
      'fitness challenge generator',
    ],
    canonicalUrlRelative: '/deckofcards',
  }),

  timer: getSEOTags({
    title: 'Workout Timer | Free Fitness Timer for Training',
    description:
      'Free workout timer for all your fitness routines. Perfect for HIIT, circuit training, rest periods, and timed workouts. Simple and effective training timer.',
    keywords: [
      'workout timer',
      'fitness timer',
      'HIIT timer',
      'training timer',
      'exercise timer',
      'interval timer',
    ],
    canonicalUrlRelative: '/timer',
  }),

  coreActivation: getSEOTags({
    title: 'Daily Core Activation Generator | Core Warmup Exercises | Iron Volume',
    description:
      'Daily core activation exercises from distinct movement modalities — rotation, anti-rotation, flexion, extension, and lateral movements. Iron Volume rotates the set each day to prevent habituation.',
    keywords: [
      'core activation exercises',
      'daily core warmup generator',
      'core exercises generator',
      'anti-rotation core exercises',
      'core activation before workout',
      'Iron Volume core activation',
    ],
    canonicalUrlRelative: '/core-activation',
  }),

  kettlebellComplex: getSEOTags({
    title: 'Kettlebell Complex Generator | Free Complex Builder | Iron Volume',
    description:
      'Generate kettlebell complexes where the bell never touches down. Every movement starts where the last one finished, ballistics stay in the first half, and the load is capped by the weakest link.',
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

  hyroxPacing: getSEOTags({
    title: 'HYROX Pacing Calculator | Free Race-Day Split Targets | Iron Volume',
    description:
      'Calculate your HYROX race-day split targets for every run and station. Enter your goal time, choose your division, and get 16 per-segment splits that sum exactly to your goal. Free on Iron Volume.',
    keywords: [
      'HYROX pacing calculator',
      'HYROX race splits',
      'HYROX race day pacing',
      'HYROX split calculator',
      'HYROX goal time calculator',
      'Iron Volume HYROX pacing',
    ],
    canonicalUrlRelative: '/hyrox-pacing-calculator',
  }),

  athxBenchmark: getSEOTags({
    title: 'ATHX Benchmark Calculator | Free Zone Score Estimator | Iron Volume',
    description:
      'Estimate your ATHX zone scores: strength total (strict press, squat, deadlift), endurance distance (run/row), and MetCon X time. Enter your numbers, get a shareable result. Free on Iron Volume.',
    keywords: [
      'ATHX benchmark calculator',
      'ATHX score calculator',
      'ATHX strength total',
      'ATHX endurance distance',
      'ATHX MetCon X time',
      'Iron Volume ATHX',
    ],
    canonicalUrlRelative: '/athx-benchmark-calculator',
  }),
}
