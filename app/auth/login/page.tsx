'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        setError(error.message)
        setLoading(false)
        return
      }

      router.push('/dashboard')
      router.refresh()
    } catch (err: any) {
      setError(err.message || 'An error occurred')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            {/* <div className="w-12 h-12 rounded-lg overflow-hidden shadow-lg shadow-green-800/30 ring-2 ring-green-700/40">
              <img src="/logo.png" alt="Cast Party" className="w-full h-full object-cover" />
            </div> */}
            <h1 className="text-5xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent">
              Cast Party
            </h1>
          </div>
          <p className="text-gray-600">Sign in to your account</p>
        </div>

        <div className="relative overflow-hidden bg-white border-2 border-green-700 rounded-3xl p-8 backdrop-blur-sm shadow-lg shadow-green-800/20">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-100/30 rounded-full blur-3xl" />
          
          <div className="relative">
            <form onSubmit={handleLogin} className="space-y-6">
              {error && (
                <div className="bg-rose-50 border-2 border-rose-300 text-rose-700 px-4 py-3 rounded-xl text-sm font-medium">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-800 mb-2">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3.5 bg-white border-2 border-green-700 rounded-xl text-gray-800 placeholder-gray-400 outline-none ring-2 ring-transparent transition-all duration-300 focus:border-green-800 focus:ring-green-200/50"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-gray-800 mb-2">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3.5 bg-white border-2 border-green-700 rounded-xl text-gray-800 placeholder-gray-400 outline-none ring-2 ring-transparent transition-all duration-300 focus:border-green-800 focus:ring-green-200/50"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-green-700 via-green-800 to-green-700 hover:from-green-600 hover:via-green-700 hover:to-green-600 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-green-800/30 hover:shadow-green-800/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:from-gray-400 disabled:to-gray-500 ring-1 ring-green-700/50"
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-gray-600">
              Don't have an account?{' '}
              <Link href="/auth/register" className="text-green-800 hover:text-green-900 font-semibold transition-colors">
                Sign up
              </Link>
            </div>

            <div className="mt-4 text-center">
              <Link href="/" className="text-sm text-gray-500 hover:text-green-800 transition-colors">
                Continue as guest
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

