'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name,
          },
        },
      })

      if (error) {
        setError(error.message)
        setLoading(false)
        return
      }

      // Create player profile
      if (data.user) {
        await (supabase as any).from('player_profiles').insert({
          user_id: data.user.id,
          points_balance: 0,
          current_streak: 0,
          longest_streak: 0,
          monthly_score: 0,
          lifetime_score: 0,
          subscription_tier: 'free',
        })
      }

      router.push('/dashboard')
      router.refresh()
    } catch (err: any) {
      setError(err.message || 'An error occurred')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            {/* <div className="w-12 h-12 rounded-lg overflow-hidden shadow-lg shadow-amber-500/30 ring-2 ring-amber-500/40">
              <img src="/logo.png" alt="Cast Party" className="w-full h-full object-cover" />
            </div> */}
            <h1 className="text-5xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent">
              Cast Party
            </h1>
          </div>
          <p className="text-amber-300/70">Create your account</p>
        </div>

        <div className="relative overflow-hidden bg-gradient-to-br from-amber-950/30 via-amber-950/10 to-transparent border-2 border-amber-900/40 rounded-3xl p-8 backdrop-blur-sm shadow-lg shadow-amber-950/20">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-600/10 rounded-full blur-3xl" />
          
          <div className="relative">
            <form onSubmit={handleRegister} className="space-y-5">
              {error && (
                <div className="bg-rose-500/10 border-2 border-rose-500/40 text-rose-200 px-4 py-3 rounded-xl text-sm font-medium">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-amber-200 mb-2">
                  Display Name
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-4 py-3.5 bg-black/40 border-2 border-amber-900/40 rounded-xl text-amber-100 placeholder-amber-700/50 outline-none ring-2 ring-transparent transition-all duration-300 focus:border-amber-600/50 focus:ring-amber-700/20"
                  placeholder="Your name"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-amber-200 mb-2">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3.5 bg-black/40 border-2 border-amber-900/40 rounded-xl text-amber-100 placeholder-amber-700/50 outline-none ring-2 ring-transparent transition-all duration-300 focus:border-amber-600/50 focus:ring-amber-700/20"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-amber-200 mb-2">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3.5 bg-black/40 border-2 border-amber-900/40 rounded-xl text-amber-100 placeholder-amber-700/50 outline-none ring-2 ring-transparent transition-all duration-300 focus:border-amber-600/50 focus:ring-amber-700/20"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-amber-200 mb-2">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3.5 bg-black/40 border-2 border-amber-900/40 rounded-xl text-amber-100 placeholder-amber-700/50 outline-none ring-2 ring-transparent transition-all duration-300 focus:border-amber-600/50 focus:ring-amber-700/20"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-400 hover:via-amber-500 hover:to-amber-400 text-black font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:from-stone-700 disabled:to-stone-800 ring-1 ring-amber-400/50"
              >
                {loading ? 'Creating account...' : 'Sign up'}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-amber-300/70">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-amber-300 hover:text-amber-200 font-semibold transition-colors">
                Sign in
              </Link>
            </div>

            <div className="mt-4 text-center">
              <Link href="/" className="text-sm text-amber-400/50 hover:text-amber-400/70 transition-colors">
                Continue as guest
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

