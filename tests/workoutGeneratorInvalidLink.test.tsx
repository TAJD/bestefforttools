import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import WorkoutGenerator from '@/components/WorkoutGenerator'
import { AppErrorBoundary } from '@/viteapp/components/AppErrorBoundary'

function encode(payload: unknown): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
}

const store = new Map<string, string>()

describe('IV-334: invalid ?w= link', () => {
  beforeEach(() => {
    store.clear()
    vi.mocked(window.localStorage.getItem).mockImplementation((k) => store.get(k) ?? null)
    vi.mocked(window.localStorage.setItem).mockImplementation((k, v) => {
      store.set(k, String(v))
    })
  })

  it('does not crash and never writes undefined settings to prefs', async () => {
    window.history.replaceState(null, '', `/workout-generator?w=${encode({})}`)
    render(<WorkoutGenerator />)
    expect(await screen.findByRole('button', { name: /generate workout/i })).toBeInTheDocument()
    await waitFor(() => expect(window.localStorage.getItem('ironvolume.prefs.v1')).not.toBeNull())
    const stored = JSON.parse(window.localStorage.getItem('ironvolume.prefs.v1')!)
    expect(stored.type).toBeDefined()
    expect(stored.focus).toBeDefined()
    expect(stored.targetTime).toBeGreaterThan(0)
    window.history.replaceState(null, '', '/')
  })

  it('recovers from previously corrupted prefs', async () => {
    window.localStorage.setItem(
      'ironvolume.prefs.v1',
      JSON.stringify({ equipment: ['Body weight'], emomMode: 'single' })
    )
    render(<WorkoutGenerator />)
    expect(await screen.findByRole('button', { name: /generate workout/i })).toBeInTheDocument()
    await waitFor(() => {
      const stored = JSON.parse(window.localStorage.getItem('ironvolume.prefs.v1')!)
      expect(stored.type).toBeDefined()
      expect(stored.targetTime).toBeGreaterThan(0)
    })
  })
})

describe('IV-334: top-level error boundary', () => {
  it('renders a fallback instead of blanking the page', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const Boom = () => {
      throw new Error('boom')
    }
    render(
      <AppErrorBoundary>
        <Boom />
      </AppErrorBoundary>
    )
    expect(screen.getByRole('alert')).toHaveTextContent(/something went wrong/i)
    expect(screen.getByRole('link', { name: /home/i })).toHaveAttribute('href', '/')
    spy.mockRestore()
  })
})
