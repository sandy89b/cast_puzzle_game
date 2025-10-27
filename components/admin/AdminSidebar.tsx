'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const icons = {
  dashboard: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  puzzles: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="2" y="2" width="20" height="20" rx="2" />
      <path d="M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5" />
    </svg>
  ),
  users: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  analytics: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  ),
  sessions: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="6" y="4" width="12" height="13" rx="2" />
      <path d="M9 17v4M15 17v4M7 21h10M12 4v3" />
      <circle cx="9" cy="10" r="1" fill="currentColor" />
      <circle cx="15" cy="10" r="1" fill="currentColor" />
    </svg>
  ),
  home: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
}

export default function AdminSidebar() {
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = useState(false)

  const navItems = [
    { href: '/admin', label: 'Dashboard', icon: icons.dashboard },
    { href: '/admin/puzzles', label: 'Puzzles', icon: icons.puzzles },
    { href: '/admin/users', label: 'Users', icon: icons.users },
    { href: '/admin/analytics', label: 'Analytics', icon: icons.analytics },
    { href: '/admin/sessions', label: 'Game Sessions', icon: icons.sessions },
    { href: '/', label: 'Back to Game', icon: icons.home },
  ]

  return (
    <aside className={`${isCollapsed ? 'w-14 sm:w-16 md:w-20' : 'w-16 sm:w-20 md:w-64'} min-h-screen bg-white border-r border-green-700 shadow-lg shadow-green-800/20 transition-all duration-300 flex-shrink-0`}>
      <div className="p-2 sm:p-3 md:p-6 relative">
        <div className="flex items-center justify-between mb-1 sm:mb-2">
          {!isCollapsed && (
            <h1 className="hidden md:block text-xl lg:text-2xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent">
              Admin Panel
            </h1>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`${isCollapsed ? 'mx-auto' : 'hidden md:block'} p-1.5 sm:p-2 rounded-lg hover:bg-green-100 transition-colors text-green-800 cursor-pointer`}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isCollapsed ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7M18 19l-7-7 7-7" />
              )}
            </svg>
          </button>
        </div>
        {!isCollapsed && (
          <p className="hidden md:block text-green-800 text-xs sm:text-sm font-medium">Cast Party Game</p>
        )}
      </div>

      <nav className="px-1 sm:px-2 md:px-3 space-y-0.5 sm:space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/admin' && item.href !== '/' && pathname?.startsWith(item.href))
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-center md:justify-start md:gap-3'} px-2 sm:px-3 md:px-4 py-2 sm:py-2.5 md:py-3 rounded-xl md:rounded-2xl transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-green-100 to-green-200 text-gray-800 border-l-2 border-green-700 shadow-md shadow-green-700/20'
                  : 'text-gray-600 hover:bg-green-50 hover:text-gray-800'
              }`}
              title={item.label}
            >
              <span className={`${isActive ? 'text-green-800' : 'text-gray-500'} flex-shrink-0`}>{item.icon}</span>
              {!isCollapsed && <span className="hidden md:inline font-medium text-sm">{item.label}</span>}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}

