'use client'

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'

// Fires once, the first time the element enters the viewport (rootMargin
// widens the trigger point) — mirrors framer-motion's whileInView + once:true.
function useInView(rootMargin: string): [React.RefObject<HTMLDivElement | null>, boolean] {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || inView) return
    if (el.getBoundingClientRect().top < window.innerHeight) {
      setInView(true)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [rootMargin, inView])

  return [ref, inView]
}

// Fade in with upward motion - great for hero text, headings
export function FadeInUp({
  children,
  delay = 0,
  duration = 0.5,
  className = '',
}: {
  children: ReactNode
  delay?: number
  duration?: number
  className?: string
}) {
  return (
    <div
      className={className}
      style={{ animation: `slide-in-up ${duration}s ease-out ${delay}s both` } as CSSProperties}
    >
      {children}
    </div>
  )
}

// Fade in when element enters viewport - for scroll-triggered animations
export function FadeInView({
  children,
  delay = 0,
  duration = 0.5,
  className = '',
  y = 20,
}: {
  children: ReactNode
  delay?: number
  duration?: number
  className?: string
  y?: number
}) {
  const [ref, inView] = useInView('-50px')
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])
  const hidden = mounted && !inView
  return (
    <div
      ref={ref}
      className={className}
      style={
        {
          '--fade-y': `${y}px`,
          opacity: hidden ? 0 : undefined,
          animation: inView ? `fade-in-up ${duration}s ease-out ${delay}s both` : undefined,
        } as CSSProperties
      }
    >
      {children}
    </div>
  )
}

// Simple fade in without motion
export function FadeIn({
  children,
  delay = 0,
  duration = 0.5,
  className = '',
}: {
  children: ReactNode
  delay?: number
  duration?: number
  className?: string
}) {
  return (
    <div
      className={className}
      style={{ animation: `fade-in ${duration}s ease-out ${delay}s both` } as CSSProperties}
    >
      {children}
    </div>
  )
}

// Scale in animation - good for cards, modals
export function ScaleIn({
  children,
  delay = 0,
  duration = 0.4,
  className = '',
}: {
  children: ReactNode
  delay?: number
  duration?: number
  className?: string
}) {
  return (
    <div
      className={className}
      style={{ animation: `scale-in ${duration}s ease-out ${delay}s both` } as CSSProperties}
    >
      {children}
    </div>
  )
}

interface StaggerCtx {
  active: boolean
  staggerDelay: number
  nextIndex: () => number
}

const StaggerContext = createContext<StaggerCtx | null>(null)

// Container for staggered children animations
export function StaggerContainer({
  children,
  staggerDelay = 0.1,
  className = '',
}: {
  children: ReactNode
  staggerDelay?: number
  className?: string
}) {
  const counter = { value: 0 }
  const ctx: StaggerCtx = {
    active: true,
    staggerDelay,
    nextIndex: () => counter.value++,
  }
  return (
    <div className={className}>
      <StaggerContext.Provider value={ctx}>{children}</StaggerContext.Provider>
    </div>
  )
}

// Stagger container triggered by viewport
export function StaggerContainerView({
  children,
  staggerDelay = 0.1,
  className = '',
}: {
  children: ReactNode
  staggerDelay?: number
  className?: string
}) {
  const [ref, inView] = useInView('-50px')
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])
  const counter = { value: 0 }
  const ctx: StaggerCtx = {
    active: mounted ? inView : true,
    staggerDelay,
    nextIndex: () => counter.value++,
  }
  return (
    <div ref={ref} className={className}>
      <StaggerContext.Provider value={ctx}>{children}</StaggerContext.Provider>
    </div>
  )
}

// Individual stagger item - use inside StaggerContainer / StaggerContainerView
export function StaggerItem({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  const ctx = useContext(StaggerContext)
  const index = ctx ? ctx.nextIndex() : 0
  const active = ctx ? ctx.active : true
  const staggerDelay = ctx ? ctx.staggerDelay : 0
  return (
    <div
      className={className}
      style={{
        opacity: active ? undefined : 0,
        animation: active ? `slide-in-up 0.4s ease-out ${index * staggerDelay}s both` : undefined,
      }}
    >
      {children}
    </div>
  )
}

// Hover lift effect for cards - lifts and adds shadow
export function HoverLift({
  children,
  className = '',
  scale = 1.02,
  y = -5,
}: {
  children: ReactNode
  className?: string
  scale?: number
  y?: number
}) {
  return (
    <div
      className={`hover-lift ${className}`}
      style={{ '--hover-scale': scale, '--hover-y': `${y}px` } as CSSProperties}
    >
      {children}
    </div>
  )
}

// Page transition wrapper
export function PageTransition({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={className} style={{ animation: 'fade-in 0.3s ease-out both' }}>
      {children}
    </div>
  )
}

// Collapsible animation wrapper for accordion/expandable sections
export function AnimateHeight({
  children,
  isOpen,
  className = '',
}: {
  children: ReactNode
  isOpen: boolean
  className?: string
}) {
  return (
    <div
      className={`grid overflow-hidden transition-[grid-template-rows] duration-300 ease-in-out ${className}`}
      style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
    >
      <div className="min-h-0 transition-opacity duration-300" style={{ opacity: isOpen ? 1 : 0 }}>
        {children}
      </div>
    </div>
  )
}
