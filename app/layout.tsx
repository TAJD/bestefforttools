import localFont from 'next/font/local'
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

const optimaFont = localFont({
  src: [
    {
      path: './fonts/OPTIMA.woff',
      weight: '400',
      style: 'normal',
    },
    {
      path: './fonts/Optima Medium.woff',
      weight: '500',
      style: 'normal',
    },
    {
      path: './fonts/OPTIMA_B.woff',
      weight: '700',
      style: 'normal',
    },
    {
      path: './fonts/Optima_Italic.woff',
      weight: '400',
      style: 'italic',
    },
  ],
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'arial'],
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${optimaFont.className} flex min-h-screen flex-col antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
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
