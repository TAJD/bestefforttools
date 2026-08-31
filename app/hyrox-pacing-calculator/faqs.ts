export interface Faq {
  question: string
  answer: string
}

export const PACING_FAQS: Faq[] = [
  {
    question: 'What is a HYROX pacing calculator?',
    answer:
      "A HYROX pacing calculator takes your goal finish time and breaks it down into per-segment splits for each of the eight 1 km runs and eight work stations in a standard HYROX race. Iron Volume's calculator uses division-specific benchmarks from historical results data to distribute your total time in a way that matches how fast athletes in your division typically move through each segment.",
  },
  {
    question: 'How are the splits calculated?',
    answer:
      'The calculator uses aggregated HYROX results data to model how much time athletes in your division spend on each station and run leg at a given total time. It then scales these ratios to your goal. The splits always sum exactly to your goal time — there is no rounding error or buffer built in.',
  },
  {
    question: 'What does the Run / Station bias slider do?',
    answer:
      'The bias slider redistributes time between running segments and work stations without changing your total goal time. A negative bias allocates more time to stations and tighter splits to the runs — useful if your running is strong but you fade on the ski erg or sled push. A positive bias gives conservative station targets if you plan to make up time on the run legs.',
  },
  {
    question: 'How reliable are Doubles and Adaptive splits?',
    answer:
      'Splits for Doubles and Adaptive divisions are marked provisional because the available results dataset is smaller than for Open and Pro. They are useful as a rough guide for pacing, but treat them with more caution than Open/Pro splits, which are based on a larger sample of published race data.',
  },
  {
    question: 'Can I use the calculator during race week?',
    answer:
      'Absolutely. Print or screenshot the split table and carry it to the event for mid-race reference or to brief your support team. The share link encodes your goal time, division, and bias setting, so your coach or partner can pull up the exact same plan on their phone at the venue.',
  },
]
