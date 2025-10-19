'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function AdminSidebar() {
  const pathname = usePathname()

  const navItems = [
    { href: '/admin', label: 'Dashboard', icon: '📊' },
    { href: '/admin/puzzles', label: 'Puzzles', icon: '🎬' },
    { href: '/admin/users', label: 'Users', icon: '👥' },
    { href: '/admin/analytics', label: 'Analytics', icon: '📈' },
    { href: '/admin/sessions', label: 'Game Sessions', icon: '🎮' },
    { href: '/', label: 'Back to Game', icon: '🏠' },
  ]

  return (
    <aside className="w-64 min-h-screen bg-gradient-to-b from-amber-950/40 to-amber-950/20 border-r border-amber-900/40">
      <div className="p-6">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent mb-2">
          Admin Panel
        </h1>
        <p className="text-amber-400 text-sm">Cast Party Game</p>
      </div>

      <nav className="px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/admin' && pathname?.startsWith(item.href))
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                isActive
                  ? 'bg-gradient-to-r from-amber-600/30 to-amber-700/20 text-amber-100 border border-amber-500/40'
                  : 'text-amber-200/70 hover:bg-amber-900/30 hover:text-amber-100'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}

