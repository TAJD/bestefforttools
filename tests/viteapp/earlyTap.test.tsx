import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import source from '@/viteapp/earlyTap.js?raw'
import { SignalReady } from '@/viteapp/components/SignalReady'

const cancel = vi.fn()
const animate = vi.fn((_frames: Keyframe[], _options: unknown) => ({ cancel }))
let root: HTMLElement

const byId = (id: string) => document.getElementById(id) as HTMLButtonElement

function tap(element: Element) {
  const event = new MouseEvent('click', { bubbles: true, cancelable: true })
  element.dispatchEvent(event)
  return event
}

function counter(id: string) {
  const clicks = vi.fn()
  byId(id).addEventListener('click', clicks)
  return clicks
}

beforeEach(() => {
  vi.useFakeTimers()
  Element.prototype.animate = animate as unknown as Element['animate']
  animate.mockClear()
  cancel.mockClear()
  root = document.createElement('div')
  root.id = 'root'
  root.innerHTML = `
    <button id="a"><svg id="icon"></svg>A</button>
    <button id="b">B</button>
    <button id="off" disabled>Off</button>
    <button id="soft" aria-disabled="true">Soft</button>
    <a id="link" href="#x">Link</a>
    <form id="form"><button id="submit" type="submit">Send</button></form>`
  document.body.appendChild(root)
  new Function(source)()
})

afterEach(() => {
  window.__appReady?.(false)
  delete window.__appReady
  document.body.innerHTML = ''
  Reflect.deleteProperty(Element.prototype, 'animate')
  vi.useRealTimers()
})

describe('early tap', () => {
  it('holds a tap and replays it exactly once', () => {
    const clicks = counter('a')
    const event = tap(byId('icon'))
    expect(event.defaultPrevented).toBe(true)
    expect(clicks).not.toHaveBeenCalled()
    expect(animate).toHaveBeenCalledTimes(1)

    const ready = window.__appReady!
    ready(true)
    ready(true)
    expect(clicks).toHaveBeenCalledTimes(1)
    expect(cancel).toHaveBeenCalled()

    tap(byId('a'))
    expect(clicks).toHaveBeenCalledTimes(2)
  })

  it('announces that it is waiting, outside the app root', () => {
    tap(byId('a'))
    vi.advanceTimersByTime(100)
    const status = document.querySelector('[role="status"]')!
    expect(status.textContent).toContain('Waiting for the page to load')
    expect(root.contains(status)).toBe(false)
    expect(byId('a').attributes).toHaveLength(1)

    window.__appReady!(true)
    expect(document.querySelector('[role="status"]')).toBeNull()
  })

  it('replays only the last button tapped and moves the mark', () => {
    const a = counter('a')
    const b = counter('b')
    tap(byId('a'))
    tap(byId('b'))
    expect(cancel).toHaveBeenCalledTimes(1)
    window.__appReady!(true)
    expect(a).not.toHaveBeenCalled()
    expect(b).toHaveBeenCalledTimes(1)
  })

  it('leaves disabled buttons and links alone', () => {
    const link = counter('link')
    const soft = counter('soft')
    expect(tap(byId('link')).defaultPrevented).toBe(false)
    tap(byId('off'))
    tap(byId('soft'))
    expect(link).toHaveBeenCalledTimes(1)
    expect(soft).toHaveBeenCalledTimes(1)
    expect(animate).not.toHaveBeenCalled()
  })

  it('skips a button that was removed before ready, and does not tap its neighbour', () => {
    const a = counter('a')
    const b = counter('b')
    const removed = byId('a')
    tap(removed)
    removed.remove()
    window.__appReady!(true)
    expect(a).not.toHaveBeenCalled()
    expect(b).not.toHaveBeenCalled()
  })

  it('skips a button that was disabled before ready', () => {
    const a = counter('a')
    tap(byId('a'))
    byId('a').disabled = true
    window.__appReady!(true)
    expect(a).not.toHaveBeenCalled()
  })

  it('taps the same button again when the tool was remounted before ready', () => {
    tap(byId('b'))
    byId('b').replaceWith(byId('b').cloneNode(true))
    const b = counter('b')
    window.__appReady!(true)
    expect(b).toHaveBeenCalledTimes(1)
  })

  it('stops an early submit and submits once when ready', () => {
    const submit = vi.fn((event: Event) => event.preventDefault())
    document.getElementById('form')!.addEventListener('submit', submit)
    tap(byId('submit'))
    expect(submit).not.toHaveBeenCalled()
    window.__appReady!(true)
    expect(submit).toHaveBeenCalledTimes(1)
  })

  it.each([
    [
      'the entry script fails to load',
      () => {
        const script = document.createElement('script')
        script.type = 'module'
        document.body.appendChild(script)
        script.dispatchEvent(new Event('error'))
      },
    ],
    ['the app reports a failed start', () => window.__appReady!(false)],
    ['the app never becomes ready', () => vi.advanceTimersByTime(60_000)],
  ])('clears the mark and stops holding taps when %s', (_case, fail) => {
    const clicks = counter('a')
    tap(byId('a'))
    fail()
    expect(cancel).toHaveBeenCalled()
    expect(clicks).not.toHaveBeenCalled()
    tap(byId('a'))
    expect(clicks).toHaveBeenCalledTimes(1)
  })

  it('replays after React has run its effects', () => {
    const clicks = counter('a')
    tap(byId('a'))
    render(
      <SignalReady>
        <p>app</p>
      </SignalReady>
    )
    expect(clicks).not.toHaveBeenCalled()
    vi.runOnlyPendingTimers()
    expect(clicks).toHaveBeenCalledTimes(1)
  })
})
