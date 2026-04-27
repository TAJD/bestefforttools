# 100 Improvement Ideas — Iron Volume

No AI features. No paid/subscription features. All ideas grounded in the current stack (Next 16, MDX blog, generators, Hyrox engine, deck-of-cards, core activation, ActiveWorkoutRunner, Notion feedback).

---

## Workout engine & generator UX

1. "Continue last session" tile on the home page, hydrated from `useLocalStorage` so the most recent generated workout is one tap away.
2. Per-row **Replace exercise** button in `WorkoutGenerator.tsx` — swap a single move without regenerating the whole block.
3. **Pin/lock** individual exercises before re-rolling so the user keeps the ones they like.
4. Per-exercise RPE input + workout-level estimated RPE in the output card.
5. Equipment "intensity tier" (heavy/medium/light) so each move ships with built-in scaling.
6. Live substitution: if the user toggles equipment off mid-session, instantly suggest a same-modality replacement.
7. Bundle warm-up + cooldown into the output so the generator returns a complete session, not just the main block.
8. First-class time-cap modes — AMRAP / EMOM / Tabata / For Time / Chipper — selectable per workout.
9. **Workout seed**: every generated workout has a shareable seed so two athletes can do the exact same session.
10. Progressive overload mode: re-rolling the same focus bumps loads/reps by a configurable %.
11. Exercise-frequency awareness — flag "you've done this 3 sessions running, swap?" using `workoutHistory.ts`.
12. Injury-flag filter (knee/back/shoulder) that excludes contraindicated movements.
13. Bodyweight-only quick-toggle preset on every generator (one click, not 8).
14. "Travel mode" preset — no equipment, small footprint, no jumping/noise.
15. Couples/partner-WOD mode — two-column output with synchronized work/rest.

## Hyrox depth

16. Race-day pacing calculator — input a goal time, get split targets per station.
17. Hyrox PR tracker — log times per station, chart trend lines.
18. "Train your weakness" mode — pick the two slowest stations and bias the generator.
19. Add Doubles, Pro, and Adaptive divisions to the Hyrox generator config.
20. Full 8-station Sim mode in `ActiveWorkoutRunner` with running prompts and audio cues.
21. Side-by-side athlete comparison from uploaded splits (CSV).
22. Per-station technique drill library with embedded YouTube clips.
23. Rower / SkiErg / Bike pace-target output (cal/hr or split) instead of just time.
24. Sled push/pull weight calculator scaling by bodyweight + division.
25. Hyrox event calendar with region filter and registration deeplinks.
26. Compromised-running calculator — predict open run pace given station fatigue.
27. Wall-ball cadence generator (e.g. 25 unbroken / 20+5 / 15+10) with a metronome view.

## Personalization & persistence

40. Expose the existing `lib/workoutHistory.ts` data as a real **History** page with charts.
41. Favorite-exercise hearts that bias future generations.
42. Per-user banned-exercise list ("never burpees again").
43. Profile (height/weight/age/sex) used for kcal + load estimates — stored locally only.
44. Goals tab ("3 Hyrox sims this month") with progress bars.
45. Streak tracker — encouraging, not guilt-tripping.
46. Month/week calendar grid of completed workouts.
47. Save custom Hyrox transition combos as named templates.
48. Export history as CSV / JSON for personal analytics.
49. Import history from a previous export (cross-device migration without an account).
50. "Reset everything" page — clear localStorage with confirmation, no dark patterns.

## Sharing & social

51. **One-tap workout-as-image** — `html-to-image` is already installed; brand it and ship.
52. Direct push to Strava as a structured activity (Strava API).
53. Vertical IG-Story export with a QR back to the seed.
54. Printable A4 PDF "gym card" for the day.
55. "Challenge a friend" share — seed + your time, they try to beat it.
56. Opt-in public leaderboard for shared seeds.
57. **Coaches mode**: build once, generate a class-link athletes open on their phones.
58. Synced group session — multiple phones on the same clock.
59. Copy-as-plaintext button for posting workouts to Discord / WhatsApp groups.
60. Shareable permalink URL that re-hydrates the exact generator inputs (not just the output).

## Content & education

61. Ten new technique posts using `YouTubeEmbed` (already wired up).
62. Recurring "Hyrox Race Recap" template tied to each major event.
63. "Workout of the Week" — fixed seed published every Monday, builds the SEO calendar.
64. Athlete interview series.
65. Beginner's sequenced reading path with progress tracked in localStorage.
66. Glossary page (Hyrox + CrossFit) — strong rich-snippet bait.
67. Equipment buying guides (informational only — no affiliate, no paid).
68. Programming primer — how to chain the generator into a real week.
69. Blog category/tag pages with proper landing-page treatment.
70. Author/coach bio pages linking to their authored posts.

## SEO & discoverability

71. Add FAQ schema to every blog post — your analyzer already flags this gap.
72. HowTo schema on the core-activation article.
73. **Programmatic landing pages**: `/workouts/[focus]-[time]` with a prebuilt seed and JSON-LD per combo.
74. `/exercises/[slug]` evergreen pages — one per move, video, alternatives, related workouts.
75. Per-blog-post dynamic OG images via Next 16's `ImageResponse` (only the root has one today).
76. Internal-linking pass: every blog post links to ≥3 other posts and 1 tool.
77. Ship RSS + Atom feeds for the blog.
78. Add `BreadcrumbList` JSON-LD on every nested page.
79. Add `SoftwareApplication` schema on the generator pages.
80. Audit and fix any orphaned pages reported by `pnpm seo:live`.

## Performance & platform

81. Move heavy genetic-algorithm runs in `lib/geneticAlgorithm.ts` to a Web Worker so the UI never jank-stalls.
82. Pre-compute the top-N Hyrox optimization seeds at build time and ship as JSON.
83. Preload hero font + mark hero image as `priority` to fix LCP.
84. Replace framer-motion on cards with native CSS view transitions (Next 16 supports them).
85. Bundle audit — verify `lucide-react` is tree-shaking and split it if not.
86. Cache `/api/hyroxgeneric` responses with `cacheTag` / `updateTag` so repeat seeds return instantly.
87. Add a `/health` route for uptime monitoring.
88. Convert blog posts to static at build time (verify they aren't SSR'd on each request).
89. Replace `lenis` smooth-scroll with native CSS `scroll-behavior` if perf testing shows it costs more than it earns.

## PWA / mobile

90. Real PWA manifest + service worker so the app installs on iOS / Android.
91. Offline mode — cache the last 5 workouts and the `ActiveWorkoutRunner` shell.
92. Web Share Target so a YouTube exercise URL can be shared _into_ the app.
93. Web Push for scheduled-workout reminders (free Web Push, no third-party).

## Accessibility & i18n

95. `axe-core` in CI — fail PRs that regress the accessibility score.
96. High-contrast outdoor-gym theme variant.
97. Larger-touch-target mode for gloved hands.
98. Dyslexia-friendly font toggle (OpenDyslexic / Lexie Readable).
99. Persistent metric/imperial unit toggle, stored in `useLocalStorage`.
100.  Localize the UI to Spanish + German first (Hyrox Europe is huge), then French + Portuguese.
