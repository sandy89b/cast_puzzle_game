'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'

export default function Navigation() {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAdminUser, setIsAdminUser] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      
      // Any logged-in user can access admin panel
      setIsAdminUser(!!user)
      
      setLoading(false)
    }

    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      // Any logged-in user can access admin panel
      setIsAdminUser(!!session?.user)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  // Don't show navigation on auth pages
  if (pathname?.startsWith('/auth/')) {
    return null
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-amber-500/20 bg-gradient-to-r from-black via-amber-950/40 to-black backdrop-blur-xl shadow-lg shadow-amber-500/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3 group">
            <span className="text-xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent">
              Cast Party
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
           
            {loading ? (
              <div className="w-24 h-9 bg-amber-900/20 animate-pulse rounded-xl" />
            ) : user ? (
              <>
                <Link
                  href="/how-to-play"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-amber-200 hover:text-amber-100 transition-colors rounded-lg hover:bg-amber-900/30"
                >
                  How to Play
                </Link>
                <Link
                  href="/dashboard"
                  className="hidden sm:inline-flex items-center px-4 py-2 text-sm font-medium text-amber-200 hover:text-amber-100 transition-colors rounded-lg hover:bg-amber-900/30"
                >
                  Dashboard
                </Link>
                <Link
                  href="/subscription"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-amber-200 hover:text-amber-100 transition-colors rounded-lg hover:bg-amber-900/30"
                >
                  Subscription
                </Link>
                <Link
                  href="/ranking"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-amber-200 hover:text-amber-100 transition-colors rounded-lg hover:bg-amber-900/30"
                >
                  Ranking
                </Link>
                <Link
                  href="/profile"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-amber-200 hover:text-amber-100 transition-colors rounded-lg hover:bg-amber-900/30"
                >
                  Profile
                </Link>
                {isAdminUser && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-amber-200 hover:text-amber-100 transition-colors rounded-lg hover:bg-amber-900/30"
                  >
                    Admin
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-amber-300/60 hover:text-amber-300 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-amber-200 hover:text-amber-100 transition-colors rounded-lg hover:bg-amber-900/30"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  className="inline-flex items-center px-5 py-2 text-sm font-semibold bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-400 hover:via-amber-500 hover:to-amber-400 text-black rounded-xl shadow-lg shadow-amber-500/30 hover:shadow-amber-500/60 transition-all duration-300 ring-1 ring-amber-400/50"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

