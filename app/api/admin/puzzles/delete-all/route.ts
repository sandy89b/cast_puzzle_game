import { NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/server'

async function isAdmin() {
  const supabase = await createServiceRoleClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return false
  
  const { data: profile } = await supabase
    .from('player_profiles')
    .select('metadata')
    .eq('user_id', user.id)
    .single()
  
  return (profile as any)?.metadata?.role === 'admin'
}

export async function DELETE() {
  try {
    // Check if user is admin
    const isAdminUser = await isAdmin()
    if (!isAdminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createServiceRoleClient()

    // Delete all puzzle hints first (due to foreign key constraint)
    const { error: hintsError } = await (supabase as any)
      .from('puzzle_hints')
      .delete()
      .neq('id', 0) // This will match all rows

    if (hintsError) {
      console.error('Error deleting hints:', hintsError)
      return NextResponse.json({ error: 'Failed to delete hints' }, { status: 500 })
    }

    // Delete all puzzles
    const { error: puzzlesError } = await (supabase as any)
      .from('puzzles')
      .delete()
      .neq('id', 0) // This will match all rows

    if (puzzlesError) {
      console.error('Error deleting puzzles:', puzzlesError)
      return NextResponse.json({ error: 'Failed to delete puzzles' }, { status: 500 })
    }

    return NextResponse.json({ 
      success: true, 
      message: 'All puzzles deleted successfully' 
    })
  } catch (error) {
    console.error('Error deleting all puzzles:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

