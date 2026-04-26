import './globals.css'
import { Footer } from '@/components/Footer'
import Header from '@/components/Header'
import { Toaster } from '@/components/ui/toaster'
import { ThemeProvider } from '@/components/theme-provider'
import { SmoothScroll } from '@/components/SmoothScroll'
import { SpeedInsights } from '@vercel/speed-insights/next'
import config from '@/config'
import { getSEOTags } from '@/lib/seo'
import { Analytics } from '@vercel/analytics/next'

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
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col bg-bone font-sans text-ink antialiased dark:bg-ink dark:text-bone">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <SmoothScroll>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </SmoothScroll>
          <Toaster />
          <SpeedInsights />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
