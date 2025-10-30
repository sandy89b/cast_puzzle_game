import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceRoleClient()
    const body = await request.json()

    // Extract hints if provided
    const { hints, ...puzzleData } = body

    // Create the puzzle
    const { data, error: puzzleError } = await (supabase as any)
      .from('puzzles')
      .insert({
        title: puzzleData.title,
        solution: puzzleData.solution,
        puzzle_type: puzzleData.puzzle_type,
        puzzle_year: puzzleData.puzzle_year,
        difficulty: puzzleData.difficulty || 'Standard',
        starting_points: puzzleData.starting_points || 100,
        hint_allowance: puzzleData.hint_allowance || 3,
        status: puzzleData.status || 'draft',
        publish_at: puzzleData.publish_at || null,
      })
      .select()

    if (puzzleError) {
      console.error('Puzzle creation error:', puzzleError)
      return NextResponse.json({ error: puzzleError.message }, { status: 500 })
    }

    // Check if puzzle was created
    if (!data || data.length === 0) {
      return NextResponse.json({ error: 'Failed to create puzzle' }, { status: 500 })
    }

    const puzzle = data[0]

    // Create hints if provided
    if (hints && Array.isArray(hints) && hints.length > 0) {
      const hintsToInsert = hints.map((hint: any) => ({
        puzzle_id: puzzle.id,
        sequence: hint.sequence,
        body: hint.body,
        cost: hint.cost,
      }))

      const { error: hintsError } = await (supabase as any)
        .from('puzzle_hints')
        .insert(hintsToInsert)

      if (hintsError) {
        console.error('Hints creation error:', hintsError)
        // Don't fail the whole request if hints fail, but log it
        return NextResponse.json({ 
          puzzle, 
          success: true,
          warning: 'Puzzle created but hints failed to save'
        })
      }
    }

    return NextResponse.json({ puzzle, success: true }, { status: 201 })
  } catch (error: any) {
    console.error('POST error:', error)
    return NextResponse.json({ error: error.message || 'Failed to create puzzle' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceRoleClient()

    const { data, error } = await supabase
      .from('puzzles')
      .select('*, puzzle_hints(*)')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Puzzles fetch error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ puzzles: data })
  } catch (error: any) {
    console.error('GET error:', error)
    return NextResponse.json({ error: error.message || 'Failed to fetch puzzles' }, { status: 500 })
  }
}

