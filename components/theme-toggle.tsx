'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'

const THEME_OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
] as const

export function ThemeToggle() {
  const { setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard SSR hydration gate; mounted flips once on first client render
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!open) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    function onClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        !triggerRef.current?.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onClickOutside)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onClickOutside)
    }
  }, [open])

  if (!mounted) {
    return (
      <div className="relative">
        <Button
          variant="outline"
          size="icon"
          className="h-11 w-11"
          aria-hidden="true"
          tabIndex={-1}
        >
          <Sun className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </div>
    )
  }

  return (
    <div className="relative">
      <Button
        ref={triggerRef}
        variant="outline"
        size="icon"
        className="h-11 w-11"
        aria-expanded={open}
        aria-controls="theme-menu"
        onClick={() => setOpen((current) => !current)}
      >
        <Sun
          className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0"
          aria-hidden="true"
        />
        <Moon
          className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
          aria-hidden="true"
        />
        <span className="sr-only">Toggle theme</span>
      </Button>
      {open && (
        <div
          id="theme-menu"
          ref={menuRef}
          className="absolute right-0 z-50 mt-2 w-32 rounded-none border border-ink bg-bone dark:border-bone dark:bg-ink-2"
        >
          {THEME_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setTheme(value)
                setOpen(false)
                triggerRef.current?.focus()
              }}
              className="block w-full px-3 py-2 text-left text-sm text-fg hover:bg-ink hover:text-bone dark:hover:bg-lime dark:hover:text-ink"
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
