'use client'

import { useState } from 'react'

interface PaginationProps {
  totalItems: number
  currentPage: number
  itemsPerPage: number
  onPageChange: (page: number) => void
  onItemsPerPageChange: (itemsPerPage: number) => void
}

export default function Pagination({
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: PaginationProps) {
  const totalPages = Math.ceil(totalItems / itemsPerPage)
  const startItem = (currentPage - 1) * itemsPerPage + 1
  const endItem = Math.min(currentPage * itemsPerPage, totalItems)

  const itemsPerPageOptions = [5, 10, 20, 50]

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      onPageChange(page)
    }
  }

  const getPageNumbers = () => {
    const pages: (number | string)[] = []
    const maxVisible = 5

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i)
        }
        pages.push('...')
        pages.push(totalPages)
      } else if (currentPage >= totalPages - 2) {
        pages.push(1)
        pages.push('...')
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i)
        }
      } else {
        pages.push(1)
        pages.push('...')
        pages.push(currentPage - 1)
        pages.push(currentPage)
        pages.push(currentPage + 1)
        pages.push('...')
        pages.push(totalPages)
      }
    }

    return pages
  }

  return (
    <div className="bg-white rounded-2xl border-2 border-[#57bc45]/30 p-6 shadow-lg">
      <div className="flex items-center justify-between gap-4">
        {/* Left spacer for layout balance */}
        <div className="flex-1"></div>

        {/* Items per page dropdown - centered */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="text-sm text-[#083c09]/70 font-medium">Show:</span>
          <select
            value={itemsPerPage === totalItems ? 'all' : itemsPerPage}
            onChange={(e) => {
              const value = e.target.value === 'all' ? totalItems : Number(e.target.value)
              onItemsPerPageChange(value)
              onPageChange(1) // Reset to first page when changing items per page
            }}
            className="px-4 py-2 text-sm rounded-lg bg-white text-[#083c09] border-2 border-[#57bc45]/40 hover:border-[#57bc45] focus:outline-none focus:border-[#57bc45] transition-all duration-300 cursor-pointer"
          >
            {itemsPerPageOptions.map((option) => (
              <option key={option} value={option} className="bg-white text-[#083c09]">
                {option}
              </option>
            ))}
            <option value="all" className="bg-white text-[#083c09]">
              All
            </option>
          </select>
          
          {/* Page info */}
          <div className="text-sm text-[#083c09]/70">
            Showing <span className="text-[#57bc45] font-semibold">{startItem}</span> to{' '}
            <span className="text-[#57bc45] font-semibold">{endItem}</span> of{' '}
            <span className="text-[#57bc45] font-semibold">{totalItems}</span> items
          </div>
        </div>

        {/* Page navigation - right side */}
        <div className="flex-1 flex items-center justify-end">
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              {/* Previous button */}
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className=" cursor-pointer p-2 rounded-lg bg-white text-[#083c09] hover:bg-[#57bc45]/10 border-2 border-[#57bc45]/40 hover:border-[#57bc45] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                title="Previous page"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {/* Page numbers */}
              <div className="flex items-center gap-1">
                {getPageNumbers().map((page, index) => (
                  <button
                    key={index}
                    onClick={() => typeof page === 'number' && handlePageChange(page)}
                    disabled={page === '...'}
                    className={`min-w-[40px] px-3 py-2 text-sm rounded-lg transition-all duration-300 cursor-pointer ${
                      page === currentPage
                        ? 'bg-gradient-to-r from-[#57bc45] to-[#6fd854] text-white font-semibold shadow-lg shadow-[#57bc45]/30'
                        : page === '...'
                        ? 'text-[#083c09]/50 cursor-default'
                        : 'bg-white text-[#083c09] hover:bg-[#57bc45]/10 border-2 border-[#57bc45]/40 hover:border-[#57bc45]'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              {/* Next button */}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg bg-white text-[#083c09] hover:bg-[#57bc45]/10 border-2 border-[#57bc45]/40 hover:border-[#57bc45] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 cursor-pointer"
                title="Next page"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

