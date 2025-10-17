// Ad Configuration and Utilities
export const AD_CONFIG = {
  // AdSense Client ID (get from Google AdSense)
  CLIENT_ID: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || 'ca-pub-3378826033639929',
  
  // Ad Slot IDs (create these in AdSense dashboard)
  SLOTS: {
    CONTENT_RECTANGLE: process.env.NEXT_PUBLIC_ADSENSE_CONTENT_SLOT || '1234567890',
    FOOTER_BANNER: process.env.NEXT_PUBLIC_ADSENSE_BOTTOM_SLOT || '3184341816',
  },
  
  // Ad Placement Rules
  PLACEMENTS: {
    // Show ads after game completion
    POST_GAME: true,
    // Show ads in archive for free users
    ARCHIVE_PAGE: true,
    // Show ads on leaderboard
    LEADERBOARD: true,
    // Show ads on profile page
    PROFILE_PAGE: false, // Keep profile clean
  },
  
  // Ad Display Settings
  DISPLAY: {
    // Minimum time between ad displays (seconds)
    MIN_INTERVAL: 30,
    // Maximum ads per page
    MAX_PER_PAGE: 3,
    // Show ads only after user interaction
    REQUIRE_INTERACTION: true,
  }
}

// Ad Placement Strategy
export const AD_PLACEMENT_STRATEGY = {
  // Home page (daily puzzle)
  HOME: {
    positions: ['bottom'] as const,
    frequency: 'after_completion' as const,
    maxAds: 1
  },
  
  // Archive page
  ARCHIVE: {
    positions: ['top', 'in-content'] as const,
    frequency: 'immediate' as const,
    maxAds: 2
  },
  
  // Leaderboard page
  LEADERBOARD: {
    positions: ['bottom'] as const,
    frequency: 'immediate' as const,
    maxAds: 1
  },
  
  // Profile page
  PROFILE: {
    positions: [] as const,
    frequency: 'never' as const,
    maxAds: 0
  }
}

// Ad Revenue Optimization
export const AD_OPTIMIZATION = {
  // A/B testing for ad placements
  TEST_PLACEMENTS: true,
  
  // Track ad performance
  TRACK_PERFORMANCE: true,
  
  // Optimize for mobile
  MOBILE_FIRST: true,
  
  // Lazy load ads
  LAZY_LOAD: true,
  
  // Respect user preferences
  RESPECT_DNT: true, // Do Not Track
}

// Ad Block Detection
export function detectAdBlock(): Promise<boolean> {
  return new Promise((resolve) => {
    const testAd = document.createElement('div')
    testAd.innerHTML = '&nbsp;'
    testAd.className = 'adsbox'
    testAd.style.cssText = 'position:absolute;left:-10000px;'
    
    document.body.appendChild(testAd)
    
    setTimeout(() => {
      const isBlocked = testAd.offsetHeight === 0
      document.body.removeChild(testAd)
      resolve(isBlocked)
    }, 100)
  })
}

// Ad Revenue Calculator
export function calculateAdRevenue(
  impressions: number,
  cpm: number = 2.5, // Default CPM for gaming sites
  clickRate: number = 0.5 // Default CTR %
): number {
  const revenue = (impressions / 1000) * cpm
  const clicks = impressions * (clickRate / 100)
  const clickRevenue = clicks * 0.1 // Assume $0.10 per click
  
  return revenue + clickRevenue
}

// Ad Performance Metrics
export interface AdMetrics {
  impressions: number
  clicks: number
  revenue: number
  ctr: number // Click-through rate
  cpm: number // Cost per mille
  viewability: number // Viewability percentage
}

export function trackAdMetrics(adSlot: string, metrics: Partial<AdMetrics>) {
  // Send to your analytics service
  console.log(`Ad Metrics - Slot: ${adSlot}`, metrics)
  
  // Store in Supabase for analysis
  // This would be implemented in your analytics API
}

// Ad Loading States
export enum AdLoadingState {
  LOADING = 'loading',
  LOADED = 'loaded',
  ERROR = 'error',
  BLOCKED = 'blocked'
}

// Ad Error Handling
export function handleAdError(error: any, adSlot: string) {
  console.error(`Ad Error - Slot: ${adSlot}:`, error)
  
  // Track ad errors for optimization
  trackAdMetrics(adSlot, {
    impressions: 0,
    clicks: 0,
    revenue: 0,
    ctr: 0,
    cpm: 0,
    viewability: 0
  })
}

// Ad Refresh Logic
export function shouldRefreshAd(
  lastShown: Date,
  userTier: 'free' | 'plus',
  pageViews: number
): boolean {
  // Don't refresh for subscribers
  if (userTier === 'plus') return false
  
  // Don't refresh too frequently
  const timeSinceLastAd = Date.now() - lastShown.getTime()
  if (timeSinceLastAd < AD_CONFIG.DISPLAY.MIN_INTERVAL * 1000) return false
  
  // Refresh based on page views
  return pageViews % 3 === 0 // Every 3rd page view
}

// Mobile Ad Optimization
export function getMobileAdConfig() {
  return {
    format: 'mobile_banner' as const,
    width: 320,
    height: 50,
    responsive: true,
    style: {
      display: 'block',
      width: '100%',
      height: '50px',
      margin: '10px auto'
    }
  }
}

// Desktop Ad Optimization
export function getDesktopAdConfig() {
  return {
    format: 'rectangle' as const,
    width: 300,
    height: 250,
    responsive: true,
    style: {
      display: 'block',
      width: '300px',
      height: '250px',
      margin: '20px auto'
    }
  }
}

// Ad Consent Management (GDPR/CCPA)
export function getAdConsent(): boolean {
  // Check if user has consented to ads
  const consent = localStorage.getItem('ad_consent')
  return consent === 'true'
}

export function setAdConsent(consent: boolean) {
  localStorage.setItem('ad_consent', consent.toString())
  
  // Update AdSense consent
  if (typeof window !== 'undefined' && (window as any).gtag) {
    ;(window as any).gtag('consent', 'update', {
      ad_storage: consent ? 'granted' : 'denied'
    })
  }
}

// Ad Revenue Reporting
export function generateAdReport(metrics: AdMetrics[]): {
  totalImpressions: number
  totalClicks: number
  totalRevenue: number
  averageCTR: number
  averageCPM: number
} {
  const totals = metrics.reduce((acc, metric) => ({
    impressions: acc.impressions + metric.impressions,
    clicks: acc.clicks + metric.clicks,
    revenue: acc.revenue + metric.revenue,
    ctr: acc.ctr + metric.ctr,
    cpm: acc.cpm + metric.cpm
  }), { impressions: 0, clicks: 0, revenue: 0, ctr: 0, cpm: 0 })

  return {
    totalImpressions: totals.impressions,
    totalClicks: totals.clicks,
    totalRevenue: totals.revenue,
    averageCTR: totals.ctr / metrics.length,
    averageCPM: totals.cpm / metrics.length
  }
}
