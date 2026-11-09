import { MDXProvider } from '@mdx-js/react'
import { useMDXComponents } from '@/mdx-components'
import { ThemeProvider } from '@/components/theme-provider'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import type { ComponentType } from 'react'
import type { PageProps } from './clientRoutes'
import { NotFound } from './pages/NotFound'
import './globals.css'

/**
 * `Component` is resolved by the caller rather than looked up here: both entries
 * await the route's chunk before rendering, so neither the prerendered markup
 * nor hydration ever shows a Suspense fallback.
 */
export function App({
  path,
  Component,
  params = {},
}: {
  path: string
  Component?: ComponentType<PageProps>
  params?: Record<string, string>
}) {
  const components = useMDXComponents({})
  const content = Component ? (
    <MDXProvider components={components}>
      <Component params={params} />
    </MDXProvider>
  ) : (
    <NotFound />
  )

  return (
    <div className="flex min-h-screen flex-col bg-bone font-sans text-ink antialiased dark:bg-ink dark:text-bone">
      <a
        href="#main-content"
        className={[
          'sr-only',
          'focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50',
          'focus:rounded focus:bg-ink focus:px-4 focus:py-2',
          'focus:font-mono focus:text-sm focus:font-semibold focus:uppercase focus:tracking-widest',
          'focus:text-bone focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-ink dark:focus:outline-lime',
          'dark:focus:bg-bone dark:focus:text-ink',
        ].join(' ')}
      >
        Skip to main content
      </a>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
        <Header path={path} />
        <main id="main-content" tabIndex={-1} className="flex-1">
          {content}
        </main>
        <Footer />
      </ThemeProvider>
    </div>
  )
}
