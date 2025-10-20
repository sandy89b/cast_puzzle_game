'use client'

import { useState } from 'react'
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
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(5)

  const filteredUsers = users.filter(user =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.display_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.subscription_tier.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Pagination logic
  const totalItems = filteredUsers.length
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedUsers = itemsPerPage === totalItems ? filteredUsers : filteredUsers.slice(startIndex, endIndex)

  const getTierBadge = (tier: string) => {
    return tier === 'plus'
      ? 'bg-amber-600/20 text-amber-300 border border-amber-500/40'
      : 'bg-gray-600/20 text-gray-300 border border-gray-500/40'
  }

  const handleEdit = (user: User) => {
    setEditingUser(user)
    setShowEditModal(true)
    setOpenMenuId(null)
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
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="bg-gradient-to-br from-amber-950/30 to-amber-950/10 rounded-2xl border-2 border-amber-900/40 p-4">
        <input
          type="text"
          placeholder="Search by name, email, or subscription tier..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 placeholder-amber-500/50 focus:outline-none focus:border-amber-600/50"
        />
      </div>

      {/* User Table */}
      <div className="bg-gradient-to-br from-amber-950/30 to-amber-950/10 rounded-2xl border-2 border-amber-900/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-amber-900/30 border-b border-amber-900/40">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  Display Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  Email Address
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  Subscription
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  Points
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  Streak
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  Monthly Score
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  Lifetime Score
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-900/30">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-amber-300/60">
                    <div className="flex flex-col items-center gap-3">
                      <span className="text-4xl">👥</span>
                      <p>No users found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-amber-900/20 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-200 font-medium">
                      {user.display_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-200">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 text-xs rounded-full ${getTierBadge(user.subscription_tier)}`}>
                        {user.subscription_tier}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-200">
                      {user.points_balance}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-200">
                      <div>
                        <div className="font-medium">{user.current_streak} days</div>
                        <div className="text-xs text-amber-300/60">Best: {user.longest_streak}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-200">
                      {user.monthly_score}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-200">
                      {user.lifetime_score}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-300/60">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm relative">
                      <button
                        onClick={() => setOpenMenuId(openMenuId === user.id ? null : user.id)}
                        className="text-amber-200 hover:text-amber-100 p-2 rounded-lg hover:bg-amber-900/30 transition-colors cursor-pointer"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                        </svg>
                      </button>

                      {/* Dropdown Menu */}
                      {openMenuId === user.id && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setOpenMenuId(null)}
                          />
                          <div className="absolute right-0 mt-2 w-48 bg-gradient-to-br from-amber-950/95 to-amber-900/95 backdrop-blur-sm rounded-xl shadow-lg border-2 border-amber-900/40 z-20">
                            <button
                              onClick={() => handleEdit(user)}
                              className="w-full text-left px-4 py-3 text-sm text-amber-200 hover:bg-amber-900/40 transition-colors flex items-center gap-3 rounded-t-xl cursor-pointer"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                              Edit User
                            </button>
                            <button
                              onClick={() => handleDelete(user.id)}
                              className="w-full text-left px-4 py-3 text-sm text-red-300 hover:bg-red-900/40 transition-colors flex items-center gap-3 rounded-b-xl cursor-pointer"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                              Delete User
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Pagination */}
      {filteredUsers.length > 0 && (
        <Pagination
          totalItems={totalItems}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      )}

      {/* Edit User Modal */}
      {showEditModal && editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
          <div className="bg-gradient-to-br from-amber-950/95 to-amber-900/95 backdrop-blur-sm rounded-2xl border-2 border-amber-900/40 p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-amber-200">Edit User</h2>
              <button
                onClick={() => {
                  setShowEditModal(false)
                  setEditingUser(null)
                }}
                className="text-amber-300 hover:text-amber-100 p-2"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-amber-200 mb-2">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={editingUser.display_name}
                    disabled
                    className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 opacity-50 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-amber-200 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={editingUser.email}
                    disabled
                    className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 opacity-50 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-amber-200 mb-2">
                    Points Balance
                  </label>
                  <input
                    type="number"
                    value={editingUser.points_balance}
                    onChange={(e) => setEditingUser({ ...editingUser, points_balance: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 focus:outline-none focus:border-amber-600/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-amber-200 mb-2">
                    Current Streak
                  </label>
                  <input
                    type="number"
                    value={editingUser.current_streak}
                    onChange={(e) => setEditingUser({ ...editingUser, current_streak: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 focus:outline-none focus:border-amber-600/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-amber-200 mb-2">
                    Monthly Score
                  </label>
                  <input
                    type="number"
                    value={editingUser.monthly_score}
                    onChange={(e) => setEditingUser({ ...editingUser, monthly_score: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 focus:outline-none focus:border-amber-600/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-amber-200 mb-2">
                    Lifetime Score
                  </label>
                  <input
                    type="number"
                    value={editingUser.lifetime_score}
                    onChange={(e) => setEditingUser({ ...editingUser, lifetime_score: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 focus:outline-none focus:border-amber-600/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-amber-200 mb-2">
                  Subscription Tier
                </label>
                <select
                  value={editingUser.subscription_tier}
                  onChange={(e) => setEditingUser({ ...editingUser, subscription_tier: e.target.value })}
                  className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 focus:outline-none focus:border-amber-600/50"
                >
                  <option value="free">Free</option>
                  <option value="plus">Plus</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false)
                    setEditingUser(null)
                  }}
                  className="px-6 py-3 border border-amber-900/40 text-amber-200 rounded-xl hover:bg-amber-900/20 transition-all duration-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-8 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-amber-500/30 cursor-pointer"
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

