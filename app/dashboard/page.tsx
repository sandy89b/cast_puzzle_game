import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default function DashboardPage() {
  // Redirect to home page which serves as the main game interface
  redirect('/')
}

