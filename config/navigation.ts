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
    description:
      'Easily create a warm up, WOD or quick workout plan. Choose the focus, type, time, equipment and exercises to generate a workout that fits your needs.',
  },
  {
    href: '/hyroxworkouts',
    label: 'Hyrox Workout Generator',
    description:
      'Generate workouts to train for your next Hyrox competition. These workouts are focused on improving one of the Hyrox events and transitioning before and after.',
  },
  {
    href: '/deckofcards',
    label: 'Deck of Cards Workout Generator',
    description:
      'Create a random "deck of cards" workout from four selected exercises. Add a bit of uncertainty into your training!',
  },
  {
    href: '/blog',
    label: 'Blog',
    description:
      'Read about my thoughts on training, programming, and other fitness related topics.',
  },
]
