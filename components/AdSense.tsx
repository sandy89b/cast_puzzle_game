'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

// Real AdSense Publisher ID
const REAL_ADSENSE_CLIENT_ID = 'ca-pub-3378826033639929'

interface PlayerProfile {
  subscription_tier: string
}

interface AdSenseProps {
  adSlot: string
  adFormat?: 'auto' | 'rectangle' | 'vertical' | 'horizontal'
  adStyle?: React.CSSProperties
  className?: string
  responsive?: boolean
}

interface AdBannerProps {
  position: 'bottom' | 'in-content'
  className?: string
}

// AdSense Component
export function AdSense({ 
  adSlot, 
  adFormat = 'auto', 
  adStyle = { display: 'block' },
  className = '',
  responsive = true 
}: AdSenseProps) {
  const [isLoaded, setIsLoaded] = useState(false)
  const [userTier, setUserTier] = useState<'free' | 'plus'>('free')
  const [hasValidAdSlot, setHasValidAdSlot] = useState(false)

  // Check if we have a valid ad slot (not placeholder)
  useEffect(() => {
    const isValidSlot = Boolean(adSlot && 
      adSlot !== '1234567890' && 
      adSlot !== 'your-top-banner-ad-unit-id-here' &&
      adSlot !== 'your-bottom-banner-ad-unit-id-here' &&
      adSlot !== 'your-content-rectangle-ad-unit-id-here' &&
      adSlot !== 'your-mobile-banner-ad-unit-id-here' &&
      !adSlot.includes('your-') &&
      !adSlot.includes('here'))
    
    setHasValidAdSlot(isValidSlot)
  }, [adSlot])

  useEffect(() => {
    // Check user subscription tier
    const checkUserTier = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const { data: profile, error } = await supabase
          .from('player_profiles')
          .select('subscription_tier')
          .eq('user_id', user.id)
          .single() as { data: PlayerProfile | null, error: any }
        
        if (profile && !error) {
          setUserTier((profile.subscription_tier as 'free' | 'plus') || 'free')
        }
      }
    }

    checkUserTier()
  }, [])

  useEffect(() => {
    // Only load ads for free users with valid ad slots
    if (userTier === 'free' && hasValidAdSlot && !isLoaded) {
      const script = document.createElement('script')
      script.async = true
      script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'
      script.setAttribute('data-ad-client', process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || REAL_ADSENSE_CLIENT_ID)
      
      script.onload = () => {
        setIsLoaded(true)
        // Initialize the ad
        try {
          ;(window as any).adsbygoogle = (window as any).adsbygoogle || []
          ;(window as any).adsbygoogle.push({})
        } catch (e) {
          console.error('AdSense error:', e)
        }
      }
      
      document.head.appendChild(script)
    }
  }, [userTier, hasValidAdSlot, isLoaded])

  // Don't render ads for subscribers
  if (userTier === 'plus') {
    return null
  }

  // Show placeholder if no valid ad slot
  if (!hasValidAdSlot) {
    return (
      <div className={`ad-placeholder bg-amber-950/20 border border-amber-900/30 rounded-lg p-4 text-center text-amber-300 text-sm ${className}`}>
        <p>Advertisement Placeholder</p>
        <p className="text-xs text-amber-400/70 mt-1">
          Add real Ad Unit ID to show ads
        </p>
      </div>
    )
  }

  return (
    <div className={`adsense-container ${className}`}>
      <ins
        className="adsbygoogle"
        style={adStyle}
        data-ad-client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || REAL_ADSENSE_CLIENT_ID}
        data-ad-slot={adSlot}
        data-ad-format={adFormat}
        data-full-width-responsive={responsive ? 'true' : 'false'}
      />
    </div>
  )
}

// Strategic Ad Banner Component
export function AdBanner({ position, className = '' }: AdBannerProps) {
  const getAdConfig = () => {
    switch (position) {
      case 'bottom':
        return {
          adSlot: process.env.NEXT_PUBLIC_ADSENSE_BOTTOM_SLOT || '3184341816',
          adFormat: 'horizontal' as const,
          style: { 
            display: 'block',
            width: '100%',
            height: '90px',
            margin: '20px 0'
          }
        }
      case 'in-content':
        return {
          adSlot: process.env.NEXT_PUBLIC_ADSENSE_CONTENT_SLOT || '1234567890',
          adFormat: 'rectangle' as const,
          style: { 
            display: 'block',
            width: '100%',
            height: '250px',
            margin: '20px 0'
          }
        }
      default:
        return {
          adSlot: process.env.NEXT_PUBLIC_ADSENSE_DEFAULT_SLOT || '1234567890',
          adFormat: 'auto' as const,
          style: { display: 'block' }
        }
    }
  }

  const config = getAdConfig()

  return (
    <div className={`ad-banner ad-banner-${position} ${className}`}>
      <AdSense
        adSlot={config.adSlot}
        adFormat={config.adFormat}
        adStyle={config.style}
        className="w-full"
      />
    </div>
  )
}

// Ad Placement Wrapper Component
export function AdPlacement({ 
  children, 
  showAd = true, 
  adPosition = 'bottom',
  className = '' 
}: {
  children: React.ReactNode
  showAd?: boolean
  adPosition?: 'bottom' | 'in-content'
  className?: string
}) {
  return (
    <div className={`ad-placement ${className}`}>
      {children}
      
      {showAd && adPosition === 'bottom' && (
        <AdBanner position="bottom" className="mt-4" />
      )}
      
      {showAd && adPosition === 'in-content' && (
        <AdBanner position="in-content" className="my-6" />
      )}
    </div>
  )
}

// Subscription Upsell Banner (shown to free users)
export function SubscriptionUpsellBanner() {
  const [userTier, setUserTier] = useState<'free' | 'plus'>('free')
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const checkUserTier = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const { data: profile, error } = await supabase
          .from('player_profiles')
          .select('subscription_tier')
          .eq('user_id', user.id)
          .single() as { data: PlayerProfile | null, error: any }
        
        if (profile && !error) {
          const tier = (profile.subscription_tier as 'free' | 'plus') || 'free'
          setUserTier(tier)
          
          // Show upsell banner for free users after a delay
          if (tier === 'free') {
            setTimeout(() => setIsVisible(true), 3000) // Show after 3 seconds
          }
        }
      }
    }

    checkUserTier()
  }, [])

  if (userTier === 'plus' || !isVisible) {
    return null
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm">
      <div className="bg-gradient-to-r from-amber-600/90 to-amber-700/90 backdrop-blur-sm border-2 border-amber-500/40 rounded-2xl p-4 shadow-xl shadow-amber-900/20">
        <div className="flex items-start gap-3">
          <div className="text-2xl">⭐</div>
          <div className="flex-1">
            <h3 className="text-amber-100 font-bold text-sm mb-1">
                      Go Ad-Free with Cast Party Plus
            </h3>
            <p className="text-amber-200/80 text-xs mb-3">
              Remove ads, unlock archive, and get bonus points!
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => window.location.href = '/subscription'}
                className="bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
              >
                Subscribe
              </button>
              <button
                onClick={() => setIsVisible(false)}
                className="text-amber-300/60 hover:text-amber-200 text-xs px-2 py-1"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Ad Analytics Component
export function AdAnalytics() {
  useEffect(() => {
    // Track ad impressions and clicks
    const trackAdEvent = (event: string, adSlot: string) => {
      // Send to your analytics service
      console.log(`Ad Event: ${event} - Slot: ${adSlot}`)
    }

    // Listen for ad events
    const handleAdLoad = (event: any) => {
      trackAdEvent('ad_loaded', event.detail?.adSlot)
    }

    const handleAdClick = (event: any) => {
      trackAdEvent('ad_clicked', event.detail?.adSlot)
    }

    window.addEventListener('adLoaded', handleAdLoad)
    window.addEventListener('adClicked', handleAdClick)

    return () => {
      window.removeEventListener('adLoaded', handleAdLoad)
      window.removeEventListener('adClicked', handleAdClick)
    }
  }, [])

  return null
}

export default AdSense
