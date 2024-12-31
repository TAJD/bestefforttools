import { NavigationItem } from '@/types/navigation'

export const navigationItems: NavigationItem[] = [
  {
    href: '/',
    label: 'Home',
    description: '',
  },
  {
    href: '/workouts',
    label: 'Workout Generator',
    description: 'Easily create a warm up, WOD or quick workout plan.',
  },
  {
    href: '/timer',
    label: 'Timer',
    description: 'Track your workout intervals precisely.',
  },
  {
    href: '/deckofcards',
    label: 'Deck of Cards Workout',
    description: 'Turn a deck of cards into an exciting workout routine.',
  },
  {
    href: '/hyroxworkouts',
    label: 'Hyrox Workouts',
    description: 'Generate workouts for your next HYROX competition.',
  },
]
