'use client'

import ArchiveManager from '@/components/admin/ArchiveManager'

export default function AdminArchivePage() {
  return (
    <div className="min-h-screen text-gray-800 relative overflow-hidden bg-gradient-to-br from-[#f5f3f0] via-[#fefefe] to-[#f9f7f4]">
      {/* Decorative Stars Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-32 text-yellow-300/40">
          <svg width="60" height="60" viewBox="0 0 60 60" fill="currentColor">
            <path d="M30 0 L32 28 L60 30 L32 32 L30 60 L28 32 L0 30 L28 28 Z" />
          </svg>
        </div>
        <div className="absolute top-32 right-48 text-yellow-300/30">
          <svg width="30" height="30" viewBox="0 0 30 30" fill="currentColor">
            <path d="M15 0 L16 14 L30 15 L16 16 L15 30 L14 16 L0 15 L14 14 Z" />
          </svg>
        </div>
        <div className="absolute bottom-40 right-40 text-yellow-300/40">
          <svg width="55" height="55" viewBox="0 0 55 55" fill="currentColor">
            <path d="M27.5 0 L29 26 L55 27.5 L29 29 L27.5 55 L26 29 L0 27.5 L26 26 Z" />
          </svg>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-[#57bc45] mb-2">Archive Management</h1>
            <p className="text-gray-700">Manage the 3-tier archive system for daily, subscriber, and bonus puzzles</p>
          </div>
          
          <ArchiveManager />
        </div>
      </div>
    </div>
  )
}
