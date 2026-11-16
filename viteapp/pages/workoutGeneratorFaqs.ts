import type { Faq } from '@/lib/structuredData'

export const WOD_FAQS: Faq[] = [
  {
    question: 'What is a WOD generator?',
    answer:
      "A WOD generator (workout of the day generator) creates a randomized but structured training session from a predefined exercise library. Iron Volume's free WOD generator selects movements based on your focus, equipment, and chosen format, then assigns rep counts or time domains calibrated to your target duration.",
  },
  {
    question: 'Can I use this as a CrossFit warm-up generator?',
    answer:
      'Yes. Set the time cap to 5–10 minutes, select Upper or Lower focus, and choose the Bodyweight preset. The generator produces a joint-priming movement sequence at low enough volume to activate the right muscle groups without accumulating fatigue before your main session. Re-roll until you get the movement mix you want.',
  },
  {
    question: 'What workout formats are supported?',
    answer:
      'The generator supports couplet (two movements, AMRAP style), triplet (three movements), 21-15-9 ladders, EMOM (every minute on the minute), total-reps challenges, chippers (one long list done once), rep ladders and pyramids, death-by (add reps every minute until you miss), and every-X-minutes intervals. Each format produces a different training stimulus — couplets favour engine work, 21-15-9 suits strength-to-conditioning transitions, and EMOMs are best for pacing practice.',
  },
  {
    question: 'Does the generator support endurance WODs?',
    answer:
      'Yes. Endurance WODs in Iron Volume combine running or rowing intervals with weighted functional movements to produce longer-duration conditioning sessions. Set a longer time cap and select movements that mix monostructural cardio with loaded exercises to get a session that trains aerobic capacity alongside strength.',
  },
  {
    question: 'Can I save or share my workout?',
    answer:
      'Yes. Generated workouts can be shared as text or as an image via the share menu. Your workout history is saved locally in your browser, and the home screen shows your last session alongside a streak counter. Share a link to send the exact workout — including the random seed — to a training partner so they can replicate the session.',
  },
]
