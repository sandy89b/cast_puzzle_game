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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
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

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [mobileMenuOpen])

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
    <>
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[60] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <div className={`fixed top-0 left-0 h-full w-64 bg-white shadow-2xl z-[70] transform transition-transform duration-300 ease-in-out lg:hidden ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between p-4 border-b border-green-700/30">
            <span className="text-xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent">
              Cast Party
            </span>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg text-green-800 hover:bg-green-100 transition-colors"
              aria-label="Close menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Sidebar Content */}
          <div className="flex-1 overflow-y-auto py-4">
            {loading ? (
              <div className="px-4">
                <div className="w-full h-9 bg-green-700/10 animate-pulse rounded-xl" />
              </div>
            ) : user ? (
              <nav className="space-y-1 px-3">
                <Link
                  href="/how-to-play"
                  className="block px-4 py-3 text-sm font-medium text-green-800 hover:bg-green-100 rounded-lg transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                   How to Play
                </Link>
                <Link
                  href="/dashboard"
                  className="block px-4 py-3 text-sm font-medium text-green-800 hover:bg-green-100 rounded-lg transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                   Dashboard
                </Link>
                <Link
                  href="/subscription"
                  className="block px-4 py-3 text-sm font-medium text-green-800 hover:bg-green-100 rounded-lg transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                   Subscription
                </Link>
                <Link
                  href="/archive"
                  className="block px-4 py-3 text-sm font-medium text-green-800 hover:bg-green-100 rounded-lg transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                   Archive
                </Link>
                <Link
                  href="/ranking"
                  className="block px-4 py-3 text-sm font-medium text-green-800 hover:bg-green-100 rounded-lg transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                   Ranking
                </Link>
                <Link
                  href="/profile"
                  className="block px-4 py-3 text-sm font-medium text-green-800 hover:bg-green-100 rounded-lg transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                   Profile
                </Link>
                {isAdminUser && (
                  <Link
                    href="/admin"
                    className="block px-4 py-3 text-sm font-medium text-green-800 hover:bg-green-100 rounded-lg transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                     Admin
                  </Link>
                )}
                <button
                  onClick={() => {
                    handleLogout()
                    setMobileMenuOpen(false)
                  }}
                  className="block w-full text-left px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                   Logout
                </button>
              </nav>
            ) : (
              <nav className="space-y-2 px-3">
                <Link
                  href="/auth/login"
                  className="block px-4 py-3 text-sm font-medium text-green-800 hover:bg-green-100 rounded-lg transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                   Login
                </Link>
                <Link
                  href="/auth/register"
                  className="block px-4 py-3 text-sm font-semibold bg-gradient-to-r from-green-700 via-green-600 to-green-700 text-white rounded-lg text-center"
                  onClick={() => setMobileMenuOpen(false)}
                >
                   Sign up
                </Link>
              </nav>
            )}
          </div>
        </div>
      </div>

      <nav className="sticky top-0 z-40 border-b-1 border-green-700/30 bg-gradient-to-r from-gray-50 via-white to-gray-50 backdrop-blur-xl shadow-lg shadow-gray-200/30 relative overflow-hidden">
        {/* Stars in navigation */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-2 left-1/4 text-yellow-400/30">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
              <path d="M6 0 L6.5 6 L12 6 L6.5 6 L6 12 L5.5 6 L0 6 L5.5 6 Z" />
            </svg>
          </div>
          <div className="absolute top-3 right-1/3 text-yellow-400/25">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
              <path d="M5 0 L5.5 5 L10 5 L5.5 5 L5 10 L4.5 5 L0 5 L4.5 5 Z" />
            </svg>
          </div>
          <div className="absolute top-1 left-2/3 text-yellow-400/20">
            <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor">
              <path d="M4 0 L4.5 4 L8 4 L4.5 4 L4 8 L3.5 4 L0 4 L3.5 4 Z" />
            </svg>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden inline-flex items-center justify-center p-2 rounded-lg text-green-800 hover:bg-green-100 transition-colors"
                aria-label="Open menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              <Link href="/" className="flex items-center gap-3 group">
                <span className="text-xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent">
                  Cast Party
                </span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-2 sm:gap-3">
            {loading ? (
              <div className="w-24 h-9 bg-green-700/10 animate-pulse rounded-xl" />
            ) : user ? (
              <>
                <Link
                  href="/how-to-play"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-green-800 hover:text-green-900 transition-colors rounded-lg hover:bg-green-100"
                >
                  How to Play
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-green-800 hover:text-green-900 transition-colors rounded-lg hover:bg-green-100"
                >
                  Dashboard
                </Link>
                <Link
                  href="/subscription"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-green-800 hover:text-green-900 transition-colors rounded-lg hover:bg-green-100"
                >
                  Subscription
                </Link>
                <Link
                  href="/archive"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-green-800 hover:text-green-900 transition-colors rounded-lg hover:bg-green-100"
                >
                  Archive
                </Link>
                <Link
                  href="/ranking"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-green-800 hover:text-green-900 transition-colors rounded-lg hover:bg-green-100"
                >
                  Ranking
                </Link>
                <Link
                  href="/profile"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-green-800 hover:text-green-900 transition-colors rounded-lg hover:bg-green-100"
                >
                  Profile
                </Link>
                {isAdminUser && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-green-800 hover:text-green-900 transition-colors rounded-lg hover:bg-green-100"
                  >
                    Admin
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-green-800 hover:text-green-900 transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-green-800 hover:text-green-900 transition-colors rounded-lg hover:bg-green-100"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  className="inline-flex items-center gap-1 px-5 py-2 text-sm font-semibold bg-gradient-to-r from-green-700 via-green-600 to-green-700 hover:from-green-600 hover:via-green-700 hover:to-green-600 text-white rounded-xl shadow-lg shadow-green-700/30 hover:shadow-green-700/60 transition-all duration-300 ring-1 ring-green-700/50"
                >
                  <span>✨</span> Sign up
                </Link>
              </>
            )}
            </div>
          </div>

        </div>
      </nav>
    </>
  )
}

