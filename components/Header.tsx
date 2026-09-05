'use client'

import Link from '@/components/Link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Menu } from 'lucide-react'

import { ThemeToggle } from '@/components/theme-toggle'
import { navigationItems } from '@/config/navigation'

export default function Header() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        triggerRef.current?.focus()
      }
    }
    function onClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        !triggerRef.current?.contains(event.target as Node)
      ) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onClickOutside)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onClickOutside)
    }
  }, [menuOpen])

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-bone dark:border-ink-3 dark:bg-ink">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-2 no-underline">
          <span
            aria-hidden="true"
            className="inline-block h-6 w-2 bg-ink transition-colors group-hover:bg-lime dark:bg-bone dark:group-hover:bg-lime"
          />
          <span className="font-display text-2xl tracking-wide text-ink dark:text-bone">
            IRON<span className="text-lime">.</span>VOLUME
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {navigationItems.map(({ href, label }) => {
            const active = pathname === href
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`px-3 py-2 font-mono text-xs font-semibold uppercase tracking-widest no-underline transition-colors ${
                  active
                    ? 'bg-ink text-bone dark:bg-lime dark:text-ink'
                    : 'text-ink hover:bg-ink hover:text-bone dark:text-bone dark:hover:bg-lime dark:hover:text-ink'
                }`}
              >
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="relative md:hidden">
            <button
              ref={triggerRef}
              type="button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-menu"
              onClick={() => setMenuOpen((open) => !open)}
              className="flex h-11 w-11 items-center justify-center border-2 border-ink text-ink dark:border-bone dark:text-bone"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            {menuOpen && (
              <nav
                id="mobile-nav-menu"
                ref={menuRef}
                aria-label="Mobile navigation"
                className="absolute right-0 mt-2 w-56 rounded-none border-2 border-ink bg-bone dark:border-bone dark:bg-ink"
              >
                {navigationItems.map(({ href, label }) => {
                  const active = pathname === href
                  return (
                    <Link
                      key={href}
                      href={href}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => setMenuOpen(false)}
                      className="block w-full px-4 py-3 font-mono text-xs font-semibold uppercase tracking-widest text-ink no-underline hover:bg-ink hover:text-bone dark:text-bone dark:hover:bg-lime dark:hover:text-ink"
                    >
                      {label}
                    </Link>
                  )
                })}
              </nav>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
