export interface AppUpdate {
  /** YYYY-MM-DD, newest first. */
  date: string
  title: string
  summary: string
  changes: string[]
  links?: { label: string; href: string }[]
  fromFeedback?: true
}

export const APP_UPDATES: AppUpdate[] = [
  {
    date: '2026-12-27',
    title: 'Early taps are no longer lost',
    summary: 'Tapping a button while a page was still loading did nothing.',
    changes: [
      'A button you tap early now shows a dashed outline and runs as soon as the page is ready.',
      'The daily workout pages get ready sooner on slow connections.',
    ],
    links: [{ label: 'HYROX Workout of the Day', href: '/hyrox-wod' }],
  },
  {
    date: '2026-12-27',
    title: "Run today's HYROX workout with a timer",
    summary: 'The daily HYROX page now takes you from start to finish.',
    changes: [
      'Start workout runs a guided timer and saves the session when you finish.',
      'Your streak shows under the workout.',
      "Also today links to the kettlebell complex and core work, with a tick once they're done.",
    ],
    links: [{ label: 'HYROX Workout of the Day', href: '/hyrox-wod' }],
  },
  {
    date: '2026-12-27',
    title: 'Your 30-day chart works',
    summary: 'The Last 30 days chart on History showed a flat line.',
    changes: ['Days you trained now show a bar as tall as the number of sessions.'],
    links: [{ label: 'History', href: '/history' }],
  },
  {
    date: '2026-12-27',
    title: 'Every workout you finish now counts',
    summary: 'History, goals and streaks now include training from all the tools.',
    changes: [
      'Deck of Cards and the HYROX workout timers save to your history when you finish.',
      'HYROX, kettlebell, core and daily workouts have a Mark as done button.',
      'Your streak no longer shows zero in the morning: it only breaks after a full day off.',
    ],
    links: [{ label: 'History', href: '/history' }],
  },
  {
    date: '2026-12-26',
    title: 'Fewer broken pages after an update',
    summary: 'A page opened while we were publishing could load with dead buttons.',
    changes: ['The page now reloads itself once if part of it fails to load.'],
  },
  {
    date: '2026-12-26',
    title: 'Iron Volume is open source',
    summary: 'The code behind the site is licensed under AGPL-3.0.',
    changes: ['The Open source page now links to the code on GitHub.'],
    links: [{ label: 'Open source', href: '/open-source' }],
  },
  {
    date: '2026-12-08',
    title: "Tell us what's missing",
    summary: "At most once a month, What's new and History ask what you'd like us to add.",
    changes: [
      'It sits at the bottom of the page and never appears during a workout.',
      'Tap Not now to skip it. It stays quiet after you answer or skip.',
    ],
  },
  {
    date: '2026-12-08',
    title: 'A better feedback form',
    summary: 'The feedback page now lets you say what kind of note it is and ask for a reply.',
    changes: [
      "Pick Bug, Idea, Something's missing or Praise before you write.",
      'Tick Email me a reply to leave your address. We use it only to answer you.',
    ],
    links: [{ label: 'Send feedback', href: '/feedback' }],
  },
  {
    date: '2026-12-08',
    title: 'Tell us how hard it was',
    summary: 'After you finish a workout, one tap lets us know if it was the right level.',
    changes: [
      'When you finish a workout, choose Too easy, About right or Too hard.',
      'It asks once per workout, and goes quiet for a week after you answer or skip twice.',
    ],
  },
  {
    date: '2026-12-08',
    title: 'Send feedback from the menu',
    summary: 'Tell us what to improve without hunting for an email address.',
    changes: [
      'A Send feedback link now sits in the Learn menu, including on mobile.',
      'The footer link opens the same feedback page instead of your email app.',
    ],
    links: [{ label: 'Send feedback', href: '/feedback' }],
  },
  {
    date: '2026-11-17',
    title: 'Choose your ladder, death-by and every-X settings',
    summary:
      'Workout types are easier to scan, the newer formats have their own settings, and HYROX sessions end with a proper summary.',
    changes: [
      'Workout types are split into two rows: For time, and On the clock.',
      'Ladder: choose climb, descend or pyramid under Advanced settings.',
      'Death by: choose how many reps are added each minute.',
      'Every X: choose a 2, 3, 4 or 5 minute interval.',
      'Leave any of them on Auto and the generator picks, as before. Your choice travels with share links.',
      'Finishing a HYROX session in the timer shows your time and steps completed.',
    ],
    links: [{ label: 'Workout Generator', href: '/workout-generator' }],
  },
  {
    date: '2026-11-17',
    title: 'Four new workout formats',
    summary:
      'The workout generator now builds chippers, ladders, death-by sessions and every-X-minutes intervals.',
    changes: [
      'Chipper: one long list of four to seven movements, done once in order.',
      'Ladder: two movements with reps that climb, fall, or climb then fall each round.',
      'Death by: one movement, adding reps every minute until you cannot finish inside the minute.',
      'Every X: a set task that restarts every 2 to 5 minutes, with rest built in.',
      'The workout timer counts down each minute or interval for death-by and every-X sessions, and all four formats can be swapped, shared and saved to history.',
    ],
    links: [{ label: 'Workout Generator', href: '/workout-generator' }],
  },
  {
    date: '2026-11-16',
    title: 'More accurate workouts, safer history',
    summary:
      'A round of fixes from a full review of the site: workouts now fit the time you pick, and your history is harder to lose.',
    changes: [
      'EMOM work always fits inside the minute, with rest left over.',
      'Couplets and triplets land within about 10% of your chosen time, including 4 and 5 minute sessions.',
      'Progressive overload always adds work. It no longer shrinks a session or changes 21-15-9.',
      'Importing a damaged history file skips the bad entries instead of wiping your history.',
      'Repeating a finished workout counts as a new session.',
      'Shared workout links reproduce the exact movements, even with favourites, pins or injury settings.',
      'The workout timer signals when the last block ends and asks before you exit mid-workout.',
      '21-15-9 workouts have swap and pin controls. Number fields only accept whole numbers where that is all that makes sense.',
      'HYROX race facts and several training articles were corrected, and buttons and links are easier to tap on phones.',
      'Box jumps only appear when you select a plyo box, which is now an equipment option. Bodyweight-only workouts no longer ask for one.',
      'You can flag an ankle injury to skip box jumps and wall balls, and a back injury now skips burpees.',
      'Wheel and Camel poses in the core routine come with an easier option and a note on when to skip them.',
      'The kettlebell somersault squat instruction now describes the right movement, and the ATHX MetCon X station list matches the official 2026 workout page.',
      'HYROX sessions are sized on a 5:00/km run and a 2:30/500 m row, so the stated session length is closer to what most athletes will take.',
      'Finishing a timed workout shows your time, rounds and movements. Changing injury, intensity or overload settings clears the old workout so you never train from a stale one.',
    ],
    links: [{ label: 'Workout Generator', href: '/workout-generator' }],
  },
  {
    date: '2026-11-09',
    title: 'Timers for HYROX WODs',
    summary: 'Every HYROX WOD format now has a Start workout timer.',
    changes: [
      'AMRAP runs as one countdown block.',
      'EMOM and intervals count down each interval and move on automatically.',
      '21-15-9 steps through each round at your own pace, for time.',
    ],
    links: [{ label: 'HYROX Workout Generator', href: '/hyrox-workout-generator' }],
  },
  {
    date: '2026-11-09',
    title: 'Simpler, consistent tool pages',
    summary:
      'Every tool now opens with a short description, groups its settings in one panel, and puts the main button first.',
    changes: [
      'Optional settings sit behind "More options", which shows what you have changed and lets you reset it.',
      'One style of option chips and number fields across every tool. Number fields can be cleared while typing.',
      'HYROX generator modes are cards with clear buttons. Deck of Cards shows your progress through the deck.',
      'Kettlebell results show the sequence first, with a short note on how to run the complex.',
      'After you generate or calculate, the result scrolls into view.',
      'Workout movements show Swap and a More actions menu instead of four small icons, and Start workout is the main button.',
      'HYROX generators keep the Generate button pinned to the bottom of the screen.',
      'ATHX pace is entered as minutes and seconds, and your scores sit beside your inputs on desktop.',
      'Selected options and focus outlines are readable in light and dark mode.',
      'Every setting in the workout generator is a tap-to-pick chip, with advanced options folded away.',
      'Deck of Cards asks before ending and shows a summary of your reps. Aces now count as 11 reps, as the guide always said.',
      'Help icons open with a tap on phones and stay on screen.',
      'ATHX keeps your live scores in view at the bottom of the screen while you fill in the form.',
      'Shared workout links now include any movements you swapped.',
      'HYROX transition and generic workouts have a Start workout timer.',
      'HYROX transition workouts follow real race order, with a run before each station.',
      'Core Activation tells you how many reps or breaths to do.',
      'New pages: this one, and a list of the open source software Iron Volume uses.',
    ],
    links: [
      { label: 'Kettlebell Complex Generator', href: '/kettlebell-complex-generator' },
      { label: 'Open source', href: '/open-source' },
    ],
  },
  {
    date: '2026-11-09',
    title: 'Kettlebell lifts from the floor and grouped navigation',
    summary:
      'Cleans and snatches can start from the ground, and the header groups pages under Generate, Track and Learn.',
    changes: [
      'Dead cleans and dead snatches can open a complex.',
      'A "Main lifts" option keeps movement names to the core lifts.',
      'Generated names are shorter and use singular movement names.',
    ],
    links: [{ label: 'Kettlebell Complex Generator', href: '/kettlebell-complex-generator' }],
  },
  {
    date: '2026-10-08',
    title: 'Kettlebell complexes: more squats, no carries',
    summary: 'Complexes are now strictly movement chains you can do on the spot.',
    changes: [
      'More squat variants in the movement library.',
      'Carries and holds are no longer included.',
    ],
  },
  {
    date: '2026-10-05',
    title: 'Kettlebell complex of the day',
    summary: 'A new shared kettlebell complex every day, the same for everyone.',
    changes: [
      'Daily complex page with an archive of the last week.',
      'Swing and hang lifts, and two-movement complexes.',
    ],
    links: [{ label: 'Kettlebell complex of the day', href: '/kettlebell-wod' }],
  },
  {
    date: '2026-09-27',
    title: 'Print or save a kettlebell complex',
    summary: 'Any complex can be printed or saved as a PDF card to take to the gym.',
    changes: [
      'Printable card with the sequence and the bell path.',
      'Every complex gets a unique name, and re-rolling never shows the same one twice.',
    ],
  },
  {
    date: '2026-09-26',
    title: 'Reliability fixes across every tool',
    summary: 'A large batch of fixes for links, history, timers and inputs.',
    changes: [
      'Shared links restore the exact setup and workout the sender had.',
      'The workout timer stays accurate when your phone locks or you switch apps.',
      'Pacing and ATHX inputs stay editable while you type.',
      'History always saves new workouts and favourites, and counts sessions correctly.',
      'Total-reps workouts add up exactly to the target.',
    ],
  },
  {
    date: '2026-09-06',
    title: 'Faster pages',
    summary: 'Pages now show their content 32–43% sooner on first load.',
    changes: [
      'Fonts are served from Iron Volume itself instead of a third party.',
      'Each page only downloads the code it needs.',
      'Kettlebell complexes gained the thruster and the halo.',
    ],
  },
]
