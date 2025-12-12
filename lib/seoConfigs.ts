import { getSEOTags } from './seo'

// Page-specific SEO configurations with targeted keywords
export const seoConfigs = {
  home: getSEOTags({
    title: 'Free Workout Generator | WOD, Hyrox & CrossFit Training Plans',
    description:
      'Generate custom workouts in seconds. Free WOD generator with 100+ exercises for CrossFit, Hyrox, functional fitness. Perfect for gym, home, or competition prep.',
    keywords: [
      // Primary keywords
      'workout generator',
      'WOD generator',
      'CrossFit workout generator',
      'HYROX training',
      'custom workouts',
      // Long-tail: Intent-based
      'free workout generator online',
      'random workout generator no equipment',
      'quick workout ideas for busy people',
      'workout of the day generator free',
      // Long-tail: Equipment-based
      'home workout generator without equipment',
      'gym workout generator with machines',
      'dumbbell only workout generator',
      'bodyweight workout creator free',
      // Long-tail: Goal-based
      'functional fitness workout planner',
      'metabolic conditioning workout generator',
      'high intensity workout creator',
      // Long-tail: Time-based
      'generate 20 minute workout',
      'quick 15 minute workout generator',
      '30 minute full body workout creator',
    ],
    canonicalUrlRelative: '/',
  }),

  workouts: getSEOTags({
    title: 'Workout Generator | Create Custom Fitness Routines Free',
    description:
      'Generate personalized workouts with our free fitness tool. Choose focus, equipment, and duration. Perfect for WODs, warm-ups, strength training, and finishers.',
    keywords: [
      // Primary keywords
      'workout generator',
      'WOD generator',
      'fitness routine creator',
      'custom workout app',
      'exercise planner',
      // Long-tail: Workout types
      'AMRAP workout generator free',
      'EMOM workout creator online',
      'circuit training workout generator',
      'tabata workout generator free',
      'chipper workout creator',
      // Long-tail: Focus areas
      'upper body workout generator',
      'lower body workout generator free',
      'full body workout creator online',
      'cardio and strength workout generator',
      'push pull legs workout generator',
      // Long-tail: Skill level
      'beginner friendly workout generator',
      'advanced CrossFit workout creator',
      'scalable workout generator for all levels',
      // Long-tail: Problem-solving
      'what workout should I do today',
      'random exercise generator for gym',
      'workout ideas when bored at gym',
      'warmup routine generator free',
      'finisher workout generator',
    ],
    canonicalUrlRelative: '/workout-generator',
  }),

  hyroxworkouts: getSEOTags({
    title: 'HYROX Workout Generator | Competition Training Plans Free',
    description:
      'Specialized HYROX training workouts. Generate transition exercises, race prep routines, and competition-specific training. Free HYROX workout planner with expert programming.',
    keywords: [
      // Primary keywords
      'HYROX training',
      'HYROX workouts',
      'HYROX workout generator',
      'functional fitness competition',
      'HYROX race prep',
      // Long-tail: Race stations
      'HYROX ski erg workout training',
      'HYROX sled push workout plan',
      'HYROX sled pull training exercises',
      'HYROX burpee broad jump workout',
      'HYROX rowing workout generator',
      'HYROX farmers carry training',
      'HYROX sandbag lunges workout',
      'HYROX wall balls training plan',
      // Long-tail: Training specifics
      'HYROX transition training workouts',
      'how to train for HYROX at home',
      'HYROX running and workout splits',
      'HYROX training plan for beginners',
      'HYROX doubles training workout',
      'HYROX pro division training plan',
      // Long-tail: Time-based
      '8 week HYROX training program',
      '12 week HYROX race prep plan',
      'HYROX workout under 60 minutes',
      // Long-tail: Problem-solving
      'improve HYROX time with workouts',
      'HYROX weakness training generator',
      'simulate HYROX race at gym',
    ],
    canonicalUrlRelative: '/hyrox-workout-generator',
  }),

  deckofcards: getSEOTags({
    title: 'Deck of Cards Workout Generator | Random Fitness Challenges',
    description:
      'Create unpredictable deck of cards workouts for fun and challenging fitness routines. Random workout generator using playing card methodology for variety.',
    keywords: [
      // Primary keywords
      'deck of cards workout',
      'card workout generator',
      'playing card workout',
      'random workout generator',
      'fitness challenge generator',
      // Long-tail: Variations
      'deck of cards workout with bodyweight',
      'playing card workout for groups',
      'deck of cards CrossFit workout',
      'card flip workout challenge',
      '52 card workout generator free',
      // Long-tail: Use cases
      'fun group workout ideas deck of cards',
      'team building workout with cards',
      'party fitness game with playing cards',
      'military style deck of cards workout',
      'bootcamp deck of cards workout',
      // Long-tail: Problem-solving
      'make workout fun with playing cards',
      'random exercise picker card game',
      'workout game to do with friends',
      'unpredictable workout for variety',
      // Long-tail: Specific setups
      'deck of cards workout no equipment',
      'deck of cards HIIT workout',
      'deck of cards strength workout',
      'quick deck of cards workout 20 minutes',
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

  hyroxAnalyzer: getSEOTags({
    title: 'HYROX Race Analyzer | Analyze Performance & Simulate Improvements',
    description:
      'Analyze your HYROX race performance with real data. Load your HYRESULT, see tier breakdowns, and simulate how improving individual stations affects your ranking.',
    keywords: [
      // Primary keywords
      'HYROX race analyzer',
      'HYROX performance analysis',
      'HYROX results analysis',
      'HYRESULT analyzer',
      'HYROX time analysis',
      // Long-tail: Analysis features
      'analyze HYROX race times',
      'HYROX percentile calculator',
      'HYROX ranking calculator',
      'compare HYROX station times',
      'HYROX performance breakdown',
      // Long-tail: Improvement planning
      'how to improve HYROX time',
      'HYROX station improvement calculator',
      'which HYROX station to improve',
      'HYROX time simulator',
      'HYROX what if calculator',
      // Long-tail: Event-specific
      'HYROX London results analysis',
      'HYROX doubles analysis tool',
      'HYROX race data visualization',
      'HYROX tier breakdown',
      // Long-tail: Training insights
      'identify HYROX weaknesses',
      'HYROX training priority calculator',
      'HYROX station comparison tool',
    ],
    canonicalUrlRelative: '/hyrox-analyzer',
  }),

  coreActivation: getSEOTags({
    title: 'Core Activation Exercises | Daily Core Warmup Generator',
    description:
      'Daily core activation exercises targeting rotation, anti-rotation, flexion, extension, and lateral movements. Choose between exercises or yoga poses for complete core engagement.',
    keywords: [
      // Primary keywords
      'core activation exercises',
      'core warmup routine',
      'core exercises generator',
      'yoga core workout',
      'functional core training',
      // Long-tail: Movement patterns
      'anti-rotation core exercises list',
      'rotational core exercises for athletes',
      'core flexion exercises safe for back',
      'lateral core exercises standing',
      'core extension exercises at home',
      // Long-tail: Purpose-based
      'core activation before workout',
      'core warmup before running',
      'core activation for lower back pain',
      'core exercises for posture improvement',
      'deep core activation exercises',
      // Long-tail: Style-based
      'yoga core activation sequence',
      'pilates core activation exercises',
      'McGill big 3 core exercises',
      'dead bug and bird dog exercises',
      // Long-tail: Problem-solving
      'daily core routine 5 minutes',
      'core exercises to do every day',
      'quick core warmup before gym',
      'core activation for desk workers',
      'best core exercises for beginners at home',
      // Long-tail: Sport-specific
      'core activation for CrossFit',
      'core warmup for running',
      'core stability exercises for lifting',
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
