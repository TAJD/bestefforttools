'use client'

import React from 'react'
import { Heart, Trash2 } from 'lucide-react'

import { WORKOUT_CONFIG } from '@/lib/workoutConstants'
import type { HistoryEntry } from '@/lib/workoutHistory'

interface HistoryPanelProps {
  history: HistoryEntry[]
  onToggleFavourite: (id: string) => void
  onLoadFromHistory: (entry: HistoryEntry) => void
  onRemove: (id: string) => void
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  history,
  onToggleFavourite,
  onLoadFromHistory,
  onRemove,
}) => (
  <div className="mt-4 rounded-none border-2 border-ink bg-bone-2 p-3 dark:border-bone dark:bg-ink-2/50">
    <div className="mb-2 flex items-center justify-between">
      <div className="text-sm font-semibold text-ink dark:text-bone">Recent workouts</div>
      <span className="text-xs text-fg-muted dark:text-fg-muted">{history.length} saved</span>
    </div>
    {history.length === 0 ? (
      <p className="text-sm text-fg-muted dark:text-fg-muted">
        No saved workouts yet — generate one and it&apos;ll appear here.
      </p>
    ) : (
      <ul className="space-y-1">
        {history.slice(0, 8).map((entry) => (
          <li
            key={entry.id}
            className="flex items-center gap-2 rounded-none bg-bone px-2 py-2 text-sm dark:bg-ink-2"
          >
            <button
              type="button"
              onClick={() => onToggleFavourite(entry.id)}
              aria-label={entry.favourite ? 'Unfavourite' : 'Favourite'}
              aria-pressed={entry.favourite}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-none text-fg-muted hover:bg-bone-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink dark:hover:bg-ink-2 dark:focus-visible:ring-lime"
            >
              <Heart
                className={`h-4 w-4 ${entry.favourite ? 'fill-danger text-danger' : ''}`}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() => onLoadFromHistory(entry)}
              className="min-h-[44px] min-w-0 flex-1 text-left text-ink hover:underline dark:text-bone"
            >
              <span className="block truncate">
                {WORKOUT_CONFIG.focusOptions.find((o) => o.value === entry.focus)?.label} ·{' '}
                {WORKOUT_CONFIG.typeOptions.find((o) => o.value === entry.type)?.label}
              </span>
              <span className="block text-xs text-fg-muted">
                {new Date(entry.createdAt).toLocaleDateString()}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onRemove(entry.id)}
              aria-label="Delete saved workout"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-none text-fg-muted hover:bg-bone-2 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink dark:hover:bg-ink-2 dark:focus-visible:ring-lime"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    )}
  </div>
)
