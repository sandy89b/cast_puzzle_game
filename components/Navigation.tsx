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
    <nav className="sticky top-0 z-50 border-b-1 border-[#57bc45]/60 bg-gradient-to-r from-[#ebe9e6] via-[#f0eee8] to-[#ebe9e6] backdrop-blur-xl shadow-lg shadow-gray-200/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3 group">
            <span className="text-xl font-bold bg-gradient-to-r from-[#083c09] via-[#57bc45] to-[#083c09] bg-clip-text text-transparent">
              Cast Party
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">

            {loading ? (
              <div className="w-24 h-9 bg-[#57bc45]/10 animate-pulse rounded-xl" />
            ) : user ? (
              <>
                <Link
                  href="/how-to-play"
                   className="hidden sm:inline-flex items-center px-4 py-2 text-sm font-medium text-[#083c09]/70 hover:text-[#083c09] transition-colors rounded-lg hover:bg-[#57bc45]/10"
                >
              How to Play
                </Link>
                <Link
                  href="/dashboard"
                  className="hidden sm:inline-flex items-center px-4 py-2 text-sm font-medium text-[#083c09]/70 hover:text-[#083c09] transition-colors rounded-lg hover:bg-[#57bc45]/10"
                >
                  Dashboard
                </Link>
                <Link
                  href="/subscription"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-[#083c09]/70 hover:text-[#083c09] transition-colors rounded-lg hover:bg-[#57bc45]/10"
                >
                  Subscription
                </Link>
                <Link
                  href="/ranking"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-[#083c09]/70 hover:text-[#083c09] transition-colors rounded-lg hover:bg-[#57bc45]/10"
                >
                  Ranking
                </Link>
                <Link
                  href="/profile"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-[#083c09]/70 hover:text-[#083c09] transition-colors rounded-lg hover:bg-[#57bc45]/10"
                >
                  Profile
                </Link>
                {isAdminUser && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-[#083c09]/70 hover:text-[#083c09] transition-colors rounded-lg hover:bg-[#57bc45]/10"
                  >
                    Admin
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-[#083c09]/50 hover:text-[#083c09] transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-[#083c09]/70 hover:text-[#083c09] transition-colors rounded-lg hover:bg-[#57bc45]/10"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  className="inline-flex items-center gap-1 px-5 py-2 text-sm font-semibold bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] hover:from-[#6fd854] hover:via-[#57bc45] hover:to-[#6fd854] text-white rounded-xl shadow-lg shadow-[#57bc45]/30 hover:shadow-[#57bc45]/60 transition-all duration-300 ring-1 ring-[#57bc45]/50"
                >
                  <span>✨</span> Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

