'use client'

import Link from 'next/link'

interface SubscriptionPromptProps {
  subscription: {
    highlight: string
    monthly_price?: string | null
    annual_price?: string | null
    cta?: string | null
    cta_route?: string | null
    perks: string[]
  }
}

export default function SubscriptionPrompt({ subscription }: SubscriptionPromptProps) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-amber-900/30 via-amber-950/20 to-black/40 border-2 border-amber-700/40 rounded-3xl p-6 shadow-xl shadow-amber-900/20">
      <div className="absolute top-0 right-0 w-40 h-40 bg-amber-600/15 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-amber-700/10 rounded-full blur-3xl" />
      
      <div className="relative">
        <div className="flex items-start gap-4 mb-5">
          <div className="text-4xl animate-pulse">⭐</div>
          <div className="flex-1">
            <h2 className="text-xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent mb-2">
              Cast Party Plus
            </h2>
            <p className="text-sm text-amber-200/80 leading-relaxed">{subscription.highlight}</p>
          </div>
        </div>

        {subscription.cta && (
          <div className="mb-5 p-4 bg-amber-950/30 rounded-2xl border-2 border-amber-800/40">
            <div className="flex items-baseline gap-2">
              {subscription.monthly_price && (
                <span className="text-3xl font-bold bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 bg-clip-text text-transparent">
                  {subscription.monthly_price}
                </span>
              )}
              <span className="text-sm text-amber-300/60 font-medium">/month</span>
            </div>
            {subscription.annual_price && (
              <p className="text-xs text-amber-400/60 mt-1">
                or {subscription.annual_price}/year <span className="text-amber-400">(Save 16%)</span>
              </p>
            )}
          </div>
        )}

        <ul className="space-y-2.5 mb-6">
          {subscription.perks.map((perk, index) => (
            <li key={index} className="flex items-start gap-3 text-sm text-amber-100">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-600/30 text-amber-300 text-xs mt-0.5 shrink-0 border border-amber-500/40">
                ✓
              </span>
              <span className="leading-relaxed">{perk}</span>
            </li>
          ))}
        </ul>

        {subscription.cta && subscription.cta_route && (
          <Link
            href={subscription.cta_route}
            className="group relative block w-full text-center bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-400 hover:via-amber-500 hover:to-amber-400 text-black font-bold py-4 px-6 rounded-xl shadow-2xl shadow-amber-600/30 hover:shadow-amber-500/50 transition-all duration-300 overflow-hidden ring-2 ring-amber-400/50"
          >
            <span className="relative z-10">{subscription.cta}</span>
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
          </Link>
        )}
      </div>
    </div>
  )
}

