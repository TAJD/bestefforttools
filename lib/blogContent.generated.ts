import type { BlogPostMetadata } from './blog'

export const BLOG_POSTS: BlogPostMetadata[] = [
  {
    slug: '20-minute-workout-quick-wod-templates',
    title: '20-Minute WOD - 5 Quick Workouts That Actually Train You',
    description:
      'Five 20-minute workouts you can run on a lunch break. Pacing strategies, scaling options, and how to pick a 20-minute WOD that matches your goal.',
    date: '2026-04-27T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'Workout Tools',
    tags: ['WOD', 'Quick Workouts', 'AMRAP', 'EMOM', 'Functional Fitness'],
    image: '/blog/20-minute-workout-quick-wod-templates/opengraph-image',
    readingTime: '8 min read',
    faqs: [
      {
        question: 'Is a 20-minute workout long enough to be effective?',
        answer:
          "Yes, for almost any goal that isn't pure max-strength training. Twenty minutes is long enough to drive a real conditioning stimulus, work two or three movement patterns, and accumulate meaningful volume. The variable that matters more than total time is intensity — a 20-minute workout at sustained 75-85% effort will out-train a 60-minute workout at 50% effort every day of the week.",
      },
      {
        question: "What's the best 20-minute workout structure?",
        answer:
          'For most people, a 20-minute AMRAP or EMOM with a movement triplet (three exercises in rotation) is the sweet spot. AMRAP rewards pacing and gives a clean "rounds completed" score to track over time. EMOM caps intensity by design and is better for beginners or recovery-day work. Avoid 20-minute For-Time workouts unless you\'re experienced — without an external clock structure, most people blow up by minute six and grind through the rest.',
      },
      {
        question: 'Can I do a 20-minute workout every day?',
        answer:
          'You can do moderate-intensity 20-minute workouts daily, but not high-intensity ones. Three to four hard 20-minute sessions per week, plus two or three lighter movement sessions (mobility, walking, easy aerobic), is sustainable for most adults. Stacking five hard 20-minute sessions in a row for months is how you accumulate the small overuse injuries that derail training.',
      },
      {
        question: 'How many calories does a 20-minute workout burn?',
        answer:
          'Most 20-minute mixed-modal WODs burn very roughly 200-350 calories during the workout for a 70-80kg adult, and there is also a smaller post-workout elevation in metabolism (the "afterburn"). These are rough estimates; the number varies enormously with intensity, body weight, and movement selection. Don\'t program around calorie burn — program around the adaptation you want.',
      },
      {
        question: 'What equipment do I need for a 20-minute WOD?',
        answer:
          'None of the workouts in this guide strictly require equipment. Three of the five use bodyweight only; two use one piece of equipment (a kettlebell or a jump rope). If you have access to dumbbells, a pull-up bar, or a rower, you can substitute up — but the templates work as written for hotel rooms, garages, and any space with a clear two-by-two-meter floor.',
      },
    ],
    howTo: {
      name: 'How to pick and run a 20-minute WOD',
      description:
        'A repeatable five-step procedure for choosing a 20-minute workout format, pacing it, and scoring the result so you can compare sessions over time.',
      totalTime: 'PT20M',
      steps: [
        {
          name: 'Pick the format based on the pacing problem you want to solve',
          text: "Choose AMRAP if you want to learn pacing under a fixed clock, EMOM if you don't trust your pacing yet and want the structure to enforce rest, a chipper if you want a one-and-done finish-or-die challenge, or intervals if you want short hard bouts with built-in recovery between them.",
        },
        {
          name: 'Set the timer and lock the rep counts before you start',
          text: 'Twenty minutes on the clock, rep counts written down where you can see them. Decide once before the workout starts; mid-workout negotiation with the rep scheme is the single fastest way to break the pacing the structure was meant to provide.',
        },
        {
          name: 'Run round 1 at 70-75% effort to anchor your pacing',
          text: 'Round 1 should feel like a warmup. If you finish round 1 at full effort, you went too hard and the next eighteen minutes will be a death march. The first round is calibration, not competition.',
        },
        {
          name: 'Hold steady through rounds 2 to 7 and decide the workout in the back half',
          text: "The middle rounds are where most people fade. Maintain the round-1 pace until the last quarter of the time cap, then push the final stretch if anything's left. The workout is won or lost in minutes 12 to 18, not minute 1.",
        },
        {
          name: 'Score the result honestly and compare against the same WOD next month',
          text: 'Total rounds plus reps for AMRAPs, total time for chippers, completed-or-broke for EMOMs. Write the number down. The whole point of a templated WOD is that running it again in four weeks tells you whether your conditioning has actually moved.',
        },
      ],
    },
  },
  {
    slug: 'amrap-vs-emom-vs-21-15-9-workout-formats-explained',
    title: 'AMRAP vs EMOM vs 21-15-9 - Workout Formats Explained',
    description:
      'AMRAP, EMOM, 21-15-9, and Total Reps explained side by side. When to pick each format, how to pace it, and worked examples for every level.',
    date: '2026-04-28T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'Training Science',
    tags: ['WOD Programming', 'AMRAP', 'EMOM', '21-15-9', 'Functional Fitness'],
    image: '/blog/amrap-vs-emom-vs-21-15-9-workout-formats-explained/opengraph-image',
    readingTime: '9 min read',
    faqs: [
      {
        question: 'What does AMRAP mean in CrossFit?',
        answer:
          'AMRAP stands for "As Many Rounds As Possible". You set a clock (typically 5-20 minutes), perform a fixed sequence of movements, and count how many complete rounds plus extra reps you finish before time runs out. The format rewards consistent pacing — going out too fast in an AMRAP almost always costs you total rounds.',
      },
      {
        question: 'What does EMOM mean and how does it differ from AMRAP?',
        answer:
          'EMOM stands for "Every Minute on the Minute". You perform a prescribed amount of work at the start of each minute and rest the remainder until the next minute begins. Unlike AMRAP (where rest is self-managed), EMOM\'s rest is whatever is left of each minute, so faster work earns more rest. AMRAP measures how much you can do; EMOM measures whether you can repeat a target output across many rounds without breaking down.',
      },
      {
        question: 'What is a 21-15-9 workout?',
        answer:
          '21-15-9 is a descending rep scheme — do 21 reps of every movement, then 15 reps of every movement, then 9 reps. The format is scored "for time", meaning you finish all three rounds as fast as possible. It rewards pacing because the round of 9 feels easy on paper but is the hardest in practice as accumulated fatigue compounds. The classic example is "Fran" — 21-15-9 thrusters and pull-ups.',
      },
      {
        question: 'Should beginners start with AMRAP, EMOM, or For Time?',
        answer:
          'Beginners should start with EMOM. The structure prevents the most common beginner mistake — going too hard, blowing up in two minutes, and grinding through the rest of the workout with broken form. EMOM forces rest, caps intensity, and produces a much cleaner first month of training than AMRAP or For-Time formats.',
      },
      {
        question: 'Which format burns the most calories?',
        answer:
          'For a fixed time window, AMRAP and For Time produce roughly equivalent calorie burn — both push toward maximum work output in the time available. EMOM burns less per session because it caps intensity by structure. But "calories burned" is the wrong target for programming; pick the format that matches the adaptation you\'re chasing (pacing, density, recovery, mental push) and let calorie burn follow.',
      },
    ],
  },
  {
    slug: 'april-2026-programming-kb-pentathlon-hyrox',
    title: 'April 2026 Programming — KB Pentathlon & Hyrox Block',
    description:
      'A month of kettlebell strength and conditioning, low-intensity cardio, gym work, and Hyrox capacity — built around autoregulation and two concrete benchmarks.',
    date: '2026-04-01T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'Programming',
    tags: [
      'Programming',
      'Monthly Plan',
      'Kettlebell',
      'HYROX',
      'KB Pentathlon',
      'Autoregulation',
      'Work Capacity',
    ],
    image: '/blog/april-2026-programming-kb-pentathlon-hyrox/opengraph-image',
    readingTime: '6 min read',
  },
  {
    slug: 'bodyweight-workout-generator-no-equipment-wods',
    title: 'Bodyweight Workout Generator - 6 No-Equipment WODs',
    description:
      'Bodyweight WODs you can do anywhere. 6 no-equipment workout templates from 4 to 20 minutes, plus how to program your own without weights.',
    date: '2026-04-25T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'Workout Tools',
    tags: ['Bodyweight', 'No Equipment', 'WOD', 'Travel Workouts', 'Functional Fitness'],
    image: '/blog/bodyweight-workout-generator-no-equipment-wods/opengraph-image',
    readingTime: '8 min read',
    faqs: [
      {
        question: 'Can you build muscle with bodyweight WODs?',
        answer:
          'Yes, up to a point. Bodyweight workouts build muscular endurance and lean mass for beginners and intermediates by driving high time-under-tension at moderate-to-high rep ranges. Once you can do 25+ strict push-ups in a set, hypertrophy gains slow without external loading or harder progressions (archer push-ups, pseudo-planche, single-leg squats). For the first 6-12 months of training, well-programmed bodyweight WODs are enough.',
      },
      {
        question: 'How long should a bodyweight WOD be?',
        answer:
          "8 to 15 minutes is the sweet spot. Shorter than 8 and you don't accumulate enough volume to drive adaptation. Longer than 15 with bodyweight movements means most people are no longer at WOD intensity — they're just doing exercise at a moderate pace. If you want longer, switch to a chipper format (one round, descending sets) instead of repeating rounds.",
      },
      {
        question: "What's the best bodyweight WOD format for beginners?",
        answer:
          'A couplet (two movements) in an AMRAP for 8-10 minutes. Two movements means simple pacing, two minutes is a manageable round, and AMRAP self-scales — strong athletes get more rounds, beginners get fewer. The classic 10-minute AMRAP of 10 push-ups + 15 air squats is a real workout that fits in a hotel room and tells you exactly where your conditioning sits.',
      },
      {
        question: 'How do I make bodyweight WODs harder once they get easy?',
        answer:
          "Three levers in order. First, add reps or rounds. Second, swap the movement for a harder variant (push-ups → archer push-ups → pseudo-planche; squats → pistol progressions; sit-ups → V-ups). Third, add a tempo — 3-second descents on every rep doubles the stimulus without adding any equipment. If all three are exhausted, you've outgrown bodyweight-only and need to introduce loading.",
      },
      {
        question: 'Are bodyweight WODs effective without a pull-up bar?',
        answer:
          "Mostly, but with a known gap. The pull-up family covers the entire vertical-pull movement pattern and there's no clean bodyweight substitute without a bar. Inverted rows under a sturdy table get you partway. If you train without a bar long-term, plan to add one (a doorway pull-up bar costs less than one month of gym membership) — the asymmetry between push volume and pull volume will eventually show up as posture and shoulder issues.",
      },
    ],
    howTo: {
      name: 'How to build a balanced bodyweight WOD',
      description:
        'A five-step procedure for assembling a bodyweight workout that covers the right movement patterns, fits your time window, and gives a comparable score over time.',
      totalTime: 'PT15M',
      steps: [
        {
          name: 'Pick a time cap between 4 and 20 minutes',
          text: 'Eight to fifteen minutes is the sweet spot for most adults. Shorter than four leaves no room for accumulation; longer than twenty turns most bodyweight WODs into moderate-pace exercise rather than real conditioning work.',
        },
        {
          name: 'Pick movements that cover push, squat, and core or cardio',
          text: 'One push (push-ups, pike push-ups, dips), one squat (air squats, lunges, jump squats), and one core or cardio piece (sit-ups, mountain climbers, burpees). Three movements in rotation balances the workout without overloading any single pattern.',
        },
        {
          name: 'Choose a structure that matches your goal',
          text: "AMRAP for pacing practice, EMOM to enforce rest and cap intensity, or a chipper for a one-and-done finisher. Pick once before you start and don't change mid-workout.",
        },
        {
          name: 'Pace round 1 at 75-80% effort and hold steady',
          text: 'Round 1 is calibration. If your pace in round 2 dropped 30 percent from round 1, you went too hard out of the gate. The whole back half of the workout depends on the discipline of round 1.',
        },
        {
          name: 'Track the score and compare against the same WOD in 4 weeks',
          text: 'Total rounds plus reps for AMRAPs, total time for chippers, complete-or-break for EMOMs. The number is the only honest read on whether your conditioning is actually improving across weeks of training.',
        },
      ],
    },
  },
  {
    slug: 'complete-guide-to-hyrox-training',
    title: 'The Complete Guide to HYROX Training',
    description:
      'Everything you need to train for HYROX — the 8-run/8-station format, how to structure your training week, station-by-station tips, and a race-day pacing plan.',
    date: '2026-06-10T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'HYROX',
    tags: [
      'HYROX',
      'Race Preparation',
      'Competition Training',
      'Functional Fitness',
      'Training Plan',
    ],
    image: '/blog/complete-guide-to-hyrox-training/opengraph-image',
    readingTime: '13 min read',
    faqs: [
      {
        question: 'What is HYROX?',
        answer:
          'HYROX is a fitness race made up of 8 × 1 km runs, each followed by a functional workout station, always in the same order. It is run indoors and finishes with 100 wall balls, so every athlete competes over an identical course regardless of venue.',
      },
      {
        question: "How long does a HYROX race take and what's a good time?",
        answer:
          'Most recreational athletes finish an Open-division race somewhere between 1:30:00 and 2:00:00. Sub-1:15:00 is competitive and sub-1:00:00 is elite. Your finish time depends far more on your running and your transitions than on raw strength at any single station.',
      },
      {
        question: 'How do I start training for HYROX?',
        answer:
          'Start by building an aerobic base you can run on, then add the eight station movements and, crucially, practise running on tired legs. A structured beginner block removes the guesswork — see our 8-week HYROX training plan for a day-by-day progression.',
      },
      {
        question: 'How many days a week should I train for HYROX?',
        answer:
          'Three to five sessions a week is enough for most people. A workable split is two runs, one or two strength or station sessions, and one compromised-running session that combines the two. Quality and consistency matter more than volume.',
      },
      {
        question: 'Do I need a gym to train for HYROX?',
        answer:
          'No. You can build most of your HYROX fitness at home with a few basics and some creativity around the sled. A full commercial setup helps you rehearse the exact stations, but it is not a requirement to start — see our at-home training guide.',
      },
      {
        question: "What's the difference between the Open and Pro divisions?",
        answer:
          'Pro uses heavier sled loads and wall ball weights than Open, and is aimed at experienced, stronger athletes. The race format, distances, and station order are identical — only the loading changes. Full weights are covered in our HYROX equipment guide.',
      },
    ],
  },
  {
    slug: 'core-activation-daily-routine-unlock-strength',
    title: 'Core Activation - 5-Minute Daily Routine for Real Strength',
    description:
      'Discover 4 core training truths that transform lifting, plus a free daily activation routine with 10 movement patterns to wake your deep stabilizers.',
    date: '2025-11-13T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'Training Science',
    tags: [
      'Core Training',
      'Strength Training',
      'Movement Quality',
      'Daily Routine',
      'Training Tools',
    ],
    image: '/blog/core-activation-daily-routine-unlock-strength/opengraph-image',
    readingTime: '11 min read',
  },
  {
    slug: 'deck-of-cards-workout-generator-random-training',
    title: 'Deck of Cards Workout Generator - Random Training',
    description:
      'Create unpredictable workouts with a virtual deck of cards. Assign one exercise per suit, deal cards for reps, and let chance program the WOD for you.',
    date: '2025-11-12T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'Workout Tools',
    tags: [
      'Deck of Cards',
      'Random Workouts',
      'Home Fitness',
      'Training Variety',
      'Mental Toughness',
    ],
    image: '/blog/deck-of-cards-workout-generator-random-training/opengraph-image',
    readingTime: '12 min read',
  },
  {
    slug: 'dumbbell-only-workouts-one-pair-wods',
    title: 'Dumbbell-Only Workouts - 6 WODs With One Pair of Dumbbells',
    description:
      'Programming WODs around a single pair of dumbbells. Six ready-made workouts, the movement library to draw from, and how to scale without changing weight.',
    date: '2026-04-26T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'Workout Tools',
    tags: ['Dumbbell', 'Home Gym', 'WOD', 'Functional Fitness', 'Travel Workouts'],
    image: '/blog/dumbbell-only-workouts-one-pair-wods/opengraph-image',
    readingTime: '8 min read',
    faqs: [
      {
        question: 'Can you build muscle with just one pair of dumbbells?',
        answer:
          'Yes, especially in the first 12-18 months of training. A single pair of moderate dumbbells (15-25kg per hand for most adults) covers every major movement pattern — push, pull, hinge, squat, carry — with enough load to drive hypertrophy at 8-15 reps. Past the intermediate stage, single-pair training caps your max-strength ceiling, but for general fitness and conditioning, one pair is plenty.',
      },
      {
        question: "What weight dumbbells should I buy if I'm only buying one pair?",
        answer:
          'For most adults training for general fitness, a pair in the 15-22.5kg (35-50lb) range is the sweet spot. Light enough that you can do high-rep dumbbell snatches, kettlebell-style swings, and presses. Heavy enough that goblet squats and deadlifts still feel like working sets. Adjustable dumbbells with plates are a smart upgrade if you can afford them — you get a wider load range without the floor space of multiple pairs.',
      },
      {
        question: 'How do you scale a dumbbell WOD without changing the weight?',
        answer:
          "Three levers, in order. First, change the rep count — adding 30% more reps doubles the conditioning stimulus without touching the weight. Second, change the tempo — a 3-second descent on every rep doubles time-under-tension at the same load. Third, change the movement — single-arm dumbbell variants are 30-40% harder than two-arm versions because of the anti-rotation core demand. A workout that gets too easy doesn't need heavier dumbbells; it needs harder programming.",
      },
      {
        question: 'Are dumbbells better than kettlebells for WODs?',
        answer:
          "Neither is better — they're different tools. Kettlebells excel at ballistic movements (swings, snatches, cleans) because the offset center of mass loads the hinge pattern naturally. Dumbbells excel at unilateral pressing, rowing, and bilateral squat/deadlift variants because the symmetric weight is easier to position. If you can only own one tool for WODs, kettlebells edge out dumbbells for pure conditioning. If you want one tool that covers strength, hypertrophy, and conditioning equally well, dumbbells win.",
      },
      {
        question: 'Can you do CrossFit-style WODs with only dumbbells?',
        answer:
          "Yes — CrossFit Open programming has included single-dumbbell WODs every year since 2017 (the famous DT, Karen, and Dumbbell Fran variants). Most barbell movements have a clean dumbbell substitute: thrusters, deadlifts, snatches, cleans, presses. The only patterns that don't translate cleanly are barbell back squats (use a goblet squat) and pure Olympic-lifting work (where the technique demands of barbells differ enough that dumbbell substitutes train a different skill).",
      },
    ],
    howTo: {
      name: 'How to build a single-pair dumbbell WOD',
      description:
        'A five-step procedure for programming a workout around one pair of dumbbells, picking movements that share a load, and scaling without changing weights mid-WOD.',
      totalTime: 'PT15M',
      steps: [
        {
          name: 'Pick one weight you can use across every movement in the WOD',
          text: "The constraint that defines single-pair training. Choose a weight that's heavy enough for goblet squats and deadlifts but light enough to overhead press for the planned rep count. If you can't press it, the WOD is too heavy; if it doesn't tax the squats, it's too light.",
        },
        {
          name: 'Choose movements covering push, pull, squat, and hinge',
          text: 'Dumbbell push (press, push press, thruster), pull (renegade row, single-arm row), squat (goblet squat, front-rack squat), and hinge (Romanian deadlift, dumbbell snatch). Two or three patterns in a couplet or triplet — never all four in one workout, the volume balloons too fast.',
        },
        {
          name: 'Pick a structure based on your goal',
          text: "Couplet AMRAP for pure conditioning, EMOM if you want enforced rest and a hard cap on intensity, or a chipper if you want one descending list and a finish line. Devil's-press sprints and manmaker AMRAPs cover the full-body density end of the spectrum.",
        },
        {
          name: 'Pace by grip — your hands fail before your lungs',
          text: 'Single-pair training collapses when grip dies. Plan unbroken sets at numbers your forearms can hold, not numbers your cardio could push. Chalk helps; rest periods that protect grip help more.',
        },
        {
          name: 'Scale by reps or tempo, never by changing weights mid-workout',
          text: 'If round 3 is grinding, drop the rep target by 20 percent for the remaining rounds. If the WOD becomes too easy across weeks, slow tempo to 3-second descents or swap to single-arm variants. Mid-workout weight changes break the comparison the WOD is meant to enable.',
        },
      ],
    },
  },
  {
    slug: 'free-workout-generator-custom-wod-creator',
    title: "How to Build a Balanced WOD - A Beginner's Programming Guide",
    description:
      'Learn to program your own functional fitness WOD from scratch. Pick a focus, format, time cap, and equipment to build balanced random workouts.',
    date: '2025-11-12T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'Training Science',
    tags: ['WOD Programming', 'WOD', 'Functional Fitness', 'AMRAP', '21-15-9'],
    image: '/blog/free-workout-generator-custom-wod-creator/opengraph-image',
    readingTime: '8 min read',
    faqs: [
      {
        question: 'What makes a WOD "balanced"?',
        answer:
          "A balanced WOD covers complementary movement patterns (push and pull, or hinge and squat), keeps modality mix sensible (don't pair two grip-heavy movements that fail at the same time), and lands its rep counts inside a realistic time domain. The goal is sustained intensity through to the final rep, not a workout that crushes you in two minutes or drags out into junk volume.",
      },
      {
        question: 'How long should a WOD be?',
        answer:
          'Most random WODs sit between 5 and 20 minutes. Under 5 minutes is a finisher or sprint. 5-10 minutes is the classic short-and-savage stimulus. 10-15 minutes is the standard "metcon" length where pacing matters. 15-20+ minutes shifts toward conditioning and engine work. Beginners should start at 5-8 minutes — long workouts with broken form do more harm than good.',
      },
      {
        question: 'How do I pick between AMRAP, For Time, and 21-15-9?',
        answer:
          'AMRAP rewards consistent pacing — pick it when you want to learn to hold a steady output. For Time rewards strategy and mental push — pick it when you want a clear PR target. 21-15-9 is a descending-rep classic that turns brutal at the end as the reps drop and the pace temptation rises — pick it when you want a benchmark structure to repeat over months.',
      },
      {
        question: 'Can I use a workout generator instead of programming my own?',
        answer:
          "Yes — and for most general-fitness lifters, you should. A good generator filters exercises by your equipment, balances the movement mix, and scales rep counts to your time cap automatically. The tradeoff is that it can't account for your weekly volume, recovery state, or specific weaknesses, so use it as your random-workout source and layer your own strength work or sport-specific training around it.",
      },
    ],
  },
  {
    slug: 'hotel-room-workouts-travel-wods-small-space',
    title: 'Hotel-Room Workouts - 5 Travel WODs for Tiny Spaces',
    description:
      'Five travel-friendly WODs that fit in a hotel room. Programmed for two-by-two-meter floors, no equipment, and noise-conscious neighbors.',
    date: '2026-04-29T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'Workout Tools',
    tags: ['Travel Workouts', 'Hotel Workouts', 'Bodyweight', 'WOD', 'Functional Fitness'],
    image: '/blog/hotel-room-workouts-travel-wods-small-space/opengraph-image',
    readingTime: '8 min read',
    faqs: [
      {
        question: 'How much space do you need for a hotel-room workout?',
        answer:
          'Two by two meters of clear floor — roughly the size of a queen bed — is enough for almost any bodyweight WOD. You can do push-ups, squats, lunges, sit-ups, and most plank variants in that footprint. The only common movements that need more space are walking lunges (sub reverse lunges in place) and burpees with a real jump (sub squat-thrust step-backs if the ceiling is low).',
      },
      {
        question: 'Can you do an effective workout without any equipment?',
        answer:
          'Yes. The constraint people miss is that effective bodyweight training is about density and tempo, not equipment. A 12-minute AMRAP of bodyweight movements done at high pace produces a real conditioning stimulus regardless of whether you have weights. The reason most "hotel workouts" feel weak is that people pace them like a stretching routine, not a workout.',
      },
      {
        question: 'How do you do a hotel-room workout without bothering neighbors?',
        answer:
          "Avoid jumping movements (burpees, jump squats, double-unders) and avoid loud impact (ditch the rope, lower into push-ups instead of dropping). Substitute jumping movements with their static equivalents — squats instead of jump squats, step-up burpees instead of jumping burpees. The cardio cost goes down slightly, but the workout stays effective and you don't get a noise complaint. Most hotel rooms have a downstairs neighbor sleeping six hours behind your timezone.",
      },
      {
        question: 'Is it better to use the hotel gym or train in your room?',
        answer:
          'Both work; they solve different problems. Hotel gyms have machines, dumbbells, and cardio equipment but are often crowded, busy, and unpredictable in their hours. Hotel rooms have zero equipment but unlimited availability and total privacy. The right answer is "whichever one you\'ll actually use" — convenience drives consistency, and a 15-minute room workout you do every morning beats a 45-minute gym session you skip three days out of five.',
      },
      {
        question: 'How long should a travel WOD be?',
        answer:
          "Eight to fifteen minutes is the sweet spot for hotel workouts. Long enough to drive a real stimulus, short enough that you'll actually do it on a travel day when you're tired, jet-lagged, or pressed for time. Travel is the single biggest disruptor to most people's training consistency. The shorter and simpler you make the workout, the more likely it survives the trip.",
      },
    ],
  },
  {
    slug: 'how-to-pace-a-hyrox-race',
    title: 'How to Pace a HYROX Race (with a Real 1:30:00 Example)',
    description:
      'A practical guide to HYROX race-day pacing strategy — what splits to target, how to balance runs and stations, and how to use the free pacing calculator to build your plan.',
    date: '2026-05-29T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'HYROX',
    tags: ['HYROX', 'Pacing Strategy', 'Race Day Tips', 'Race Preparation', 'Competition Training'],
    image: '/blog/how-to-pace-a-hyrox-race/opengraph-image',
    readingTime: '7 min read',
    faqs: [
      {
        question: 'How long is each run in a HYROX race?',
        answer:
          'Every run in HYROX is exactly 1 km. There are 8 runs in total, giving 8 km of running spread across the race.',
      },
      {
        question: 'Should I go out fast on the first run in HYROX?',
        answer:
          'No. Going out hard on Run 1 raises your heart rate before the first station and almost always costs you time later in the race. Aim to run the first 2–3 kms at or slightly slower than your target run pace.',
      },
      {
        question: 'How do I calculate my HYROX run pace?',
        answer:
          'Divide your total goal time by 17 segments, then adjust for the run/station split that matches your strengths. The HYROX Pacing Calculator does this automatically and accounts for your division and run-vs-station bias.',
      },
      {
        question: 'What is a good HYROX finish time for beginners?',
        answer:
          'For the Open division, 1:30:00 to 2:00:00 is a realistic first-race target for most recreational athletes with a solid fitness base. Sub-1:15:00 is competitive; sub-1:00:00 is elite.',
      },
      {
        question: 'What are the 8 stations in HYROX order?',
        answer:
          'In official race order — SkiErg (1000m), Sled Push (50m), Sled Pull (50m), Burpee Broad Jumps (80m), Rowing (1000m), Farmers Carry (200m), Sandbag Lunges (100m), Wall Balls (100 reps).',
      },
    ],
  },
  {
    slug: 'hyrox-workout-generator-race-training-tool',
    title: 'HYROX Workout Generator - Train Smarter for Race Day',
    description:
      'Generate optimized HYROX workouts with time-based algorithms that match race-day pacing. Drill transitions, balance station endurance, and rehearse splits.',
    date: '2025-11-12T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'HYROX',
    tags: [
      'HYROX',
      'Training Tools',
      'Race Preparation',
      'Workout Generator',
      'Competition Training',
    ],
    image: '/blog/hyrox-workout-generator-race-training-tool/opengraph-image',
    readingTime: '12 min read',
  },
  {
    slug: 'kettlebell-complex-workouts-how-to-program',
    title: 'Kettlebell Complex Workouts: Weight, Rounds and Rest',
    description:
      'How to turn a kettlebell complex into a session — choosing bell weight, rounds, rest and format for strength, strength endurance or conditioning.',
    date: '2026-09-27T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'Programming',
    tags: ['Kettlebell', 'Kettlebell Training', 'Strength Training', 'Strength Endurance'],
    image: '/blog/kettlebell-complex-workouts-how-to-program/opengraph-image',
    readingTime: '7 min read',
    faqs: [
      {
        question: 'How heavy should my kettlebell be for a complex?',
        answer:
          'Pick the bell for the hardest movement in the chain, not the easiest. If the complex contains a strict press, the bell is one you can press for a few more reps than the complex asks for. Everything else in the chain will feel light, and that is correct — the weakest link sets the load.',
      },
      {
        question: 'How many rounds of a kettlebell complex should I do?',
        answer:
          'Three to six rounds covers most goals. Heavier bells and fewer reps suit three to five rounds with full rest; lighter bells and more reps suit five to eight rounds on a clock. Stop a round early when technique goes rather than grinding out the last reps.',
      },
      {
        question: 'How long should I rest between kettlebell complexes?',
        answer:
          'For strength, rest until you could repeat the round at the same quality — often two to three minutes. For strength endurance, 60 to 90 seconds. For conditioning, let the clock decide: an EMOM or a fixed time block sets the rest for you.',
      },
      {
        question: 'Do I do both sides on a single kettlebell complex?',
        answer:
          'Yes. Complete the whole chain on one side, switch hands, and complete it on the other. Count both sides as one round and rest after the second side.',
      },
      {
        question: 'How often can I train kettlebell complexes?',
        answer:
          'Two or three times a week works for most people, either as the main piece of a session or as a short finisher after strength work. Keep at least a day between heavy complex sessions.',
      },
    ],
  },
  {
    slug: 'lock-base-5',
    title: 'The Lock Base 5 - 8-Minute Daily Core Routine',
    description:
      "Dr. Aaron Horschig's 8-minute core activation routine. Wake up deep core stabilizers and glutes before training with the Lock Base 5 sequence.",
    date: '2025-11-24T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'Training Science',
    tags: [
      'Lock Base 5',
      'Core Activation',
      'Squat University',
      'Aaron Horschig',
      'Daily Routine',
      'Pre-Workout',
      'Core Warmup',
      'Glute Activation',
    ],
    image: '/blog/lock-base-5/opengraph-image',
    readingTime: '7 min read',
  },
  {
    slug: 'shareable-workout-link-coach-athlete-handoff',
    title: 'Shareable Workout Links — A Faster Coach-to-Athlete Handoff',
    description:
      'Share a configured workout with a single URL. How the permalink encodes your setup, plus three workflows it unlocks for coaches, athletes, and groups.',
    date: '2026-04-30T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'Product',
    tags: ['Product', 'Workout Generator', 'Coaching', 'Sharing'],
    image: '/blog/shareable-workout-link-coach-athlete-handoff/opengraph-image',
    readingTime: '6 min read',
    faqs: [
      {
        question: 'What does the shareable workout link encode?',
        answer:
          'The link captures every choice you made in the generator: focus (total/upper/lower), workout type (couplet, triplet, AMRAP, EMOM, 21-15-9, total-reps), target time, the equipment shortlist or preset, and any EMOM-specific options like interval and total minutes. Hyrox WOD mode permalinks add the format, station selection, and timing parameters. The actual exercises chosen by the random seed are not stored — every visit re-rolls a fresh workout from the same setup.',
      },
      {
        question: 'Does the link save the exact exercises I generated?',
        answer:
          'No. The link saves the configuration, not the output. When someone opens your link, the generator hydrates with your settings and produces a fresh workout on their visit. This is intentional — the value of the link is the recipe, not a frozen meal. If you want to send a specific workout someone has to perform exactly as you ran it, copy-paste the generated text. If you want them to train under the same constraints you used, send the link.',
      },
      {
        question:
          'Can a coach send the same link to multiple athletes and have them get different workouts?',
        answer:
          'Yes — that is the typical use case. The link encodes the constraints (focus, equipment, time, format), and each athlete who opens it generates their own workout from those constraints. Twenty athletes, twenty different sessions, all matching the same brief. Re-rolling on the same device also produces a new workout while keeping the setup intact.',
      },
      {
        question: 'Is anything private about a workout link?',
        answer:
          "No. The link is a public URL — anyone who has it can hydrate the same generator setup. There is no authentication, no expiration, and no usage tracking on the link itself. That is by design — the link is meant to be passed around freely. Don't put anything sensitive in a workout configuration (you can't, but the principle holds).",
      },
      {
        question: 'Does the shareable link work for Hyrox WOD mode?',
        answer:
          'Yes. The Hyrox WOD generator at /hyrox-workout-generator now has its own Share button that encodes the format (AMRAP, EMOM, 21-15-9, intervals), the stations you picked, and the timing parameters. Open the link and the modal pops up pre-populated. Useful for sharing a couplet you like or pinning a favorite EMOM rotation.',
      },
    ],
  },
  {
    slug: 'thoracic-spine-mobility-exercises-upper-back',
    title: 'Thoracic Spine Mobility - 6 Essential Exercises for Upper Back Freedom',
    description:
      'Unlock shoulder function and eliminate upper back stiffness with these 6 progressive thoracic spine mobility exercises. Complete warm-up sequence included.',
    date: '2025-11-21T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'Mobility',
    tags: [
      'Thoracic Mobility',
      'Upper Back',
      'Shoulder Health',
      'Mobility Exercises',
      'Warm-up',
      'Kettlebell Training',
    ],
    image: '/blog/thoracic-spine-mobility-exercises-upper-back/opengraph-image',
    readingTime: '9 min read',
  },
  {
    slug: 'what-is-athx',
    title: 'What Is ATHX? The Hybrid Fitness Competition Explained (Format & Scoring)',
    description:
      "ATHX is a 2.5-hour hybrid competition across six zones—only three scored. Here's the 2026 format, rank-sum scoring, loads vs tonnage, and ATHX vs HYROX.",
    date: '2026-06-09T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'ATHX',
    tags: ['ATHX', 'Hybrid Fitness', 'Competition', 'ATHX vs HYROX', 'Functional Fitness'],
    image: '/blog/what-is-athx/opengraph-image',
    readingTime: '9 min read',
    faqs: [
      {
        question: 'What is ATHX?',
        answer:
          'ATHX is a 2.5-hour continuous hybrid fitness competition powered by adidas. Athletes move through six zones—Warm-Up, Strength, Refuel, Endurance, Recovery, and MetCon X—but only the three scored zones (Strength, Endurance, MetCon X) determine your placing.',
      },
      {
        question: 'How is ATHX scored?',
        answer:
          'ATHX uses a rank-sum system. Each scored zone gives you a placing; those three placings are added together to form your Points total. Lowest Points wins. A competitor who finishes 4th in every zone (12 Points) beats a specialist who wins one zone but finishes 10th in another.',
      },
      {
        question: 'What is the difference between ATHX and HYROX?',
        answer:
          'HYROX is a fixed race—1 km run plus a functional station, repeated eight times—scored by finish time. ATHX tests three separate athletic qualities (max strength, max-distance endurance, a timed chipper) scored independently via rank-sum. They share athletes but require fundamentally different preparation.',
      },
      {
        question: 'What are the ATHX divisions?',
        answer:
          'The verified 2026 individual divisions are ATHX (standard) and PRO. LITE is a Pairs-only division, and Pairs/Teams is its own format. Within each division there are separate loads and standards for male and female athletes. Age-group rules were not publicly confirmed at the time of writing.',
      },
      {
        question: 'When is ATHX coming to the US?',
        answer:
          "ATHX's US debut is the ATHX Invitational at Miami Beach, March 21–22, 2026, powered by adidas. Check athxgames.com for the current event schedule.",
      },
      {
        question: 'Does ATHX use total weight or tonnage for the Strength score?',
        answer:
          'Total weight (loads), not tonnage. Your Strength score is the sum of the heaviest bar in each lift—your best strict press + your best squat load + your best deadlift load. The deadlift is not scored as load × 5 reps. Adding 5 kg to any one of the three lifts is worth exactly the same as adding 5 kg to any other.',
      },
    ],
  },
  {
    slug: 'work-capacity-training-complete-guide',
    title: 'Work Capacity Training - Complete Guide to Lasting Endurance',
    description:
      'Master work capacity with proven methodologies, progressive training schemes, and 11 benchmark WODs to test conditioning.',
    date: '2025-11-18T00:00:00.000Z',
    author: 'Iron Volume',
    category: 'Training Science',
    tags: [
      'Work Capacity',
      'Conditioning',
      'AMRAP',
      'EMOM',
      'Training Methodology',
      'Strength Endurance',
      'Rucking',
      'GORUCK',
    ],
    image: '/blog/work-capacity-training-complete-guide/opengraph-image',
    readingTime: '11 min read',
    faqs: [
      {
        question: 'What is work capacity in fitness training?',
        answer:
          'Work capacity is the ability to perform extended bouts of cardiorespiratory and muscular stress at high, submaximal levels. It is gym-based, single or multi-modal, high-intensity effort that typically lasts up to about 30 minutes. Shorter efforts lean on anaerobic energy and longer ones are mostly aerobic, and the training teaches you to sustain output as fatigue builds.',
      },
      {
        question: 'How is work capacity different from cardio or strength training?',
        answer:
          'Cardio focuses on aerobic capacity and strength training focuses on producing maximum force. Work capacity sits between them — it blends aerobic base, sprint cardio, raw strength, strength endurance, and mental fitness so you can sustain hard effort under fatigue rather than excelling at any single quality in isolation.',
      },
      {
        question: 'How often should I train work capacity?',
        answer:
          'Most people see steady progress with two or three dedicated work-capacity sessions per week, leaving the other days for strength, mobility, or low-intensity aerobic work. Stack two consecutive hard sessions only if your recovery is dialled in; otherwise space them with a lower-intensity day in between.',
      },
      {
        question: 'How do AMRAP and EMOM workouts build work capacity?',
        answer:
          'AMRAP (as many rounds as possible) trains pacing under accumulated fatigue, while EMOM (every minute on the minute) imposes a fixed work-to-rest ratio that improves recovery between bouts. Together they cover both the sustain-the-effort and recover-fast-enough sides of conditioning.',
      },
    ],
  },
]
