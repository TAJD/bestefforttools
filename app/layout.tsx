import type { Metadata } from 'next'
import { Lato } from 'next/font/google'
import './globals.css'
import { Footer } from '@/components/Footer'
import Header from '@/components/Header'
import { Toaster } from '@/components/ui/toaster'

const geistSans = Lato({
  weight: '400',
  variable: '--font-lato-sans',
  subsets: ['latin'],
})

const descriptionContent = 'Tools for giving your best effort'

export const metadata: Metadata = {
  metadataBase: new URL('https://bestefforttools.com'),
  title: 'Best effort tools',
  description: descriptionContent,
  openGraph: {
    title: 'Best effort tools',
    description: descriptionContent,
    url: 'https://bestefforttools.com',
    siteName: 'Best effort tools',
    images: [
      {
        url: '/dumbell.png',
        width: 1200,
        height: 1200,
        alt: 'Best effort tools preview',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Best effort tools',
    description: descriptionContent,
    images: ['/dumbell.png'],
  },
}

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
