import { getSEOTags } from './seo'

// Page-specific SEO configurations with targeted keywords
export const seoConfigs = {
  home: getSEOTags({
    title: 'Free Workout Generator | WOD, Hyrox & CrossFit Training Plans',
    description:
      'Generate custom workouts in seconds. Free WOD generator with 100+ exercises for CrossFit, Hyrox, functional fitness. Perfect for gym, home, or competition prep.',
    keywords: [
      'workout generator',
      'WOD generator',
      'CrossFit',
      'HYROX training',
      'custom workouts',
      'exercise planner',
      'functional fitness',
      'free fitness tool',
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
      'fitness routine creator',
      'custom workout app',
      'exercise planner',
      'fitness tool',
    ],
    canonicalUrlRelative: '/workout-generator',
  }),

  hyroxworkouts: getSEOTags({
    title: 'HYROX Workout Generator | Competition Training Plans Free',
    description:
      'Specialized HYROX training workouts. Generate transition exercises, race prep routines, and competition-specific training. Free HYROX workout planner with expert programming.',
    keywords: [
      'HYROX training',
      'HYROX workouts',
      'HYROX generator',
      'functional fitness',
      'competition prep',
      'HYROX exercises',
      'race training',
    ],
    canonicalUrlRelative: '/hyrox-workout-generator',
  }),

  deckofcards: getSEOTags({
    title: 'Deck of Cards Workout Generator | Random Fitness Challenges',
    description:
      'Create unpredictable deck of cards workouts for fun and challenging fitness routines. Random workout generator using playing card methodology for variety.',
    keywords: [
      'deck of cards workout',
      'random workout generator',
      'card workout',
      'fitness challenge',
      'unpredictable training',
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
      'Daily core activation exercises targeting rotation, anti-rotation, flexion, extension, and lateral movements. Choose between conventional exercises or yoga poses for complete core engagement.',
    keywords: [
      'core activation',
      'core warmup',
      'core exercises',
      'yoga core',
      'anti-rotation exercises',
      'core stability',
      'functional core training',
      'daily core routine',
    ],
    canonicalUrlRelative: '/core-activation',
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
