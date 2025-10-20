import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/utils/admin'

export async function GET(request: NextRequest) {
  try {
    const isAdminUser = await isAdmin()

    if (!isAdminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const serviceRoleClient = createServiceRoleClient()
    const { data: { users }, error } = await serviceRoleClient.auth.admin.listUsers()

    if (error) {
      console.error('Error fetching auth users:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(users)
  } catch (error) {
    console.error('Error in users API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

