export const STORAGE_KEYS = {
  userPrefs: 'ironvolume.userPrefs.v1',
  workoutHistory: 'ironvolume.workoutHistory.v1',
  activityDays: 'ironvolume.activityDays.v1',
  generatorPrefs: 'ironvolume.prefs.v1',
  progressiveOverload: 'ironvolume.progressiveOverload.v1',
  bookend: 'ironvolume.bookend.v1',
  hyroxTemplates: 'ironvolume.hyroxTemplates.v1',
  feedbackPrompts: 'ironvolume.feedbackPrompts.v1',
  athxQuickStart: 'athx-quick-start-dismissed',
  hyroxQuickStart: 'hyrox-quick-start-dismissed',
  workoutQuickStart: 'workout-quick-start-expanded',
  workoutTutorialDismissed: 'workoutTutorialDismissed',
  interactiveTutorialCompleted: 'tutorialCompleted',
} as const

export const ALL_STORAGE_KEYS: readonly string[] = Object.values(STORAGE_KEYS)
