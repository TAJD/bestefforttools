'use client'

import React, { useState } from 'react'
import { Loader2, Link as LinkIcon, Database, AlertCircle } from 'lucide-react'
import { PRESET_EVENTS } from '@/lib/londonDoublesData'
import { HyresultEventData } from '@/types/hyresult'

interface EventLoaderProps {
  onEventLoaded: (data: HyresultEventData) => void
  initialPresetId?: string
}

const EventLoader: React.FC<EventLoaderProps> = ({ onEventLoaded, initialPresetId }) => {
  const [url, setUrl] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'preset' | 'url'>(initialPresetId ? 'preset' : 'url')

  const handleLoadPreset = async (presetId: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/fetch-event?preset=${presetId}`)
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to load preset')
      }

      const data: HyresultEventData = await response.json()
      onEventLoaded(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load preset')
    } finally {
      setIsLoading(false)
    }
  }

  const handleLoadUrl = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!url.trim()) {
      setError('Please enter a HYRESULT URL')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/fetch-event?url=${encodeURIComponent(url)}`)
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to fetch event data')
      }

      const data: HyresultEventData = await response.json()
      onEventLoaded(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch event data')
    } finally {
      setIsLoading(false)
    }
  }

  // Auto-load preset if specified
  React.useEffect(() => {
    if (initialPresetId) {
      handleLoadPreset(initialPresetId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPresetId])

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
      {/* Tab buttons */}
      <div className="mb-6 flex gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('preset')}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'preset'
              ? 'bg-verdigris text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
          }`}
        >
          <Database className="h-4 w-4" />
          Saved Events
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('url')}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'url'
              ? 'bg-verdigris text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
          }`}
        >
          <LinkIcon className="h-4 w-4" />
          Load from URL
        </button>
      </div>

      {/* Preset selection */}
      {activeTab === 'preset' && (
        <div className="space-y-3">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Select a saved event to analyze:
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {PRESET_EVENTS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadPreset(preset.id)}
                disabled={isLoading}
                className="rounded-lg border border-gray-200 p-4 text-left transition-colors hover:border-verdigris hover:bg-verdigris/5 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:hover:bg-verdigris/10"
              >
                <div className="font-medium text-gray-900 dark:text-gray-100">{preset.label}</div>
                <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {preset.description}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* URL input */}
      {activeTab === 'url' && (
        <form onSubmit={handleLoadUrl} className="space-y-4">
          <div>
            <label
              htmlFor="hyresult-url"
              className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              HYRESULT Event URL
            </label>
            <input
              id="hyresult-url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.hyresult.com/result/..."
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-verdigris focus:outline-none focus:ring-2 focus:ring-verdigris/20 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:placeholder-gray-500"
              disabled={isLoading}
            />
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              Go to your result on hyresult.com and copy the URL from your browser
            </p>
          </div>

          <button
            type="submit"
            disabled={isLoading || !url.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-verdigris px-6 py-3 font-medium text-white transition-colors hover:bg-verdigris/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Loading Event...
              </>
            ) : (
              <>
                <LinkIcon className="h-5 w-5" />
                Load Event Data
              </>
            )}
          </button>
        </form>
      )}

      {/* Error display */}
      {error && (
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
          <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600 dark:text-red-400" />
          <div>
            <p className="font-medium text-red-800 dark:text-red-300">Failed to load event</p>
            <p className="mt-1 text-sm text-red-700 dark:text-red-400">{error}</p>
          </div>
        </div>
      )}

      {/* Loading indicator */}
      {isLoading && (
        <div className="mt-4 flex items-center justify-center gap-3 text-gray-600 dark:text-gray-400">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Fetching event data...</span>
        </div>
      )}
    </div>
  )
}

export default EventLoader
