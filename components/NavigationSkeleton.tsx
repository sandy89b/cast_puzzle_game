export default function NavigationSkeleton() {
  return (
    <nav className="sticky top-0 z-50 border-b border-amber-500/20 bg-gradient-to-r from-black via-amber-950/40 to-black backdrop-blur-xl shadow-lg shadow-amber-500/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent">
              Cast Party
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-20 h-9 bg-amber-900/20 animate-pulse rounded-lg" />
            <div className="w-24 h-9 bg-amber-900/20 animate-pulse rounded-lg" />
            <div className="w-20 h-9 bg-amber-900/20 animate-pulse rounded-lg" />
            <div className="w-16 h-9 bg-amber-900/20 animate-pulse rounded-lg" />
          </div>
        </div>
      </div>
    </nav>
  )
}
