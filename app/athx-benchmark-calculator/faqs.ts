export interface Faq {
  question: string
  answer: string
}

export const ATHX_FAQS: Faq[] = [
  {
    question: 'What is ATHX?',
    answer:
      'ATHX is a 2.5-hour hybrid fitness competition with three scored zones: Strength (20 min, three lifts), Endurance (30-min window, 22-min cap, alternating run and row), and MetCon X (30-min window, 25-min cap). Athletes are ranked by rank-sum across all three zones — lowest total placing wins.',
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
      'Based on public sources: ski erg, 30 alternating DB ground-to-overhead, 30m sandbag carry, 30 box jump-overs, DB walking lunge, burpee broad jump, and a closing ski erg. The closing ski erg and the exact lunge / burpee distances for the individual division are not independently verified. Check athxgames.com/workouts/2026 before competing.',
  },
]
