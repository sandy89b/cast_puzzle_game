import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navigation from '@/components/Navigation'
import { SubscriptionUpsellBanner, AdAnalytics } from '@/components/AdSense'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Cast Party - Daily Movie Title Puzzle Game',
  description: 'Guess the daily movie title. Test your cinema knowledge with hints, speed bonuses, and compete on the leaderboard.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        {/* AdSense Script */}
        <script 
          async 
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3378826033639929"
          crossOrigin="anonymous"
        />
      </head>
      <body className={inter.className}>
        <Navigation />
        {children}
        <SubscriptionUpsellBanner />
        <AdAnalytics />
      </body>
    </html>
  )
}
