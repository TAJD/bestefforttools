import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Menu } from 'lucide-react'
import { Link } from '@/components/Link'
import { ThemeToggle } from '@/components/theme-toggle'
import { groupIsActive, navigationGroups } from '@/config/navigation'

const ITEM =
  'flex min-h-11 w-full items-center px-4 py-3 font-mono text-xs font-semibold uppercase tracking-widest text-ink no-underline hover:bg-ink hover:text-bone dark:text-bone dark:hover:bg-lime dark:hover:text-ink'
const ITEM_CURRENT = 'bg-ink text-bone dark:bg-lime dark:text-ink'

function useDismiss(
  open: boolean,
  close: () => void,
  refs: React.RefObject<HTMLElement | null>[],
  restoreFocus: React.RefObject<HTMLElement | null>
) {
  useEffect(() => {
    if (!open) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        close()
        restoreFocus.current?.focus()
      }
    }
    function onPointerDown(event: PointerEvent) {
      if (!refs.some((ref) => ref.current?.contains(event.target as Node))) close()
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open, close, refs, restoreFocus])
}

export function Header({ path }: { path: string }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [openGroup, setOpenGroup] = useState<string | null>(null)
  const menuRef = useRef<HTMLElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const desktopNavRef = useRef<HTMLElement>(null)
  const groupTriggerRef = useRef<HTMLButtonElement | null>(null)

  const [mobileRefs] = useState(() => [menuRef, triggerRef])
  const [desktopRefs] = useState(() => [desktopNavRef])
  const [closeMenu] = useState(() => () => setMenuOpen(false))
  const [closeGroup] = useState(() => () => setOpenGroup(null))

  useDismiss(menuOpen, closeMenu, mobileRefs, triggerRef)
  useDismiss(openGroup !== null, closeGroup, desktopRefs, groupTriggerRef)

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-bone dark:border-ink-3 dark:bg-ink">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="group flex min-h-11 items-center gap-2 no-underline">
          <span
            aria-hidden="true"
            className="inline-block h-6 w-2 bg-ink transition-colors group-hover:bg-lime dark:bg-bone dark:group-hover:bg-lime"
          />
          <span className="font-display text-2xl tracking-wide text-ink dark:text-bone">
            IRON<span className="text-lime">.</span>VOLUME
          </span>
        </Link>

        <nav
          ref={desktopNavRef}
          aria-label="Main navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {navigationGroups.map((group) => {
            const active = groupIsActive(group, path)
            const open = openGroup === group.label
            const panelId = `nav-group-${group.label.toLowerCase()}`
            return (
              <div key={group.label} className="relative">
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={(event) => {
                    groupTriggerRef.current = event.currentTarget
                    setOpenGroup(open ? null : group.label)
                  }}
                  className={`flex items-center gap-1 px-3 py-2 font-mono text-xs font-semibold uppercase tracking-widest transition-colors ${
                    active
                      ? 'bg-ink text-bone dark:bg-lime dark:text-ink'
                      : 'text-ink hover:bg-ink hover:text-bone dark:text-bone dark:hover:bg-lime dark:hover:text-ink'
                  }`}
                >
                  {group.label}
                  <ChevronDown
                    className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {open && (
                  <ul
                    id={panelId}
                    className="absolute right-0 mt-2 w-72 rounded-none border-2 border-ink bg-bone dark:border-bone dark:bg-ink"
                  >
                    {group.items.map(({ href, label }) => {
                      const current = path === href
                      return (
                        <li key={href}>
                          <Link
                            href={href}
                            aria-current={current ? 'page' : undefined}
                            onClick={() => setOpenGroup(null)}
                            className={`${ITEM} ${current ? ITEM_CURRENT : ''}`}
                          >
                            {label}
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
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
                className="absolute right-0 mt-2 max-h-[80vh] w-64 overflow-y-auto rounded-none border-2 border-ink bg-bone dark:border-bone dark:bg-ink"
              >
                {navigationGroups.map((group) => (
                  <div key={group.label}>
                    <p className="border-b border-ink/20 px-4 pb-1 pt-3 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted dark:border-bone/20">
                      {group.label}
                    </p>
                    <ul>
                      {group.items.map(({ href, label }) => {
                        const current = path === href
                        return (
                          <li key={href}>
                            <Link
                              href={href}
                              aria-current={current ? 'page' : undefined}
                              onClick={() => setMenuOpen(false)}
                              className={`${ITEM} ${current ? ITEM_CURRENT : ''}`}
                            >
                              {label}
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ))}
              </nav>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
