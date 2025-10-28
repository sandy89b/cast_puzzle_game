import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = createServiceRoleClient()

    const { data, error } = await supabase
      .from('puzzles')
      .select(`
        *,
        puzzle_hints (
          id,
          sequence,
          label,
          body,
          cost
        )
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching puzzle:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Sort hints by sequence
    if (data && (data as any).puzzle_hints && Array.isArray((data as any).puzzle_hints)) {
      (data as any).puzzle_hints.sort((a: any, b: any) => a.sequence - b.sequence)
    }

    return NextResponse.json({ puzzle: data })
  } catch (error) {
    console.error('GET puzzle error:', error)
    return NextResponse.json({ error: 'Failed to fetch puzzle' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = createServiceRoleClient()
    const body = await request.json()

    // Extract hints if provided
    const { hints, ...puzzleData } = body

    const updateData: Record<string, any> = { ...puzzleData }

    // Handle archive_type field (convert to is_scored and archive_access_tier if needed)
    if (body.archive_type) {
      const { archive_type, ...rest } = body
      Object.assign(updateData, rest)
      updateData.is_scored = archive_type === 'daily'
      updateData.archive_access_tier = archive_type === 'daily' ? 'free' : 'plus'
    }

    // Update puzzle
    const { data, error } = await (supabase as any)
      .from('puzzles')
      .update(updateData)
      .eq('id', id)
      .select()

    if (error) {
      console.error('Puzzle update error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Check if puzzle was found and updated
    if (!data || data.length === 0) {
      return NextResponse.json({ error: 'Puzzle not found' }, { status: 404 })
    }

    const puzzle = data[0]

    // Update hints if provided
    if (hints && Array.isArray(hints)) {
      // Delete existing hints
      const { error: deleteError } = await supabase
        .from('puzzle_hints')
        .delete()
        .eq('puzzle_id', id)

      if (deleteError) {
        console.error('Hints delete error:', deleteError)
        return NextResponse.json({ error: 'Failed to delete old hints' }, { status: 500 })
      }

      // Insert new hints if any
      if (hints.length > 0) {
        const hintsToInsert = hints.map((hint: any) => ({
          puzzle_id: parseInt(id),
          sequence: hint.sequence,
          body: hint.body,
          cost: hint.cost,
        }))

        const { error: insertError } = await (supabase as any)
          .from('puzzle_hints')
          .insert(hintsToInsert)

        if (insertError) {
          console.error('Hints insert error:', insertError)
          return NextResponse.json({ error: 'Failed to insert new hints' }, { status: 500 })
        }
      }
    }

    return NextResponse.json({ puzzle, success: true })
  } catch (error: any) {
    console.error('PATCH error:', error)
    return NextResponse.json({ error: error.message || 'Failed to update puzzle' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = createServiceRoleClient()

    const { error } = await supabase
      .from('puzzles')
      .delete()
      .eq('id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete puzzle' }, { status: 500 })
  }
}
