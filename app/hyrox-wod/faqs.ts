import type { Faq } from '@/lib/structuredData'

export const HYROX_WOD_FAQS: Faq[] = [
  {
    question: 'Is the HYROX WOD of the day the same for everyone?',
    answer:
      "Yes. The day's format, station selection, and prescriptions are derived from a seed based on the UTC calendar date, so every visitor sees the identical workout until midnight UTC. That makes it usable as a shared benchmark — post your time against someone else who did the same session that day.",
  },
  {
    question: 'What time does the WOD reset?',
    answer:
      "At midnight UTC. The date shown on the card is the UTC calendar day the workout belongs to, which may already be tomorrow's date if you're checking late in the evening in a timezone ahead of UTC.",
  },
  {
    question: 'What formats does the daily WOD rotate through?',
    answer:
      'AMRAP (as many rounds as possible in a time cap), EMOM (one station per minute, on the minute), 21-15-9 (three descending rounds across two or three stations), and Intervals (fixed work/rest cycles rotating through stations). Which one shows up on a given day is picked deterministically from the date, along with which two to four HYROX stations are used.',
  },
  {
    question: 'Can I generate my own HYROX WOD instead of using today’s?',
    answer:
      'Yes — the HYROX Workout Generator lets you pick the format and stations yourself and generates a fresh, shareable session on demand, rather than the one shared session everyone gets here.',
  },
  {
    question: 'How is this different from the HYROX Workout Generator’s WOD Mode?',
    answer:
      "WOD Mode in the generator produces a new random session every time you click Generate, with your own choice of format and stations. This page shows one fixed, shared workout per day that nobody can regenerate — useful as a daily challenge or a no-decisions session when you don't want to configure anything.",
  },
]
