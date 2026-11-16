import type { Faq } from '@/lib/structuredData'

export const ATHX_FAQS: Faq[] = [
  {
    question: 'What is the ATHX benchmark calculator?',
    answer:
      'The ATHX benchmark calculator turns your strength numbers, run/row paces, and MetCon X rates into estimated ATHX zone scores — the same three metrics athletes are ranked on at a real ATHX event: strength total (kg), endurance distance (m), and MetCon X time (seconds).',
  },
  {
    question: 'Why is the scoring interpretation labeled unverified?',
    answer:
      "The ATHX format is reconstructed from public sources rather than an official scoring document. The 'loads' interpretation of the strength total and the rank-sum aggregation method are both strongly corroborated, but neither is stated verbatim on the official site. We surface that uncertainty rather than present our best guess as fact.",
  },
  {
    question: 'Should I enter my 1RM or my actual rep-max?',
    answer:
      "If you know your actual 3RM back squat or 5RM deadlift, enter it directly using the '3RM' / '5RM' toggle — that's the most accurate input. If you only know your 1RM, the calculator estimates the rep-max load via the Epley formula, which is a common but approximate method.",
  },
  {
    question: 'How is the endurance distance calculated?',
    answer:
      'The calculator simulates the full 22-minute test segment by segment. It starts you on the run (confirmed for individuals), counts full 750m or 1,000m segments, adds a small transition penalty between modalities, and tallies the remaining metres if you run out of time mid-segment.',
  },
  {
    question: 'What are the MetCon X stations?',
    answer:
      'Per the official 2026 workout page: ski erg (45 cal men, 30 cal women), 30 single-arm alternating DB ground-to-overhead, 30m sandbag carry, 30 box jump-overs, 30m dual DB walking lunge, 30m burpee broad jump, and a closing ski erg for the same calories, inside a 25-minute cap. Formats can change, so check athxgames.com/workouts/2026 before competing.',
  },
  {
    question: 'What does the MetCon X time represent?',
    answer:
      'MetCon X is scored by time to complete seven stations. The calculator sums your per-station times — either entered directly as splits or derived from rates you enter — and adds brief transition estimates between stations. If the total exceeds 25 minutes, it reports 1,500s (the cap). Known splits give a more accurate estimate than rate-based entry.',
  },
]
