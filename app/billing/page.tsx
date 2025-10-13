import { createServerSupabaseClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

async function getProfile() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: profile } = await supabase
    .from('player_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  return { user, profile }
}

export default async function BillingPage() {
  const { user, profile } = await getProfile()

  return (
    <div className="min-h-screen text-amber-50">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent mb-10 text-center">
          Subscription & Billing
        </h1>

        <div className="relative overflow-hidden bg-gradient-to-br from-amber-900/30 via-amber-950/20 to-black/40 border-2 border-amber-700/40 rounded-3xl p-8 sm:p-10 backdrop-blur-sm shadow-2xl shadow-amber-900/20">
          <div className="absolute top-0 right-0 w-48 h-48 bg-amber-600/15 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-amber-700/10 rounded-full blur-3xl" />
          
          <div className="relative text-center mb-10">
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="text-5xl animate-pulse">⭐</span>
              <h2 className="text-4xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent">
                Cast Party Plus
              </h2>
            </div>
            <p className="text-amber-200">
              Current Plan: <span className={`font-bold text-lg ${(profile as any)?.subscription_tier === 'plus' ? 'text-amber-300' : 'text-amber-400/60'}`}>
                {(profile as any)?.subscription_tier === 'plus' ? '⭐ Plus Subscriber' : 'Free Tier'}
              </span>
            </p>
          </div>

          <div className="relative">
            {(profile as any)?.subscription_tier === 'plus' ? (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-amber-600/20 to-amber-700/10 border-2 border-amber-500/40 rounded-2xl p-8 text-center shadow-lg shadow-amber-600/20">
                  <p className="text-amber-100 text-lg font-semibold mb-2">✓ You're subscribed to Cast Party Plus</p>
                  <p className="text-sm text-amber-200/80 leading-relaxed">
                    Enjoy all premium features including streak bonuses, reduced hint costs, and archive access.
                  </p>
                </div>
                
                <div className="text-center text-sm text-amber-300/70 p-6 bg-amber-950/20 rounded-2xl border-2 border-amber-900/30">
                  <p className="font-medium">Subscription management coming soon!</p>
                  <p className="mt-2">For now, contact support to manage your subscription.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-10">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="group relative overflow-hidden bg-gradient-to-br from-amber-950/30 via-amber-950/10 to-transparent border-2 border-amber-800/40 rounded-2xl p-6 hover:border-amber-700/50 transition-all duration-300 shadow-lg shadow-amber-950/20">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-amber-600/10 rounded-full blur-2xl" />
                    <div className="relative">
                      <h3 className="text-2xl font-bold text-amber-100 mb-4">Monthly</h3>
                      <div className="flex items-baseline gap-2 mb-6">
                        <span className="text-4xl font-bold bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 bg-clip-text text-transparent">
                          $1.99
                        </span>
                        <span className="text-amber-300/60">/month</span>
                      </div>
                      <button className="w-full bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-400 hover:via-amber-500 hover:to-amber-400 text-black font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-all duration-300 ring-1 ring-amber-400/50">
                        Subscribe Monthly
                      </button>
                    </div>
                  </div>

                  <div className="group relative overflow-hidden bg-gradient-to-br from-amber-800/30 via-amber-900/20 to-transparent border-2 border-amber-600/50 rounded-2xl p-6 hover:border-amber-500/60 transition-all duration-300 shadow-xl shadow-amber-800/20">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/15 rounded-full blur-2xl" />
                    <div className="relative">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-2xl font-bold text-amber-100">Yearly</h3>
                        <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold bg-gradient-to-r from-amber-400 to-amber-500 text-black rounded-full shadow-lg">
                          Save 16%
                        </span>
                      </div>
                      <div className="flex items-baseline gap-2 mb-6">
                        <span className="text-4xl font-bold bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 bg-clip-text text-transparent">
                          $20.00
                        </span>
                        <span className="text-amber-300/60">/year</span>
                      </div>
                      <button className="w-full bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-400 hover:via-amber-500 hover:to-amber-400 text-black font-bold py-3.5 px-6 rounded-xl shadow-xl shadow-amber-500/40 hover:shadow-amber-500/60 transition-all duration-300 ring-2 ring-amber-400/50">
                        Subscribe Yearly
                      </button>
                    </div>
                  </div>
                </div>

                <div className="border-t-2 border-amber-800/40 pt-8">
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent mb-6">
                    ✨ Plus Features
                  </h3>
                  <ul className="grid sm:grid-cols-2 gap-4">
                    {[
                      'Daily streak multipliers for bonus points',
                      'Three bonus hints each month',
                      'Reduced hint costs (10-20 points vs 15-25)',
                      'Full puzzle archive access',
                      'Ad-free experience',
                      'Priority support',
                    ].map((feature, index) => (
                      <li key={index} className="flex items-start gap-3 p-3 rounded-xl bg-amber-950/20 border-2 border-amber-900/30 hover:border-amber-800/40 transition-all duration-300">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-600/30 text-amber-300 text-xs mt-0.5 shrink-0 border border-amber-500/40">
                          ✓
                        </span>
                        <span className="text-amber-100 leading-relaxed">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="text-center text-sm text-amber-300/70 p-6 bg-amber-950/20 rounded-2xl border-2 border-amber-900/30">
                  <p className="font-medium">Note: Stripe integration is required to process payments.</p>
                  <p className="mt-1">Add your Stripe keys to enable subscriptions.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-sm text-amber-400/60 hover:text-amber-300 transition-colors duration-300"
          >
            <span>←</span> Back to game
          </Link>
        </div>
      </div>
    </div>
  )
}

