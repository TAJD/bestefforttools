'use client'

import Link from '@/components/Link'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { PageTitle } from '@/components/ui/page-title'
import { loadPrefs, setProfile, type UserProfile } from '@/lib/userPrefs'

const SEX_OPTIONS: { value: NonNullable<UserProfile['sex']>; label: string }[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer-not-to-say', label: 'Prefer not to say' },
]

function metsForFocus(focus: 'total' | 'lower' | 'upper'): number {
  // Rough average MET values for circuit-style work — used purely for a local kcal hint.
  if (focus === 'lower') return 8
  if (focus === 'upper') return 6
  return 7
}

function estimateKcal(profile: UserProfile, minutes: number, mets: number): number | null {
  if (!profile.weightKg || profile.weightKg <= 0) return null
  return Math.round(((mets * 3.5 * profile.weightKg) / 200) * minutes)
}

export default function ProfilePage() {
  const [profile, setProfileState] = useState<UserProfile>({})
  const [hydrated, setHydrated] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setProfileState(loadPrefs().profile)
    setHydrated(true)
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  const handleSave = () => {
    setProfile(profile)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  const handleClear = () => {
    setProfile({})
    setProfileState({})
  }

  const update = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    setProfileState((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <main className="container mx-auto max-w-2xl px-4 py-8">
      <PageTitle eyebrow="Personalization" title="Profile" />

      <p className="mb-6 text-sm text-fg-muted">
        Optional. Used locally to estimate kcal burn and load — never sent to a server.
      </p>

      {!hydrated ? (
        <div className="border-2 border-ink bg-surface-2 p-8 text-center text-sm text-fg-muted dark:border-bone dark:bg-ink-2">
          Loading…
        </div>
      ) : (
        <div className="space-y-6">
          <section className="grid gap-4 border-2 border-ink bg-surface-2 p-6 dark:border-bone dark:bg-ink-2 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-fg">Height (cm)</span>
              <input
                type="number"
                min={50}
                max={250}
                value={profile.heightCm ?? ''}
                onChange={(e) =>
                  update('heightCm', e.target.value ? Number(e.target.value) : undefined)
                }
                className="h-10 w-full border-2 border-ink bg-bone px-2 text-fg dark:border-bone dark:bg-ink"
                placeholder="e.g. 178"
              />
            </label>

            <label className="block text-sm">
              <span className="mb-1 block font-medium text-fg">Weight (kg)</span>
              <input
                type="number"
                min={20}
                max={300}
                step="0.1"
                value={profile.weightKg ?? ''}
                onChange={(e) =>
                  update('weightKg', e.target.value ? Number(e.target.value) : undefined)
                }
                className="h-10 w-full border-2 border-ink bg-bone px-2 text-fg dark:border-bone dark:bg-ink"
                placeholder="e.g. 78"
              />
            </label>

            <label className="block text-sm">
              <span className="mb-1 block font-medium text-fg">Age (years)</span>
              <input
                type="number"
                min={10}
                max={120}
                value={profile.ageYears ?? ''}
                onChange={(e) =>
                  update('ageYears', e.target.value ? Number(e.target.value) : undefined)
                }
                className="h-10 w-full border-2 border-ink bg-bone px-2 text-fg dark:border-bone dark:bg-ink"
                placeholder="e.g. 32"
              />
            </label>

            <label className="block text-sm">
              <span className="mb-1 block font-medium text-fg">Sex</span>
              <select
                value={profile.sex ?? ''}
                onChange={(e) =>
                  update('sex', e.target.value ? (e.target.value as UserProfile['sex']) : undefined)
                }
                className="h-10 w-full border-2 border-ink bg-bone px-2 text-fg dark:border-bone dark:bg-ink"
              >
                <option value="">—</option>
                {SEX_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </section>

          <section
            aria-label="Estimated burn"
            className="border-2 border-ink bg-bone p-4 dark:border-bone dark:bg-ink"
          >
            <h2 className="mb-2 font-mono text-[11px] font-bold uppercase tracking-widest text-fg">
              Estimated burn (rough)
            </h2>
            {profile.weightKg ? (
              <ul className="space-y-1 text-sm text-fg-muted">
                <li>
                  20-min total-body session: ~
                  <span className="font-semibold text-fg">
                    {estimateKcal(profile, 20, metsForFocus('total'))} kcal
                  </span>
                </li>
                <li>
                  20-min lower session: ~
                  <span className="font-semibold text-fg">
                    {estimateKcal(profile, 20, metsForFocus('lower'))} kcal
                  </span>
                </li>
                <li>
                  20-min upper session: ~
                  <span className="font-semibold text-fg">
                    {estimateKcal(profile, 20, metsForFocus('upper'))} kcal
                  </span>
                </li>
              </ul>
            ) : (
              <p className="text-sm text-fg-muted">Add weight to see kcal estimates.</p>
            )}
          </section>

          <div role="status" aria-live="polite" className="sr-only">
            {saved ? 'Profile saved' : ''}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleSave}>{saved ? 'Saved ✓' : 'Save'}</Button>
            <Button variant="outline" onClick={handleClear}>
              Clear all
            </Button>
            <Button asChild variant="ghost">
              <Link href="/goals">Set goals →</Link>
            </Button>
          </div>
        </div>
      )}
    </main>
  )
}
