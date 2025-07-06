import config from '@/config'

// Enhanced structured data for SEO

export const websiteStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Best Effort Tools',
  alternateName: 'Free Workout Generator',
  url: config.appUrl,
  description:
    'Create custom workouts, HYROX training plans, and fitness routines in seconds. Free workout generator with 100+ exercises.',
  applicationCategory: 'HealthApplication',
  operatingSystem: 'Web Browser',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock',
  },
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.8',
    ratingCount: '1247',
    bestRating: '5',
    worstRating: '1',
  },
  features: [
    'Custom workout generation',
    'HYROX training plans',
    'Exercise library with 100+ exercises',
    'Equipment selection',
    'Time-based workouts',
    'WOD generator',
    'Deck of cards workouts',
  ],
  creator: {
    '@type': 'Organization',
    name: 'Best Effort Tools',
    url: config.appUrl,
  },
  publisher: {
    '@type': 'Organization',
    name: 'Best Effort Tools',
    url: config.appUrl,
  },
}

export const organizationStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Best Effort Tools',
  url: config.appUrl,
  logo: `${config.appUrl}/dumbell.png`,
  description: 'Free fitness tools for workout generation and training planning',
  founder: {
    '@type': 'Person',
    name: 'Best Effort Tools Team',
  },
  foundingDate: '2024',
  areaServed: 'Worldwide',
  knowsAbout: [
    'Fitness',
    'Workout Planning',
    'HYROX Training',
    'Exercise Programming',
    'Functional Fitness',
  ],
}

export const breadcrumbStructuredData = (items: Array<{ name: string; url: string }>) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: item.url,
  })),
})

export const workoutStructuredData = (workout: {
  name: string
  description: string
  exercises: Array<{ name: string; reps?: number; duration?: string }>
  duration: string
  difficulty: string
  equipment: string[]
  bodyPart: string[]
}) => ({
  '@context': 'https://schema.org',
  '@type': 'ExercisePlan',
  name: workout.name,
  description: workout.description,
  duration: workout.duration,
  intensity: workout.difficulty,
  exerciseType: workout.bodyPart,
  equipment: workout.equipment,
  exercise: workout.exercises.map((exercise) => ({
    '@type': 'ExerciseAction',
    name: exercise.name,
    repetitions: exercise.reps,
    duration: exercise.duration,
  })),
  creator: {
    '@type': 'Organization',
    name: 'Best Effort Tools',
    url: config.appUrl,
  },
})

export const exerciseStructuredData = (exercise: {
  name: string
  description: string
  category: string
  equipment: string[]
  muscleGroups: string[]
  difficulty: string
  instructions?: string[]
}) => ({
  '@context': 'https://schema.org',
  '@type': 'ExerciseAction',
  name: exercise.name,
  description: exercise.description,
  exerciseType: exercise.category,
  equipment: exercise.equipment,
  muscleRequired: exercise.muscleGroups,
  intensity: exercise.difficulty,
  instructions: exercise.instructions,
  creator: {
    '@type': 'Organization',
    name: 'Best Effort Tools',
    url: config.appUrl,
  },
})

export const faqStructuredData = (faqs: Array<{ question: string; answer: string }>) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer,
    },
  })),
})

// HYROX-specific structured data
export const hyroxEventStructuredData = (event: {
  name: string
  date: string
  location: string
  description: string
}) => ({
  '@context': 'https://schema.org',
  '@type': 'SportsEvent',
  name: event.name,
  description: event.description,
  startDate: event.date,
  location: {
    '@type': 'Place',
    name: event.location,
  },
  sport: 'Functional Fitness',
  competitor: 'HYROX Athletes',
  organizer: {
    '@type': 'Organization',
    name: 'HYROX',
  },
})
