import localFont from 'next/font/local';
import './globals.css'
import { Footer } from '@/components/Footer'
import Header from '@/components/Header'
import { Toaster } from '@/components/ui/toaster'
import config from '@/config'
import { getSEOTags } from '@/lib/seo'

export const metadata = getSEOTags({
  title: config.appTitle,
  description: config.appDescription,
  openGraph: {
    url: config.appUrl,
  },
  canonicalUrlRelative: '/',
})

const optimaFont = localFont({ src: './fonts/OPTIMA.woff'});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${optimaFont.className} flex min-h-screen flex-col antialiased`}>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster />
      </body>
    </html>
  )
}
