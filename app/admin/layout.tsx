import { redirect } from 'next/navigation'
import { isAdmin } from '@/lib/utils/admin'
import AdminSidebar from '@/components/admin/AdminSidebar'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const isAdminUser = await isAdmin()

  if (!isAdminUser) {
    redirect('/')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f5f3f0] via-[#fefefe] to-[#f9f7f4]">
      <div className="flex">
        <AdminSidebar />
        <main className="flex-1 p-0 sm:p-2 md:p-4 lg:p-8 min-w-0">
          {children}
        </main>
      </div>
    </div>
  )
}

