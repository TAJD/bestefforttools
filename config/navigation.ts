import { NavigationItem } from '@/types/navigation'

export const navigationItems: NavigationItem[] = [
  {
    href: '/',
    label: 'Home',
    description: '',
  },
  {
    href: '/workout-generator',
    label: 'Workout Generator',
    description:
      'Easily create a warm up, WOD or quick workout plan. Choose the focus, type, time, equipment and exercises to generate a workout that fits your needs. New users can follow the step-by-step tutorial or take an interactive tour.',
  },
  {
    href: '/hyrox-workout-generator',
    label: 'Hyrox Workout Generator',
    description:
      'Generate workouts to train for your next Hyrox competition. These workouts are focused on improving one of the Hyrox events and transitioning before and after.',
  },
  {
    href: '/hyrox-wod',
    label: 'HYROX Workout of the Day',
    description:
      'A free daily HYROX WOD — the same session for everyone, refreshed every day. Browse the last week and read how to use daily WODs in training.',
  },
  {
    href: '/hyrox-pacing-calculator',
    label: 'Hyrox Pacing Calculator',
    description:
      'Calculate per-segment split targets for your HYROX race. Enter your goal time, pick a division, and get a full 16-segment pacing plan with pace targets that sum exactly to your goal.',
  },
  {
    href: '/athx-benchmark-calculator',
    label: 'ATHX Benchmark Calculator',
    description:
      'Estimate your ATHX zone scores: strength total (strict press, back squat, deadlift), endurance distance (alternating run/row), and MetCon X time. Shareable result with per-lift breakdown.',
  },
  {
    href: '/kettlebell-complex-generator',
    label: 'Kettlebell Complex Generator',
    description:
      'Generate kettlebell complexes where the bell never touches down. Each movement starts where the last one finished, ballistic work stays in the first half, and the bell weight is capped by the weakest link in the chain.',
  },
  {
    href: '/kettlebell-wod',
    label: 'Kettlebell Complex of the Day',
    description:
      'A free daily kettlebell complex — the same chain of movements for everyone, refreshed every day. Browse the last week and open any day in the generator.',
  },
  {
    href: '/deckofcards',
    label: 'Deck of Cards Workout Generator',
    description:
      'Create a random "deck of cards" workout from four selected exercises. Add a bit of uncertainty into your training!',
  },
  {
    href: '/core-activation',
    label: 'Core Activation',
    description:
      'Daily core activation exercises targeting different movement patterns. Get 3 exercises from distinct modalities - choose between exercises or yoga poses.',
  },
  {
    href: '/blog',
    label: 'Blog',
    description:
      'Expert fitness guides, HYROX training tips, CrossFit WOD strategies, and workout programming advice for athletes of all levels.',
  },
  {
    href: '/history',
    label: 'History',
    description:
      'Your recent workouts, current and longest streak, and a 30-day activity chart — built from local history. Replay any past session by seed.',
  },
  {
    href: '/goals',
    label: 'Goals',
    description:
      'Set weekly session, monthly volume, and streak targets. Progress bars hydrate from local history — no account, no cloud.',
  },
]
