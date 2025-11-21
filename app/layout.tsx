import localFont from 'next/font/local'
import './globals.css'
import { Footer } from '@/components/Footer'
import Header from '@/components/Header'
import { Toaster } from '@/components/ui/toaster'
import { ThemeProvider } from '@/components/theme-provider'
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

const optimaFont = localFont({ src: './fonts/OPTIMA.woff' })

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
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <Toaster />
          <SpeedInsights />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
