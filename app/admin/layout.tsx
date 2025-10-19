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
    <div className="min-h-screen bg-gradient-to-br from-black via-amber-950/20 to-black">
      <div className="flex">
        <AdminSidebar />
        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  )
}

