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
    description: 'Balanced WODs, warm-ups and finishers in one tap — tuned to your kit and time.',
  },
  {
    href: '/hyrox-workout-generator',
    label: 'HYROX Workout Generator',
    description: 'Transition drills, station mixes and HYROX-format WODs.',
  },
  {
    href: '/hyrox-wod',
    label: 'HYROX Workout of the Day',
    description: 'One free HYROX session a day — the same for everyone.',
  },
  {
    href: '/hyrox-pacing-calculator',
    label: 'HYROX Pacing Calculator',
    description: 'Turn a goal time into splits for all 8 runs and 8 stations.',
  },
  {
    href: '/athx-benchmark-calculator',
    label: 'ATHX Benchmark Calculator',
    description: 'Estimate your ATHX strength, endurance and MetCon scores.',
  },
  {
    href: '/kettlebell-complex-generator',
    label: 'Kettlebell Complex Generator',
    description: 'Kettlebell chains where the bell never touches down.',
  },
  {
    href: '/kettlebell-wod',
    label: 'Kettlebell Complex of the Day',
    description: 'One free kettlebell complex a day — the same for everyone.',
  },
  {
    href: '/deckofcards',
    label: 'Deck of Cards Workout Generator',
    description: 'Four exercises, 52 cards, no way to skip the hard ones.',
  },
  {
    href: '/core-activation',
    label: 'Core Activation',
    description: 'Three quick core exercises a day to prime your session.',
  },
  {
    href: '/blog',
    label: 'Blog',
    description: 'Guides on HYROX, WOD strategy and workout programming.',
  },
  {
    href: '/history',
    label: 'History',
    description: 'Your recent sessions, streaks and 30-day activity.',
  },
  {
    href: '/goals',
    label: 'Goals',
    description: 'Weekly, monthly and streak targets — stored on your device.',
  },
]

export interface NavigationGroup {
  label: string
  items: { href: string; label: string }[]
  /** Paths that light up this group as the current section. */
  matches: string[]
}

/**
 * The header shows three groups instead of every page: thirteen flat links
 * overflowed the desktop header below ~1440px.
 */
export const navigationGroups: NavigationGroup[] = [
  {
    label: 'Generate',
    items: [
      { href: '/workout-generator', label: 'Workout Generator' },
      { href: '/hyrox-workout-generator', label: 'HYROX Workout Generator' },
      { href: '/kettlebell-complex-generator', label: 'Kettlebell Complex Generator' },
      { href: '/deckofcards', label: 'Deck of Cards' },
      { href: '/core-activation', label: 'Core Activation' },
      { href: '/hyrox-wod', label: 'HYROX WOD of the Day' },
      { href: '/kettlebell-wod', label: 'Kettlebell Complex of the Day' },
    ],
    matches: [
      '/workout-generator',
      '/hyrox-workout-generator',
      '/kettlebell-complex-generator',
      '/deckofcards',
      '/core-activation',
      '/hyrox-wod',
      '/kettlebell-wod',
    ],
  },
  {
    label: 'Track',
    items: [
      { href: '/history', label: 'Progress' },
      { href: '/hyrox-pacing-calculator', label: 'HYROX Pacing Calculator' },
      { href: '/athx-benchmark-calculator', label: 'ATHX Benchmark Calculator' },
    ],
    matches: ['/history', '/goals', '/hyrox-pacing-calculator', '/athx-benchmark-calculator'],
  },
  {
    label: 'Learn',
    items: [
      { href: '/blog', label: 'Blog' },
      { href: '/about', label: 'About' },
      { href: '/updates', label: "What's new" },
      { href: '/feedback', label: 'Send feedback' },
    ],
    matches: ['/blog', '/about', '/updates', '/open-source', '/feedback'],
  },
]

export function groupIsActive(group: NavigationGroup, path: string): boolean {
  const normalized = path.length > 1 ? path.replace(/\/$/, '') : path
  return group.matches.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  )
}
