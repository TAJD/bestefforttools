import type { Metadata } from 'next'
import { Lato } from 'next/font/google'
import './globals.css'
import { Footer } from '@/components/Footer'
import Header from '@/components/Header'
import { Toaster } from '@/components/ui/toaster'
import config from '@/config'
import { getSEOTags } from '@/lib/seo'

const geistSans = Lato({
  weight: '400',
  variable: '--font-lato-sans',
  subsets: ['latin'],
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
    <html lang="en">
      <body className={`${geistSans.variable} flex min-h-screen flex-col antialiased`}>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster />
      </body>
    </html>
  )
}
