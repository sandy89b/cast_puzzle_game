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
  position: 'bottom' | 'in-content' | 'after-puzzle' | 'sticky-footer'
  className?: string
}

interface StickyFooterAdProps {
  className?: string
}

interface AfterPuzzleAdProps {
  className?: string
  showCTA?: boolean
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
          .single()
        
        if (profile && !error) {
          setUserTier(((profile as PlayerProfile).subscription_tier as 'free' | 'plus') || 'free')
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
          if (typeof window !== 'undefined') {
            ;(window as any).adsbygoogle = (window as any).adsbygoogle || []
            if (Array.isArray((window as any).adsbygoogle)) {
              ;(window as any).adsbygoogle.push({})
            }
          }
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
      case 'after-puzzle':
        return {
          adSlot: process.env.NEXT_PUBLIC_ADSENSE_CONTENT_SLOT || '1234567890',
          adFormat: 'auto' as const,
          style: { 
            display: 'block',
            width: '100%',
            minHeight: '90px',
            margin: '0'
          }
        }
      case 'sticky-footer':
        return {
          adSlot: process.env.NEXT_PUBLIC_ADSENSE_BOTTOM_SLOT || '3184341816',
          adFormat: 'horizontal' as const,
          style: { 
            display: 'block',
            width: '100%',
            height: '60px',
            margin: '0'
          }
        }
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
          .single()
        
        if (profile && !error) {
          const tier = ((profile as PlayerProfile).subscription_tier as 'free' | 'plus') || 'free'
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

// After Puzzle Ad Component - Shows after completing puzzle
export function AfterPuzzleAd({ className = '', showCTA = true }: AfterPuzzleAdProps) {
  const [userTier, setUserTier] = useState<'free' | 'plus'>('free')

  useEffect(() => {
    const checkUserTier = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const { data: profile } = await supabase
          .from('player_profiles')
          .select('subscription_tier')
          .eq('user_id', user.id)
          .single() as { data: PlayerProfile | null, error: any }
        
        if (profile) {
          setUserTier(((profile as PlayerProfile).subscription_tier as 'free' | 'plus') || 'free')
        }
      }
    }

    checkUserTier()
  }, [])

  // Don't show for subscribers
  if (userTier === 'plus') {
    return null
  }

  return (
    <div className={`after-puzzle-ad-container mt-6 ${className}`}>
      {/* Ad Banner */}
      <div className="bg-white/80 backdrop-blur-sm border border-[#57bc45]/20 rounded-2xl p-4 shadow-sm">
        <p className="text-xs text-gray-500 text-center mb-2">Advertisement</p>
        <AdBanner position="after-puzzle" />
      </div>

      {/* Subscription CTA */}
      {showCTA && (
        <div className="mt-4 text-center p-6 bg-white border-2 border-[#57bc45]/30 rounded-2xl shadow-lg">
          <h3 className="text-[#083c09] font-bold text-lg mb-2">
            🎉 Great job! Ready for more?
          </h3>
          <p className="text-[#083c09]/70 text-sm mb-4">
            Go ad-free and unlock the full archive with Cast Party Plus!
          </p>
          <button
            onClick={() => window.location.href = '/subscription'}
            className="bg-gradient-to-r from-[#57bc45] to-[#6fd854] hover:from-[#6fd854] hover:to-[#57bc45] text-white font-bold px-6 py-3 rounded-xl transition-all duration-300 shadow-lg shadow-[#57bc45]/30 hover:shadow-[#57bc45]/50"
          >
            ✨ Upgrade to Plus
          </button>
        </div>
      )}
    </div>
  )
}

// Sticky Footer Ad Component - Fixed at bottom of screen
export function StickyFooterAd({ className = '' }: StickyFooterAdProps) {
  const [userTier, setUserTier] = useState<'free' | 'plus'>('free')
  const [isVisible, setIsVisible] = useState(true)
  const [isMinimized, setIsMinimized] = useState(false)

  useEffect(() => {
    const checkUserTier = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const { data: profile } = await supabase
          .from('player_profiles')
          .select('subscription_tier')
          .eq('user_id', user.id)
          .single() as { data: PlayerProfile | null, error: any }
        
        if (profile) {
          setUserTier(((profile as PlayerProfile).subscription_tier as 'free' | 'plus') || 'free')
        }
      }
    }

    checkUserTier()
  }, [])

  // Don't show for subscribers or if closed
  if (userTier === 'plus' || !isVisible) {
    return null
  }

  if (isMinimized) {
    return (
      <div className={`fixed bottom-4 right-4 z-40 ${className}`}>
        <button
          onClick={() => setIsMinimized(false)}
          className="bg-[#57bc45] hover:bg-[#6fd854] text-white px-4 py-2 rounded-full shadow-lg transition-all duration-300"
          aria-label="Show ad"
        >
          <span className="text-sm font-semibold">Show Ad</span>
        </button>
      </div>
    )
  }

  return (
    <div className={`fixed bottom-0 left-0 right-0 z-40 ${className}`}>
      <div className="bg-white/95 backdrop-blur-md border-t-2 border-[#57bc45]/30 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 py-2">
          {/* Mobile/Desktop Responsive Container */}
          <div className="flex items-center justify-between gap-2">
            {/* Ad Container */}
            <div className="flex-1 min-h-[60px] flex items-center justify-center">
              <AdBanner position="sticky-footer" />
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsMinimized(true)}
                className="text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Minimize ad"
                title="Minimize"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <button
                onClick={() => setIsVisible(false)}
                className="text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Close ad"
                title="Close"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Small text */}
          <p className="text-xs text-center text-gray-400 mt-1">
            <a href="/subscription" className="hover:text-[#57bc45] transition-colors">Remove ads with Plus</a>
          </p>
        </div>
      </div>
    </div>
  )
}

export default AdSense
