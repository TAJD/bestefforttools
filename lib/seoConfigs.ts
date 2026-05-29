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
    title: 'Workout Generator | Create Custom Fitness Routines Free',
    description:
      'Generate personalized workouts with our free fitness tool. Choose focus, equipment, and duration. Perfect for WODs, warm-ups, strength training, and finishers.',
    keywords: [
      'workout generator',
      'WOD generator',
      'random WOD creator',
      'free workout generator online',
      'CrossFit workout generator',
    ],
    canonicalUrlRelative: '/workout-generator',
  }),

  hyroxworkouts: getSEOTags({
    title: 'HYROX Workout Generator | Competition Training Plans Free',
    description:
      'Specialized HYROX training workouts. Generate transition exercises, race prep routines, and competition-specific training. Free HYROX workout planner with expert programming.',
    keywords: [
      'HYROX workout generator',
      'HYROX training',
      'HYROX race prep',
      'HYROX transition training',
      'functional fitness competition',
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
    title: 'Core Activation Exercises | Daily Core Warmup Generator',
    description:
      'Daily core activation exercises targeting rotation, anti-rotation, flexion, extension, and lateral movements. Choose between exercises or yoga poses for complete core engagement.',
    keywords: [
      'core activation exercises',
      'core warmup routine',
      'core exercises generator',
      'anti-rotation core exercises',
      'core activation before workout',
    ],
    canonicalUrlRelative: '/core-activation',
  }),

  hyroxPacing: getSEOTags({
    title: 'HYROX Pacing Calculator | Race Day Split Targets',
    description:
      'Calculate your HYROX race-day split targets for every run and station. Enter your goal time, choose your division, and get per-segment pacing benchmarks that sum exactly to your goal.',
    keywords: [
      'HYROX pacing calculator',
      'HYROX race splits',
      'HYROX race day pacing',
      'HYROX split calculator',
      'HYROX goal time calculator',
      'HYROX station splits',
    ],
    canonicalUrlRelative: '/hyrox-pacing-calculator',
  }),
}

// Dynamic SEO configs for future content pages
export const dynamicSeoConfigs = {
  exercise: (exerciseName: string, category: string) =>
    getSEOTags({
      title: `${exerciseName} Exercise Guide | Proper Form & Variations`,
      description: `Complete ${exerciseName} guide: proper form, common mistakes, variations, and muscles worked. Free exercise instruction for better workouts and results.`,
      keywords: [
        exerciseName.toLowerCase(),
        'exercise guide',
        'proper form',
        category,
        'workout technique',
        'fitness instruction',
      ],
      canonicalUrlRelative: `/exercises/${exerciseName.toLowerCase().replace(/\s+/g, '-')}`,
    }),

  workoutTemplate: (templateName: string, duration: string, focus: string) =>
    getSEOTags({
      title: `${templateName} | ${duration} ${focus} Workout`,
      description: `Free ${templateName} workout plan. ${duration} ${focus} routine with detailed instructions. Perfect for ${focus.toLowerCase()} training and fitness goals.`,
      keywords: [
        templateName.toLowerCase(),
        `${duration} workout`,
        `${focus} training`,
        'workout plan',
        'fitness routine',
        'free workout',
      ],
      canonicalUrlRelative: `/workout-templates/${templateName.toLowerCase().replace(/\s+/g, '-')}`,
    }),
}
