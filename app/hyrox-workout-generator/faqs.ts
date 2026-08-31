export interface Faq {
  question: string
  answer: string
}

export const HYROX_GENERATOR_FAQS: Faq[] = [
  {
    question: 'What is a HYROX WOD?',
    answer:
      'A HYROX WOD (workout of the day) is a training session built around the eight official HYROX stations — ski erg, sled push, sled pull, burpee broad jumps, rowing, farmers carry, sandbag lunges, and wall balls — combined with running. Unlike generic conditioning workouts, a HYROX WOD is designed to mimic or reinforce the demands of race day: repeated transitions between high-intensity running and heavy functional work.',
  },
  {
    question: 'What is the difference between Transition and Generic mode?',
    answer:
      'Transition mode builds a mini race simulation: pick one focal station and the generator constructs a sequence with the adjacent stations from the race order plus a running interval, replicating how those movements feel in sequence on race day. Generic mode lets you mix any stations with the equipment you have, which is better for variety training and station conditioning without the cognitive overhead of race simulation.',
  },
  {
    question: 'How does the race-distance percentage slider work?',
    answer:
      "The slider scales all rep counts and run distances to a fraction of official race volumes — 25%, 50%, 75%, or 100%. Use 25–50% for mid-week accessory sessions and early-cycle training; 75–100% for specific prep weeks or peak testing. This makes periodizing across a full HYROX training cycle straightforward without manually recalculating every station's volume.",
  },
  {
    question: 'What equipment do I need for HYROX training?',
    answer:
      'In Generic mode, tick the equipment boxes to match what your gym has; the generator only selects stations whose required equipment you can actually hit. If your gym lacks a sled, untick it and the generator works around it. Transition mode requires whatever equipment the stations in your chosen transition sequence use.',
  },
  {
    question: 'Can I share a HYROX workout with my training partner?',
    answer:
      'Yes. Every generated workout can be shared as a link that encodes your settings — station selection, percentage, equipment, and random seed — so your training partner opens the same workout in their browser. Useful for remote training partners or for logging a specific session to repeat in future weeks.',
  },
]
