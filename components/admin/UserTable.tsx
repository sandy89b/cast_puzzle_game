'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Pagination from './Pagination'

interface User {
  id: number
  user_id: string
  email: string
  display_name: string
  points_balance: number
  current_streak: number
  longest_streak: number
  monthly_score: number
  lifetime_score: number
  subscription_tier: string
  subscription_status: string | null
  created_at: string
}

export default function UserTable({ users }: { users: User[] }) {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  const [openMenuId, setOpenMenuId] = useState<number | null>(null)
  const [menuPosition, setMenuPosition] = useState<{ top: number; right: number } | null>(null)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(5)
  const buttonRefs = useRef<{ [key: number]: HTMLButtonElement | null }>({})

  const filteredUsers = users.filter(user => {
    const search = searchTerm.toLowerCase()
    return (
      user.email.toLowerCase().includes(search) ||
      user.display_name.toLowerCase().includes(search) ||
      user.subscription_tier.toLowerCase().includes(search) ||
      user.points_balance.toString().includes(search) ||
      user.current_streak.toString().includes(search) ||
      user.longest_streak.toString().includes(search) ||
      user.monthly_score.toString().includes(search) ||
      user.lifetime_score.toString().includes(search) ||
      new Date(user.created_at).toLocaleDateString().includes(search)
    )
  })

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm])

  // Pagination logic
  const totalItems = filteredUsers.length
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedUsers = itemsPerPage === totalItems ? filteredUsers : filteredUsers.slice(startIndex, endIndex)

  const getTierBadge = (tier: string) => {
    return tier === 'plus'
      ? 'bg-gradient-to-r from-yellow-200 to-yellow-300 text-yellow-900 border border-yellow-400 font-medium px-3 py-1 rounded-full'
      : 'bg-gradient-to-r from-gray-200 to-gray-300 text-gray-800 border border-gray-400 font-medium px-3 py-1 rounded-full'
  }

  const handleMenuToggle = (userId: number, event: React.MouseEvent<HTMLButtonElement>) => {
    if (openMenuId === userId) {
      setOpenMenuId(null)
      setMenuPosition(null)
    } else {
      const button = event.currentTarget
      const rect = button.getBoundingClientRect()
      setMenuPosition({
        top: rect.bottom + window.scrollY + 8,
        right: window.innerWidth - rect.right
      })
      setOpenMenuId(userId)
    }
  }

  const handleEdit = (user: User) => {
    setEditingUser(user)
    setShowEditModal(true)
    setOpenMenuId(null)
    setMenuPosition(null)
  }

  const handleDelete = async (userId: number) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return
    }

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        router.refresh()
      } else {
        alert('Failed to delete user')
      }
    } catch (error) {
      console.error('Error deleting user:', error)
      alert('Error deleting user')
    }
    setOpenMenuId(null)
    setMenuPosition(null)
  }

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return

    try {
      const response = await fetch(`/api/admin/users/${editingUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          points_balance: editingUser.points_balance,
          current_streak: editingUser.current_streak,
          monthly_score: editingUser.monthly_score,
          lifetime_score: editingUser.lifetime_score,
          subscription_tier: editingUser.subscription_tier,
        }),
      })

      if (response.ok) {
        setShowEditModal(false)
        setEditingUser(null)
        router.refresh()
      } else {
        alert('Failed to update user')
      }
    } catch (error) {
      console.error('Error updating user:', error)
      alert('Error updating user')
    }
  }

  return (
    <div className="space-y-3 sm:space-y-4 w-full max-w-full overflow-x-hidden">
      {/* Search Bar */}
      <div className="w-full rounded-2xl sm:rounded-3xl p-3 sm:p-4">
        <div className="relative w-full">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 sm:pl-10 pr-4 py-3 sm:py-4 bg-gray-50 border border-green-700 rounded-xl sm:rounded-2xl text-sm sm:text-base text-gray-800 placeholder-gray-500 focus:outline-none focus:border-green-800 focus:bg-white focus:shadow-lg focus:shadow-green-800/20 transition-all duration-200"
          />
        </div>
      </div>

      {/* Mobile Card View - shown on small screens */}
      <div className="block md:hidden w-full bg-white rounded-2xl border border-green-700 overflow-hidden shadow-lg shadow-green-800/10">
        <div className="p-3 sm:p-4 w-full">
          {filteredUsers.length === 0 ? (
            <div className="text-center py-12 text-gray-500 w-full">
              <div className="flex flex-col items-center gap-3">
                <span className="text-3xl">👥</span>
                <p className="text-sm">No users found</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3 w-full">
              {paginatedUsers.map((user) => (
                <div
                  key={user.id}
                  className="bg-gradient-to-r from-green-50 to-white hover:from-green-100 hover:to-green-50 rounded-xl p-3 sm:p-4 transition-all duration-200 border border-green-200 w-full"
                >
                  <div className="flex items-start justify-between mb-3 gap-2">
                    <div className="flex-1 min-w-0 overflow-hidden">
                      <h3 className="font-bold text-gray-800 text-sm truncate">{user.display_name}</h3>
                      <p className="text-xs text-gray-600 break-all line-clamp-1">{user.email}</p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span className={`text-xs px-2 py-1 whitespace-nowrap ${getTierBadge(user.subscription_tier)}`}>
                        {user.subscription_tier}
                      </span>
                      <button
                        onClick={(e) => handleMenuToggle(user.id, e)}
                        className="text-gray-600 hover:text-green-800 p-1.5 rounded-lg hover:bg-green-200 transition-all duration-200 cursor-pointer flex-shrink-0"
                      >
                        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs w-full">
                    <div className="truncate">
                      <span className="text-gray-500">Points:</span>
                      <span className="ml-1 font-medium text-gray-800">{user.points_balance}</span>
                    </div>
                    <div className="truncate">
                      <span className="text-gray-500">Streak:</span>
                      <span className="ml-1 font-medium text-gray-800">{user.current_streak} days</span>
                    </div>
                    <div className="truncate">
                      <span className="text-gray-500">Monthly:</span>
                      <span className="ml-1 font-medium text-gray-800">{user.monthly_score}</span>
                    </div>
                    <div className="truncate">
                      <span className="text-gray-500">Lifetime:</span>
                      <span className="ml-1 font-medium text-gray-800">{user.lifetime_score}</span>
                    </div>
                    <div className="col-span-2 truncate">
                      <span className="text-gray-500">Joined:</span>
                      <span className="ml-1 text-gray-700">{new Date(user.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Desktop Table View - shown on medium screens and up */}
      <div className="hidden md:block w-full bg-white rounded-3xl border border-green-700 overflow-hidden shadow-lg shadow-green-800/10">
        <div className="overflow-x-auto w-full">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-green-100 to-green-200 border-b border-green-700">
              <tr>
                <th className="px-6 lg:px-8 py-4 lg:py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Display Name
                </th>
                <th className="px-6 lg:px-8 py-4 lg:py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Email Address
                </th>
                <th className="px-6 lg:px-8 py-4 lg:py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Subscription
                </th>
                <th className="px-6 lg:px-8 py-4 lg:py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Points
                </th>
                <th className="px-6 lg:px-8 py-4 lg:py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Streak
                </th>
                <th className="px-6 lg:px-8 py-4 lg:py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Monthly Score
                </th>
                <th className="px-6 lg:px-8 py-4 lg:py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Lifetime Score
                </th>
                <th className="px-6 lg:px-8 py-4 lg:py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-6 lg:px-8 py-4 lg:py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-green-100 bg-white">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-8 py-16 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-3">
                      <span className="text-4xl">👥</span>
                      <p>No users found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gradient-to-r hover:from-green-50 hover:to-white transition-all duration-200 group">
                    <td className="px-6 lg:px-8 py-4 lg:py-5 whitespace-nowrap text-sm text-gray-800 font-medium group-hover:text-green-800 transition-colors">
                      {user.display_name}
                    </td>
                    <td className="px-6 lg:px-8 py-4 lg:py-5 whitespace-nowrap text-sm text-gray-700 group-hover:text-gray-800 transition-colors">
                      {user.email}
                    </td>
                    <td className="px-6 lg:px-8 py-4 lg:py-5 whitespace-nowrap">
                      <span className={`text-xs ${getTierBadge(user.subscription_tier)}`}>
                        {user.subscription_tier}
                      </span>
                    </td>
                    <td className="px-6 lg:px-8 py-4 lg:py-5 whitespace-nowrap text-sm text-gray-700 group-hover:text-gray-800 transition-colors">
                      {user.points_balance}
                    </td>
                    <td className="px-6 lg:px-8 py-4 lg:py-5 whitespace-nowrap text-sm text-gray-700 group-hover:text-gray-800 transition-colors">
                      <div>
                        <div className="font-medium">{user.current_streak} days</div>
                        <div className="text-xs text-gray-500 group-hover:text-gray-600 transition-colors">Best: {user.longest_streak}</div>
                      </div>
                    </td>
                    <td className="px-6 lg:px-8 py-4 lg:py-5 whitespace-nowrap text-sm text-gray-700 group-hover:text-gray-800 transition-colors">
                      {user.monthly_score}
                    </td>
                    <td className="px-6 lg:px-8 py-4 lg:py-5 whitespace-nowrap text-sm text-gray-700 group-hover:text-gray-800 transition-colors">
                      {user.lifetime_score}
                    </td>
                    <td className="px-6 lg:px-8 py-4 lg:py-5 whitespace-nowrap text-sm text-gray-500 group-hover:text-gray-600 transition-colors">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 lg:px-8 py-4 lg:py-5 whitespace-nowrap text-sm">
                      <button
                        onClick={(e) => handleMenuToggle(user.id, e)}
                        className="text-gray-600 hover:text-green-800 p-2 rounded-xl hover:bg-green-200 transition-all duration-200 cursor-pointer group-hover:text-green-700"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination - works for both mobile and desktop views */}
      {filteredUsers.length > 0 && (
        <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-green-700 overflow-hidden shadow-lg shadow-green-800/10">
          <Pagination
            totalItems={totalItems}
            currentPage={currentPage}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
          />
        </div>
      )}

      {/* Dropdown Menu - Rendered outside table with fixed positioning */}
      {openMenuId !== null && menuPosition && (() => {
        const selectedUser = users.find(u => u.id === openMenuId)
        if (!selectedUser) return null
        return (
          <>
            <div
              className="fixed inset-0 z-30"
              onClick={() => {
                setOpenMenuId(null)
                setMenuPosition(null)
              }}
            />
            <div 
              className="fixed w-48 bg-white backdrop-blur-sm rounded-2xl shadow-lg border border-green-700 z-40"
              style={{ 
                top: `${menuPosition.top}px`, 
                right: `${menuPosition.right}px`
              }}
            >
              <button
                onClick={() => handleEdit(selectedUser)}
                className="w-full text-left px-5 py-4 text-sm text-gray-700 hover:bg-green-100 hover:text-green-800 transition-all duration-200 flex items-center gap-3 rounded-t-2xl cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit User
              </button>
              <button
                onClick={() => handleDelete(selectedUser.id)}
                className="w-full text-left px-5 py-4 text-sm text-red-600 hover:bg-red-50 hover:text-red-700 transition-all duration-200 flex items-center gap-3 rounded-b-2xl cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete User
              </button>
            </div>
          </>
        )
      })()}

      {/* Edit User Modal */}
      {showEditModal && editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-white backdrop-blur-sm rounded-2xl sm:rounded-3xl border border-green-700 p-4 sm:p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl shadow-green-800/20">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Edit User</h2>
              <button
                onClick={() => {
                  setShowEditModal(false)
                  setEditingUser(null)
                }}
                className="text-gray-400 hover:text-gray-600 p-2 rounded-xl hover:bg-gray-100 transition-all duration-200"
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-800 mb-2">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={editingUser.display_name}
                    disabled
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-100 border-2 border-gray-300 rounded-xl text-sm sm:text-base text-gray-500 opacity-50 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-800 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={editingUser.email}
                    disabled
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-100 border-2 border-gray-300 rounded-xl text-sm sm:text-base text-gray-500 opacity-50 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-800 mb-2">
                    Points Balance
                  </label>
                  <input
                    type="number"
                    value={editingUser.points_balance}
                    onChange={(e) => setEditingUser({ ...editingUser, points_balance: parseInt(e.target.value) })}
                    className="w-full px-3 sm:px-5 py-3 sm:py-4 bg-gray-50 border border-green-700 rounded-xl sm:rounded-2xl text-sm sm:text-base text-gray-800 focus:outline-none focus:border-green-800 focus:bg-white focus:shadow-lg focus:shadow-green-800/20 transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-800 mb-2">
                    Current Streak
                  </label>
                  <input
                    type="number"
                    value={editingUser.current_streak}
                    onChange={(e) => setEditingUser({ ...editingUser, current_streak: parseInt(e.target.value) })}
                    className="w-full px-3 sm:px-5 py-3 sm:py-4 bg-gray-50 border border-green-700 rounded-xl sm:rounded-2xl text-sm sm:text-base text-gray-800 focus:outline-none focus:border-green-800 focus:bg-white focus:shadow-lg focus:shadow-green-800/20 transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-800 mb-2">
                    Monthly Score
                  </label>
                  <input
                    type="number"
                    value={editingUser.monthly_score}
                    onChange={(e) => setEditingUser({ ...editingUser, monthly_score: parseInt(e.target.value) })}
                    className="w-full px-3 sm:px-5 py-3 sm:py-4 bg-gray-50 border border-green-700 rounded-xl sm:rounded-2xl text-sm sm:text-base text-gray-800 focus:outline-none focus:border-green-800 focus:bg-white focus:shadow-lg focus:shadow-green-800/20 transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-800 mb-2">
                    Lifetime Score
                  </label>
                  <input
                    type="number"
                    value={editingUser.lifetime_score}
                    onChange={(e) => setEditingUser({ ...editingUser, lifetime_score: parseInt(e.target.value) })}
                    className="w-full px-3 sm:px-5 py-3 sm:py-4 bg-gray-50 border border-green-700 rounded-xl sm:rounded-2xl text-sm sm:text-base text-gray-800 focus:outline-none focus:border-green-800 focus:bg-white focus:shadow-lg focus:shadow-green-800/20 transition-all duration-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-[#083c09] mb-2">
                  Subscription Tier
                </label>
                <select
                  value={editingUser.subscription_tier}
                  onChange={(e) => setEditingUser({ ...editingUser, subscription_tier: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-white border-2 border-[#57bc45]/40 rounded-xl text-sm sm:text-base text-[#083c09] focus:outline-none focus:border-[#57bc45]"
                >
                  <option value="free">Free</option>
                  <option value="plus">Plus</option>
                </select>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 sm:gap-4 pt-3 sm:pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false)
                    setEditingUser(null)
                  }}
                  className="w-full sm:w-auto px-4 sm:px-6 py-3 sm:py-4 border border-green-400 text-gray-700 rounded-xl sm:rounded-2xl hover:bg-green-100 hover:border-green-500 hover:text-green-800 transition-all duration-200 cursor-pointer font-medium text-sm sm:text-base"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-green-700 via-green-800 to-green-700 hover:from-green-600 hover:via-green-700 hover:to-green-600 text-white font-semibold rounded-xl sm:rounded-2xl transition-all duration-200 shadow-lg shadow-green-800/30 hover:shadow-green-700/40 cursor-pointer text-sm sm:text-base"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

