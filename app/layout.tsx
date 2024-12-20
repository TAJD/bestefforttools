import type { Metadata } from 'next'
import { Lato } from 'next/font/google'
import './globals.css'

const geistSans = Lato({
  weight: '400',
  variable: '--font-lato-sans',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Best effort tools',
  description: 'Tools to help you give your best effort',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} antialiased`}>{children}</body>
    </html>
  )
}
