import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/utils/admin'

export async function PUT(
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

    // Delete existing hints
    await supabase
      .from('puzzle_hints')
      .delete()
      .eq('puzzle_id', puzzleId)

    // Insert new hints
    if (body.hints && body.hints.length > 0) {
      const hintsToInsert = body.hints.map((hint: any) => ({
        puzzle_id: puzzleId,
        sequence: hint.sequence,
        body: hint.body,
        cost: hint.cost,
      }))

      const { error } = await supabase
        .from('puzzle_hints')
        .insert(hintsToInsert)

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating hints:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

