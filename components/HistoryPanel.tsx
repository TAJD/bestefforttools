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
  <div className="mt-4 rounded-none border border-ink bg-bone-2 p-3 dark:border-gray-600 dark:bg-gray-700/50">
    <div className="mb-2 flex items-center justify-between">
      <div className="text-paynes text-sm font-semibold dark:text-bone">Recent workouts</div>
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
              className="focus:ring-paynes flex h-8 w-8 items-center justify-center rounded-none text-fg-muted hover:bg-bone-2 focus:outline-none focus:ring-2 dark:hover:bg-gray-700"
            >
              <Heart
                className={`h-4 w-4 ${entry.favourite ? 'fill-red-500 text-danger' : ''}`}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() => onLoadFromHistory(entry)}
              className="text-paynes flex-1 truncate text-left hover:underline dark:text-bone"
            >
              {WORKOUT_CONFIG.focusOptions.find((o) => o.value === entry.focus)?.label} ·{' '}
              {WORKOUT_CONFIG.typeOptions.find((o) => o.value === entry.type)?.label}
              <span className="ml-1 text-xs text-fg-muted dark:text-fg-muted">
                {new Date(entry.createdAt).toLocaleDateString()}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onRemove(entry.id)}
              aria-label="Delete saved workout"
              className="focus:ring-paynes flex h-8 w-8 items-center justify-center rounded-none text-fg-muted hover:bg-bone-2 hover:text-danger focus:outline-none focus:ring-2 dark:hover:bg-gray-700"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    )}
  </div>
)
