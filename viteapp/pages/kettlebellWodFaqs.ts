import type { Faq } from '@/lib/structuredData'

export const KETTLEBELL_WOD_FAQS: Faq[] = [
  {
    question: 'What is the kettlebell complex of the day?',
    answer:
      'One kettlebell complex, published once a day and the same for everyone. It is a chain of movements done without setting the bell down, with the bell count, number of movements, rep scheme and opening reps all chosen from the calendar date rather than a random click.',
  },
  {
    question: 'When does the daily complex change?',
    answer:
      'At midnight UTC. Each complex is saved as a snapshot, so a past day keeps the same complex even if the movement list is updated later.',
  },
  {
    question: 'How heavy should the bell be?',
    answer:
      'Load for the hardest single movement in the chain. The weakest link caps the weight for the whole complex, so a press in the sequence makes it a pressing weight, not a swinging weight.',
  },
  {
    question: 'Can I change the bells, length or exclusions?',
    answer:
      'Yes. Open the complex in the Kettlebell Complex Generator to switch between one and two bells, pick two to five movements, leave out overhead work, lunges or high-grip movements, and generate as many alternatives as you like.',
  },
]
