import './globals.css'
import { Bebas_Neue, Inter, JetBrains_Mono } from 'next/font/google'
import { Footer } from '@/components/Footer'
import Header from '@/components/Header'
import { Toaster } from '@/components/ui/toaster'
import { ThemeProvider } from '@/components/theme-provider'
import { SmoothScroll } from '@/components/SmoothScroll'
import { SpeedInsights } from '@vercel/speed-insights/next'
import config from '@/config'
import { getSEOTags } from '@/lib/seo'
import { Analytics } from '@vercel/analytics/next'
import Script from 'next/script'
import { GoatCounterTracker } from '@/components/GoatCounterTracker'

// Self-hosted via next/font — eliminates the fonts.googleapis.com waterfall
// (the previous @import in globals.css caused a 4-RTT chain that hurt LCP)
// and auto-generates <link rel="preload"> for the font files. font-display:
// swap is on by default. Each font exposes a CSS variable that globals.css
// + tailwind reference.
const bebasNeue = Bebas_Neue({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-display',
  preload: true,
})

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  display: 'swap',
  variable: '--font-sans',
  preload: true,
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  display: 'swap',
  variable: '--font-mono',
  preload: false,
})

export const metadata = getSEOTags({
  title: config.appTitle,
  description: config.appDescription,
  openGraph: {
    url: config.appUrl,
  },
  canonicalUrlRelative: '/',
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bebasNeue.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-bone font-sans text-ink antialiased dark:bg-ink dark:text-bone">
        <a
          href="#main-content"
          className={[
            'sr-only',
            'focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50',
            'focus:rounded focus:bg-ink focus:px-4 focus:py-2',
            'focus:font-mono focus:text-sm focus:font-semibold focus:uppercase focus:tracking-widest',
            'focus:text-bone focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-lime',
            'dark:focus:bg-bone dark:focus:text-ink',
          ].join(' ')}
        >
          Skip to main content
        </a>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <SmoothScroll>
            <Header />
            <main id="main-content" tabIndex={-1} className="flex-1">
              {children}
            </main>
            <Footer />
          </SmoothScroll>
          <Toaster />
          <SpeedInsights />
        </ThemeProvider>
        <Analytics />
        <GoatCounterTracker />
        <Script
          data-goatcounter="https://ironvolume.goatcounter.com/count"
          src="//gc.zgo.at/count.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  )
}
