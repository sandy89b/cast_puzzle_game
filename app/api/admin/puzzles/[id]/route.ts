import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/utils/admin'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check if user is admin
    const isAdminUser = await isAdmin()
    if (!isAdminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const { status, archive_type } = body

    console.log('PATCH request:', { id, status, archive_type })

    // Use service role client to bypass RLS policies for admin operations
    const supabase = createServiceRoleClient()

    // Build update object with only provided fields
    const updateData: any = {}
    if (status !== undefined) updateData.status = status
    if (archive_type !== undefined) {
      // Handle empty string as null
      updateData.archive_type = archive_type === '' ? null : archive_type
    }

    // If setting to live, also set released_at
    if (status === 'live') {
      updateData.released_at = new Date().toISOString()
    }

    // If setting archive_type, also set is_scored and archive_access_tier
    if (archive_type && archive_type !== '') {
      updateData.is_scored = archive_type === 'daily' // Only daily puzzles are scored
      updateData.archive_access_tier = archive_type === 'daily' ? 'free' : 'plus'
    }

    console.log('Update data:', updateData)

    // First, try to update with all fields
    let { data, error } = await supabase
      .from('puzzles')
      .update(updateData as never)
      .eq('id', id)
      .select()
      .single()

    // If error is about missing columns, try without the problematic fields
    if (error && error.message.includes('archive_access_tier')) {
      console.log('Retrying without archive_access_tier column...')
      const { archive_access_tier, ...updateDataWithoutTier } = updateData
      
      const retryResult = await supabase
        .from('puzzles')
        .update(updateDataWithoutTier as never)
        .eq('id', id)
        .select()
        .single()
      
      data = retryResult.data
      error = retryResult.error
    }

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json({ 
        error: `Database error: ${error.message}`,
        details: error 
      }, { status: 500 })
    }

    console.log('Update successful:', data)
    return NextResponse.json({ data })
  } catch (error: any) {
    console.error('API error:', error)
    return NextResponse.json({ 
      error: error.message || 'Internal server error',
      details: error 
    }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check if user is admin
    const isAdminUser = await isAdmin()
    if (!isAdminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    // Use service role client to bypass RLS policies for admin operations
    const supabase = createServiceRoleClient()

    // Delete puzzle (hints will be deleted via cascade)
    const { error } = await supabase
      .from('puzzles')
      .delete()
      .eq('id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting puzzle:', error)
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}

