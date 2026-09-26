'use client'

import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { hasLoggedHyroxWod, markEntryCompleted, saveHistoryEntry } from '@/lib/workoutHistory'

interface DailyHyroxWodMarkDoneProps {
  dateKey: string
  estimatedMinutes: number
}

export function DailyHyroxWodMarkDone({ dateKey, estimatedMinutes }: DailyHyroxWodMarkDoneProps) {
  const [logged, setLogged] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setLogged(hasLoggedHyroxWod(dateKey))
  }, [dateKey])

  function handleMarkDone() {
    const saved = saveHistoryEntry({
      type: 'hyrox-wod',
      focus: 'total',
      targetTime: estimatedMinutes,
      workout: { movements: [], rounds: 1, estimatedTime: estimatedMinutes * 60 },
      source: 'hyrox-wod',
      hyroxDateKey: dateKey,
    })
    markEntryCompleted(saved.id)
    setLogged(true)
    setAnnouncement('Marked as done for today')
  }

  return (
    <>
      {logged ? (
        <span className="inline-flex min-h-[44px] items-center gap-2 text-lime">
          <Check className="h-3 w-3" aria-hidden="true" />
          Done today
        </span>
      ) : (
        <button
          type="button"
          onClick={handleMarkDone}
          className="inline-flex min-h-[44px] items-center gap-2 text-lime no-underline hover:underline"
        >
          Mark as done
        </button>
      )}
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </>
  )
}
