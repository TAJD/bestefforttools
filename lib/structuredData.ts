import config from '@/config'

// Enhanced structured data for SEO

export const websiteStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Iron Volume',
  alternateName: 'Free Workout Generator',
  url: config.appUrl,
  description:
    'Generate custom workouts in seconds. Free WOD generator with 100+ exercises for CrossFit, Hyrox, functional fitness.',
  applicationCategory: 'HealthApplication',
  applicationSubCategory: 'Fitness & Nutrition',
  operatingSystem: 'Web Browser',
  browserRequirements: 'Requires JavaScript. Requires HTML5.',
  inLanguage: 'en-GB',
  countriesSupported: ['GB', 'US', 'CA', 'AU', 'NZ', 'IE'],
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'GBP',
    availability: 'https://schema.org/InStock',
  },
  featureList: [
    'Custom workout generation',
    'HYROX training plans',
    'Exercise library with 100+ exercises',
    'Equipment selection',
    'Time-based workouts',
    'WOD generator',
    'Deck of cards workouts',
    'CrossFit workout generator',
  ],
  potentialAction: {
    '@type': 'UseAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${config.appUrl}/workout-generator`,
      actionPlatform: [
        'http://schema.org/DesktopWebPlatform',
        'http://schema.org/MobileWebPlatform',
      ],
    },
  },
  creator: {
    '@type': 'Organization',
    name: 'Iron Volume',
    url: config.appUrl,
  },
  publisher: {
    '@type': 'Organization',
    name: 'Iron Volume',
    url: config.appUrl,
  },
}

export const organizationStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Iron Volume',
  url: config.appUrl,
  logo: {
    '@type': 'ImageObject',
    url: `${config.appUrl}/dumbell.png`,
    width: '1200',
    height: '1200',
  },
  description: 'Free fitness tools for workout generation and training planning',
  founder: {
    '@type': 'Person',
    name: 'Iron Volume Team',
  },
  foundingDate: '2024',
  areaServed: {
    '@type': 'Place',
    name: 'Worldwide',
  },
  knowsAbout: [
    'Fitness',
    'Workout Planning',
    'HYROX Training',
    'Exercise Programming',
    'Functional Fitness',
    'CrossFit',
    'WOD Programming',
  ],
}

export const softwareApplicationStructuredData = (params: {
  name: string
  description: string
  url: string
  category: string
}) => ({
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: params.name,
  description: params.description,
  url: params.url,
  applicationCategory: 'HealthApplication',
  applicationSubCategory: params.category,
  operatingSystem: 'Web Browser',
  browserRequirements: 'Requires JavaScript. Requires HTML5.',
  inLanguage: 'en-GB',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'GBP',
    availability: 'https://schema.org/InStock',
  },
  creator: {
    '@type': 'Organization',
    name: 'Iron Volume',
    url: config.appUrl,
  },
})

export const articleStructuredData = (article: {
  headline: string
  description: string
  url: string
  datePublished: string
  dateModified?: string
}) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: article.headline,
  description: article.description,
  url: article.url,
  datePublished: article.datePublished,
  dateModified: article.dateModified ?? article.datePublished,
  author: {
    '@type': 'Organization',
    name: 'Iron Volume',
    url: config.appUrl,
  },
  publisher: {
    '@type': 'Organization',
    name: 'Iron Volume',
    url: config.appUrl,
    logo: {
      '@type': 'ImageObject',
      url: `${config.appUrl}/logo.png`,
    },
  },
  mainEntityOfPage: {
    '@type': 'WebPage',
    '@id': article.url,
  },
})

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
    name: 'Iron Volume',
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
    name: 'Iron Volume',
    url: config.appUrl,
  },
})

export const howToStructuredData = (params: {
  name: string
  description: string
  totalTime?: string
  steps: Array<{ name: string; text: string }>
}) => ({
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: params.name,
  description: params.description,
  ...(params.totalTime ? { totalTime: params.totalTime } : {}),
  step: params.steps.map((step, index) => ({
    '@type': 'HowToStep',
    position: index + 1,
    name: step.name,
    text: step.text,
  })),
})

export interface Faq {
  question: string
  answer: string
}

export const faqStructuredData = (faqs: Faq[]) => ({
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

export const blogPostingStructuredData = (post: {
  slug: string
  title: string
  description: string
  date: string
  updated?: string
  author: string
  tags: string[]
  category: string
  image: string
}) => ({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: post.title,
  description: post.description,
  image: post.image.startsWith('http') ? post.image : `${config.appUrl}${post.image}`,
  datePublished: post.date,
  dateModified: post.updated ?? post.date,
  author: {
    '@type': 'Organization',
    name: post.author,
    url: config.appUrl,
  },
  publisher: {
    '@type': 'Organization',
    name: 'Iron Volume',
    url: config.appUrl,
    logo: {
      '@type': 'ImageObject',
      url: `${config.appUrl}/logo.png`,
    },
  },
  keywords: post.tags.join(', '),
  articleSection: post.category,
  mainEntityOfPage: {
    '@type': 'WebPage',
    '@id': `${config.appUrl}/blog/${post.slug}`,
  },
})
