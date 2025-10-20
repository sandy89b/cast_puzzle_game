import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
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

    const supabase = await createServerSupabaseClient()
    const { id } = await params
    const userId = parseInt(id)
    const body = await request.json()

    const { error } = await (supabase as any)
      .from('player_profiles')
      .update({
        points_balance: body.points_balance,
        current_streak: body.current_streak,
        monthly_score: body.monthly_score,
        lifetime_score: body.lifetime_score,
        subscription_tier: body.subscription_tier,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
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

    const supabase = await createServerSupabaseClient()
    const { id } = await params
    const userId = parseInt(id)

    // Get the user_id from player_profiles
    const { data: profile } = await (supabase as any)
      .from('player_profiles')
      .select('user_id')
      .eq('id', userId)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Delete game sessions first (foreign key constraint)
    await (supabase as any)
      .from('game_sessions')
      .delete()
      .eq('user_id', profile.user_id)

    // Delete player profile
    const { error: profileError } = await (supabase as any)
      .from('player_profiles')
      .delete()
      .eq('id', userId)

    if (profileError) {
      return NextResponse.json({ error: profileError.message }, { status: 500 })
    }

    // Note: We're not deleting from auth.users as that requires service role key
    // and should be done carefully. This deletes the game profile only.

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting user:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

