import type { Faq } from '@/lib/structuredData'

export const KETTLEBELL_COMPLEX_FAQS: Faq[] = [
  {
    question: 'What is a kettlebell complex?',
    answer:
      'A kettlebell complex is a sequence of movements performed back to back without putting the bell down. Because the bell stays in your hands throughout, each movement has to begin in the position the previous one finished in — a clean ends in the rack, so whatever follows must start from the rack. That constraint is what separates a complex from a circuit, where you are free to reset between exercises.',
  },
  {
    question: 'What is the difference between a single and double kettlebell complex?',
    answer:
      'A single kettlebell complex is performed with one bell on one side, then repeated on the other, so each round is really two sets. A double kettlebell complex uses a bell in each hand and works both sides at once. Doubles are heavier overall and drop the movements that only work with one bell, such as the windmill and halo; suitcase lunges become farmer lunges.',
  },
  {
    question: 'How does this generator avoid producing impossible sequences?',
    answer:
      "The generator treats the bell's positions — ground, hang, rack and overhead — as a graph, and each movement as an edge between two positions. It then walks that graph, so every movement it picks is one that can actually start where the last one ended. A random selection would happily produce '5 snatches, 5 front squats', which needs an undocumented bell drop between them. Walking the graph makes that output structurally impossible rather than filtering it out afterwards.",
  },
  {
    question: 'Why are swings, cleans and snatches limited to the first half?',
    answer:
      'Those movements share a single explosive hip drive, and ballistic technique degrades faster under fatigue than grinding strength does — and degrades more dangerously. A sloppy snatch at the end of a long set is a shoulder or a lower back. Confining the ballistic work to the first half of the complex means the fast movements happen while your technique is still intact.',
  },
  {
    question: 'What does the relative load number mean?',
    answer:
      'It is a weighted sum of the reps, where each movement carries a cost per rep reflecting how demanding it is. Use it to compare one generated complex against another — a complex scoring 30 asks more of you than one scoring 18. It is deliberately not a difficulty rating or a calorie figure, because a weighted rep sum cannot support either claim.',
  },
  {
    question: 'How heavy should the bell be for a complex?',
    answer:
      'Load for the weakest link. The whole complex runs at the weight of the hardest single movement in the chain, which is usually a strict press or an overhead squat rather than a swing. This is what makes complexes relatively safe to programme without supervision: if you pick a bell that is too heavy, you physically cannot complete the chain, so the mistake stops the set rather than causing an injury.',
  },
  {
    question: 'What is the grip index?',
    answer:
      'A weighted measure of how much the sequence asks of your hands, based on the grip cost of each movement and the reps prescribed. Grip failure ending a set before the intended training stimulus is the most common way complexes go wrong, so the generator also refuses to stack more than two high-grip movements in a row.',
  },
]
