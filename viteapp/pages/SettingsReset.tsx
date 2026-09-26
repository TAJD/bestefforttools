import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { PageTitle } from '@/components/ui/page-title'
import { Link } from '@/components/Link'
import { ALL_STORAGE_KEYS, resetEverything } from '@/lib/userPrefs'

export function SettingsReset() {
  const [confirmText, setConfirmText] = useState('')
  const [done, setDone] = useState(false)

  const armed = confirmText.trim().toUpperCase() === 'RESET'

  const handleReset = () => {
    if (!armed) return
    resetEverything()
    setDone(true)
  }

  return (
    <main className="container mx-auto max-w-2xl px-4 py-8">
      <PageTitle eyebrow="Settings" title="Reset everything" />

      {done ? (
        <div className="border-2 border-ink bg-surface-2 p-6 dark:border-bone dark:bg-ink-2">
          <h2 className="mb-3 font-display text-xl text-fg">All local data cleared</h2>
          <p className="mb-4 text-sm text-fg-muted">
            History, preferences, favorites, banned exercises, profile, goals, and saved templates
            have been wiped from this browser.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link href="/">Back home</Link>
            </Button>
            <Button asChild>
              <Link href="/workout-generator">Generate a workout</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex gap-3 border-2 border-warning-text bg-warning p-4">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 flex-shrink-0 text-warning-text"
              aria-hidden="true"
            />
            <div className="text-sm text-fg">
              <p className="mb-2 font-semibold">This action cannot be undone.</p>
              <p>
                All Iron Volume data is stored only in this browser — there is no cloud backup. If
                you want a copy first,{' '}
                <Link href="/history" className="underline">
                  export your history
                </Link>{' '}
                before continuing.
              </p>
            </div>
          </div>

          <section className="border-2 border-ink bg-surface-2 p-6 dark:border-bone dark:bg-ink-2">
            <h2 className="mb-3 font-display text-lg text-fg">What gets cleared</h2>
            <ul className="ml-5 list-disc space-y-1 text-sm text-fg-muted">
              <li>Workout history and completed-session days (all sessions, streaks)</li>
              <li>Generator preferences (focus, type, time, equipment)</li>
              <li>Progressive overload and warm-up / cooldown toggles</li>
              <li>Favorite + banned exercises</li>
              <li>Local profile (height, weight, age, sex)</li>
              <li>Goals (sessions per week, monthly volume, streak target)</li>
              <li>Saved Hyrox templates</li>
              <li>Workout tutorial and walkthrough dismissals</li>
              <li>ATHX and HYROX quick-start guide expansion</li>
            </ul>
            <p className="mt-3 font-mono text-[10px] text-fg-muted">
              Keys: {ALL_STORAGE_KEYS.length}
            </p>
          </section>

          <section className="border-2 border-ink bg-surface-2 p-6 dark:border-bone dark:bg-ink-2">
            <label htmlFor="confirm" className="mb-2 block text-sm font-medium text-fg">
              Type <code className="font-mono font-semibold">RESET</code> to confirm
            </label>
            <input
              id="confirm"
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              className="mb-4 w-full border-2 border-ink bg-bone p-2 font-mono text-sm text-fg dark:border-bone dark:bg-ink"
              placeholder="RESET"
            />
            <div className="flex flex-wrap gap-3">
              <Button onClick={handleReset} disabled={!armed} variant="destructive">
                Wipe all local data
              </Button>
              <Button asChild variant="outline">
                <Link href="/">Cancel</Link>
              </Button>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}
