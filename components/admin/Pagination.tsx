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
    <div className="border-t border-green-300 bg-gradient-to-r from-green-50 to-white px-3 sm:px-6 py-3 sm:py-4">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
        {/* Items per page dropdown and info */}
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm text-gray-600 font-medium">Show:</span>
            <select
              value={itemsPerPage === totalItems ? 'all' : itemsPerPage}
              onChange={(e) => {
                const value = e.target.value === 'all' ? totalItems : Number(e.target.value)
                onItemsPerPageChange(value)
                onPageChange(1) // Reset to first page when changing items per page
              }}
              className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm rounded-lg bg-white text-gray-800 border border-green-300 hover:border-green-500 focus:outline-none focus:border-green-700 transition-all duration-200 cursor-pointer"
            >
              {itemsPerPageOptions.map((option) => (
                <option key={option} value={option} className="bg-white text-gray-800">
                  {option}
                </option>
              ))}
            </select>
          </div>
          
          {/* Page info */}
          <div className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
            Showing <span className="text-green-800 font-semibold">{startItem}</span> to{' '}
            <span className="text-green-800 font-semibold">{endItem}</span> of{' '}
            <span className="text-green-800 font-semibold">{totalItems}</span>
          </div>
        </div>

        {/* Page navigation */}
        {totalPages > 1 && (
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Previous button */}
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-700 hover:text-green-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer font-medium"
              title="Previous page"
            >
              <span className="hidden sm:inline">← Previous</span>
              <span className="sm:hidden">←</span>
            </button>

            {/* Page numbers */}
            <div className="flex items-center gap-1">
              {getPageNumbers().map((page, index) => (
                <button
                  key={index}
                  onClick={() => typeof page === 'number' && handlePageChange(page)}
                  disabled={page === '...'}
                  className={`min-w-[32px] sm:min-w-[40px] h-8 sm:h-10 px-2 sm:px-3 text-xs sm:text-sm rounded-full transition-all duration-200 font-medium ${
                    page === currentPage
                      ? 'bg-green-700 text-white cursor-pointer'
                      : page === '...'
                      ? 'text-gray-500 cursor-default'
                      : 'text-gray-700 hover:bg-green-100 cursor-pointer'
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
              className="px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-700 hover:text-green-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer font-medium"
              title="Next page"
            >
              <span className="hidden sm:inline">Next →</span>
              <span className="sm:hidden">→</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

