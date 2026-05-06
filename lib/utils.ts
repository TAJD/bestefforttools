import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const debugLog = (message: string) => {
  if (process.env.NODE_ENV === 'development') {
    // cofferdam-ignore: Warning.NoConsoleLog: gated by NODE_ENV check; this is the project's intentional dev-only debug helper
    console.log(message)
  }
}

export function fisherYatesShuffle<T>(array: T[], rng: () => number = Math.random): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}
