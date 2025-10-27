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
    <div className="relative overflow-hidden bg-white border-2 border-[#57bc45]/30 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl shadow-[#57bc45]/20">
      <div className="absolute top-0 right-0 w-40 h-40 bg-yellow-100/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#57bc45]/10 rounded-full blur-3xl" />
      
      <div className="relative">
        <div className="flex items-start gap-3 sm:gap-4 mb-4 sm:mb-5">
          <div className="text-3xl sm:text-4xl animate-pulse">⭐</div>
          <div className="flex-1">
            <h2 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-[#57bc45] via-yellow-500 to-[#57bc45] bg-clip-text text-transparent mb-1 sm:mb-2">
              ✨ Cast Party Plus
            </h2>
            <p className="text-xs sm:text-sm text-[#083c09]/70 leading-relaxed">{subscription.highlight}</p>
          </div>
        </div>

        {subscription.cta && (
          <div className="mb-4 sm:mb-5 p-3 sm:p-4 bg-[#57bc45]/10 rounded-xl sm:rounded-2xl border-2 border-[#57bc45]/30">
            <div className="flex items-baseline gap-2">
              {subscription.monthly_price && (
                <span className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] bg-clip-text text-transparent">
                  {subscription.monthly_price}
                </span>
              )}
              <span className="text-xs sm:text-sm text-[#083c09]/70 font-medium">/month</span>
            </div>
            {subscription.annual_price && (
              <p className="text-xs text-[#083c09]/70 mt-1">
                or {subscription.annual_price}/year <span className="text-[#57bc45] font-semibold">(Save 16%)</span>
              </p>
            )}
          </div>
        )}

        <ul className="space-y-2 sm:space-y-2.5 mb-4 sm:mb-6">
          {subscription.perks.map((perk, index) => (
            <li key={index} className="flex items-start gap-2 sm:gap-3 text-xs sm:text-sm text-[#083c09]/80">
              <span className="inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#57bc45]/20 text-[#57bc45] text-xs mt-0.5 shrink-0 border border-[#57bc45]/40">
                ✓
              </span>
              <span className="leading-relaxed">{perk}</span>
            </li>
          ))}
        </ul>

        {subscription.cta && subscription.cta_route && (
          <Link
            href={subscription.cta_route}
            className="group relative block w-full text-center bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] hover:from-[#6fd854] hover:via-[#57bc45] hover:to-[#6fd854] text-white font-bold py-3 sm:py-4 px-4 sm:px-6 rounded-xl shadow-2xl shadow-[#57bc45]/30 hover:shadow-[#57bc45]/50 transition-all duration-300 overflow-hidden ring-2 ring-[#57bc45]/50 text-sm sm:text-base"
          >
            <span className="relative z-10">✨ {subscription.cta}</span>
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
          </Link>
        )}
      </div>
    </div>
  )
}

