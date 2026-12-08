'use client'

import { useCallback, useRef, useState } from 'react'

import { shareSpecToText, type ShareSpec, type SharePayload } from '@/lib/sharePayload'

export interface UseWorkoutShareResult {
  /** Ref placed on the off-screen branded card during capture. */
  shareCardRef: React.RefObject<HTMLDivElement | null>
  /** True while the off-screen card is mounted and being captured. */
  isCapturing: boolean
  /** Latest status message ("Copied!", "Image saved!", "Could not copy"). */
  status: string | null
  /** Payload for the off-screen `<WorkoutShareCard>` mount, null when not capturing. */
  cardPayload: SharePayload | null
  shareAsText: () => Promise<void>
  shareAsImage: () => Promise<void>
  copyLink: () => Promise<void>
  /** Share URL of the current workout, null when nothing is shareable yet. */
  getLink: () => string | null
}

const STATUS_TIMEOUT_MS = 3000

/**
 * Shared share controller used by every generator. The caller passes a
 * `buildSpec` thunk that returns the current `ShareSpec` (or null when
 * nothing is shareable yet, e.g. before the first generation). The hook
 * handles clipboard fallbacks, html-to-image capture, status messaging,
 * and ref management uniformly.
 */
export function useWorkoutShare(buildSpec: () => ShareSpec | null): UseWorkoutShareResult {
  const shareCardRef = useRef<HTMLDivElement | null>(null)
  const [isCapturing, setIsCapturing] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [cardPayload, setCardPayload] = useState<SharePayload | null>(null)

  const flashStatus = useCallback((msg: string) => {
    setStatus(msg)
    window.setTimeout(() => setStatus((s) => (s === msg ? null : s)), STATUS_TIMEOUT_MS)
  }, [])

  const shareAsText = useCallback(async () => {
    const spec = buildSpec()
    if (!spec) return
    const text = shareSpecToText(spec)
    try {
      await navigator.clipboard.writeText(text)
      flashStatus('Copied as text!')
    } catch {
      flashStatus(text)
    }
  }, [buildSpec, flashStatus])

  const copyLink = useCallback(async () => {
    const spec = buildSpec()
    if (!spec) return
    const url = spec.buildLink()
    try {
      await navigator.clipboard.writeText(url)
      flashStatus('Link copied!')
    } catch {
      flashStatus(url)
    }
  }, [buildSpec, flashStatus])

  const getLink = useCallback(
    () => (typeof window === 'undefined' ? null : (buildSpec()?.buildLink() ?? null)),
    [buildSpec]
  )

  const shareAsImage = useCallback(async () => {
    const spec = buildSpec()
    if (!spec) return
    setCardPayload(spec.card)
    setIsCapturing(true)
    try {
      // Wait for React commit + layout settle before html-to-image walks the tree.
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
      if (!shareCardRef.current) return
      const { toPng } = await import('html-to-image')
      const dataUrl = await toPng(shareCardRef.current, {
        pixelRatio: 2,
        backgroundColor: '#F5F2EC',
        cacheBust: true,
      })
      const link = document.createElement('a')
      link.href = dataUrl
      link.download = `${spec.fileStem}.png`
      link.click()
      flashStatus('Image saved!')
    } catch (err) {
      console.error('Image export failed:', err)
      flashStatus('Could not save image')
    } finally {
      setIsCapturing(false)
      setCardPayload(null)
    }
  }, [buildSpec, flashStatus])

  return {
    shareCardRef,
    isCapturing,
    status,
    cardPayload,
    shareAsText,
    shareAsImage,
    copyLink,
    getLink,
  }
}
