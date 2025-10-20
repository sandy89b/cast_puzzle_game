import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/utils/admin'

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

    // Use service role client to bypass RLS policies for admin operations
    const supabase = createServiceRoleClient()
    const { id } = await params
    const puzzleId = parseInt(id)

    // Delete hints first (foreign key constraint)
    await supabase
      .from('puzzle_hints')
      .delete()
      .eq('puzzle_id', puzzleId)

    // Delete the puzzle
    const { error } = await supabase
      .from('puzzles')
      .delete()
      .eq('id', puzzleId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting puzzle:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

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

    // Use service role client to bypass RLS policies for admin operations
    const supabase = createServiceRoleClient()
    const { id } = await params
    const puzzleId = parseInt(id)
    const body = await request.json()

    const { error } = await (supabase as any)
      .from('puzzles')
      .update(body)
      .eq('id', puzzleId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating puzzle:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

