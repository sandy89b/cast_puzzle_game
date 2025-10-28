import { NextRequest } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/utils/admin'

export async function POST(request: NextRequest) {
  try {
    // Check if user is admin
    const isAdminUser = await isAdmin()
    if (!isAdminUser) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const { puzzles } = await request.json()

    console.log(`=== SERVER RECEIVED ${puzzles?.length || 0} PUZZLES ===`)
    console.log('Received puzzles:', JSON.stringify(puzzles, null, 2))

    if (!puzzles || !Array.isArray(puzzles) || puzzles.length === 0) {
      return new Response(JSON.stringify({ error: 'No puzzles provided' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // Create a readable stream for server-sent events
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        const supabase = createServiceRoleClient()
        let successCount = 0
        let errorCount = 0
        const errors: string[] = []

        const sendUpdate = (data: any) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
        }

        try {
          for (let i = 0; i < puzzles.length; i++) {
            const puzzle = puzzles[i]

            try {
              // Send progress update
              sendUpdate({
                type: 'progress',
                current: i + 1,
                total: puzzles.length,
                percentage: Math.round(((i + 1) / puzzles.length) * 100),
                status: `Importing puzzle ${i + 1} of ${puzzles.length}: ${puzzle.title}`,
              })

              // Validate required fields
              if (!puzzle.title || !puzzle.solution) {
                console.log(`Skipping puzzle ${i + 1}: Missing title or solution`, puzzle)
                errors.push(`Skipped row ${i + 1}: Missing title or solution`)
                errorCount++
                continue
              }

              const insertData = {
                title: puzzle.title,
                solution: puzzle.solution,
                puzzle_type: puzzle.puzzle_type || 'movie',
                puzzle_year: puzzle.puzzle_year || new Date().getFullYear().toString(),
                difficulty: puzzle.difficulty || 'medium',
                starting_points: puzzle.starting_points || 100,
                hint_allowance: puzzle.hint_allowance || 3,
                status: puzzle.status || 'draft',
              }
              
              console.log(`Inserting puzzle ${i + 1}:`, insertData)

              // Insert puzzle
              const { data: insertedPuzzle, error: puzzleError } = await (supabase as any)
                .from('puzzles')
                .insert(insertData)
                .select()
                .single()

              if (puzzleError) {
                console.error(`Database error for puzzle ${i + 1}:`, puzzleError)
                errors.push(`Error importing "${puzzle.title}" (${puzzle.puzzle_type}): ${puzzleError.message}`)
                errorCount++
                continue
              }
              
              console.log(`Successfully inserted puzzle ${i + 1}:`, insertedPuzzle)

              // Insert hints if they exist
              const hints: any[] = []
              if (puzzle.hint1) {
                hints.push({
                  puzzle_id: insertedPuzzle.id,
                  sequence: 1,
                  label: 'Hint 1',
                  body: puzzle.hint1,
                  cost: puzzle.hint1_cost || 5,
                })
              }
              if (puzzle.hint2) {
                hints.push({
                  puzzle_id: insertedPuzzle.id,
                  sequence: 2,
                  label: 'Hint 2',
                  body: puzzle.hint2,
                  cost: puzzle.hint2_cost || 10,
                })
              }
              if (puzzle.hint3) {
                hints.push({
                  puzzle_id: insertedPuzzle.id,
                  sequence: 3,
                  label: 'Hint 3',
                  body: puzzle.hint3,
                  cost: puzzle.hint3_cost || 15,
                })
              }

              if (hints.length > 0) {
                const { error: hintsError } = await (supabase as any)
                  .from('puzzle_hints')
                  .insert(hints)

                if (hintsError) {
                  errors.push(`Error importing hints for "${puzzle.title}": ${hintsError.message}`)
                }
              }

              successCount++
            } catch (err: any) {
              errors.push(`Error importing puzzle ${i + 1}: ${err.message}`)
              errorCount++
            }
          }

          // Send final result
          sendUpdate({
            type: 'complete',
            success: successCount > 0,
            successCount,
            errorCount,
            errors: errors.slice(0, 10), // Limit to first 10 errors
            message: `Successfully imported ${successCount} puzzle(s)${errorCount > 0 ? ` (${errorCount} failed)` : ''}`,
          })

          controller.close()
        } catch (error: any) {
          sendUpdate({
            type: 'error',
            error: error.message || 'Internal server error',
          })
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error: any) {
    console.error('Error in import stream:', error)
    return new Response(JSON.stringify({ error: error.message || 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}

