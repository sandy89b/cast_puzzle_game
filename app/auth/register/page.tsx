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
    <div className="min-h-screen bg-gradient-to-br from-[#f5f3f0] via-[#fefefe] to-[#f9f7f4] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            {/* <div className="w-12 h-12 rounded-lg overflow-hidden shadow-lg shadow-[#57bc45]/30 ring-2 ring-[#57bc45]/40">
              <img src="/logo.png" alt="Cast Party" className="w-full h-full object-cover" />
            </div> */}
            <h1 className="text-5xl font-bold bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] bg-clip-text text-transparent">
              Cast Party
            </h1>
          </div>
          <p className="text-[#083c09]/70">Create your account</p>
        </div>

        <div className="relative overflow-hidden bg-white border-2 border-[#57bc45]/30 rounded-3xl p-8 backdrop-blur-sm shadow-lg shadow-gray-200/40">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#57bc45]/10 rounded-full blur-3xl" />
          
          <div className="relative">
            <form onSubmit={handleRegister} className="space-y-5">
              {error && (
                <div className="bg-rose-50 border-2 border-rose-300 text-rose-700 px-4 py-3 rounded-xl text-sm font-medium">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-[#083c09] mb-2">
                  Display Name
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-4 py-3.5 bg-white border-2 border-[#57bc45]/40 rounded-xl text-[#083c09] placeholder-gray-400 outline-none ring-2 ring-transparent transition-all duration-300 focus:border-[#57bc45] focus:ring-[#57bc45]/20"
                  placeholder="Your name"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-[#083c09] mb-2">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3.5 bg-white border-2 border-[#57bc45]/40 rounded-xl text-[#083c09] placeholder-gray-400 outline-none ring-2 ring-transparent transition-all duration-300 focus:border-[#57bc45] focus:ring-[#57bc45]/20"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-[#083c09] mb-2">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3.5 bg-white border-2 border-[#57bc45]/40 rounded-xl text-[#083c09] placeholder-gray-400 outline-none ring-2 ring-transparent transition-all duration-300 focus:border-[#57bc45] focus:ring-[#57bc45]/20"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-[#083c09] mb-2">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3.5 bg-white border-2 border-[#57bc45]/40 rounded-xl text-[#083c09] placeholder-gray-400 outline-none ring-2 ring-transparent transition-all duration-300 focus:border-[#57bc45] focus:ring-[#57bc45]/20"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] hover:from-[#6fd854] hover:via-[#57bc45] hover:to-[#6fd854] text-white font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-[#57bc45]/30 hover:shadow-[#57bc45]/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:from-gray-400 disabled:to-gray-500 ring-1 ring-[#57bc45]/50"
              >
                {loading ? 'Creating account...' : 'Sign up'}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-[#083c09]/70">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-[#57bc45] hover:text-[#083c09] font-semibold transition-colors">
                Sign in
              </Link>
            </div>

            <div className="mt-4 text-center">
              <Link href="/" className="text-sm text-[#083c09]/50 hover:text-[#57bc45] transition-colors">
                Continue as guest
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

