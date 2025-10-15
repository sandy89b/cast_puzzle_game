import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe/config'
import { createServiceRoleClient } from '@/lib/supabase/server'
import Stripe from 'stripe'

const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || ''

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('stripe-signature')

    if (!signature) {
      return NextResponse.json(
        { error: 'Missing stripe-signature header' },
        { status: 400 }
      )
    }

    let event: Stripe.Event

    try {
      event = stripe.webhooks.constructEvent(body, signature, WEBHOOK_SECRET)
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message)
      return NextResponse.json(
        { error: `Webhook Error: ${err.message}` },
        { status: 400 }
      )
    }

    // Use service role client to bypass RLS policies
    const supabase = createServiceRoleClient()

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.supabase_user_id

        if (!userId) {
          console.error('No user ID in session metadata')
          break
        }

        console.log('Processing checkout.session.completed for user:', userId)
        console.log('Session data:', {
          customer: session.customer,
          subscription: session.subscription,
          payment_status: session.payment_status
        })

        // Only process if payment is successful
        if (session.payment_status !== 'paid') {
          console.log('Payment not completed yet, skipping update')
          break
        }

        // Update user profile with subscription info
        const { data, error } = await (supabase.from('player_profiles') as any)
          .update({
            subscription_tier: 'plus',
            subscription_status: 'active',
            stripe_customer_id: session.customer as string,
            stripe_subscription_id: session.subscription as string,
          })
          .eq('user_id', userId)
          .select()

        if (error) {
          console.error('Error updating player profile:', error)
        } else {
          console.log('Successfully updated player profile:', data)
        }

        console.log('Subscription activated for user:', userId)
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        // Get user by customer ID
        const { data: profile } = await supabase
          .from('player_profiles')
          .select('user_id')
          .eq('stripe_customer_id', customerId)
          .single() as { data: { user_id: string } | null }

        if (!profile) {
          console.error('No profile found for customer:', customerId)
          break
        }

        // Update subscription status
        const status = subscription.status === 'active' || subscription.status === 'trialing' 
          ? 'active' 
          : subscription.status === 'past_due' 
          ? 'past_due' 
          : 'canceled'

        const { error: updateError } = await (supabase.from('player_profiles') as any)
          .update({
            subscription_status: status,
            subscription_tier: status === 'active' ? 'plus' : 'free',
          })
          .eq('user_id', profile.user_id)

        if (updateError) {
          console.error('Error updating subscription status:', updateError)
        }

        console.log('Subscription updated for user:', profile.user_id, 'Status:', status)
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        // Get user by customer ID
        const { data: profile } = await supabase
          .from('player_profiles')
          .select('user_id')
          .eq('stripe_customer_id', customerId)
          .single() as { data: { user_id: string } | null }

        if (!profile) {
          console.error('No profile found for customer:', customerId)
          break
        }

        // Downgrade to free tier
        await (supabase.from('player_profiles') as any)
          .update({
            subscription_tier: 'free',
            subscription_status: 'canceled',
            stripe_subscription_id: null,
          })
          .eq('user_id', profile.user_id)

        console.log('Subscription canceled for user:', profile.user_id)
        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        const customerId = invoice.customer as string

        // Get user by customer ID
        const { data: profile } = await supabase
          .from('player_profiles')
          .select('user_id')
          .eq('stripe_customer_id', customerId)
          .single() as { data: { user_id: string } | null }

        if (!profile) {
          console.error('No profile found for customer:', customerId)
          break
        }

        // Mark subscription as past due
        await (supabase.from('player_profiles') as any)
          .update({
            subscription_status: 'past_due',
          })
          .eq('user_id', profile.user_id)

        console.log('Payment failed for user:', profile.user_id)
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    )
  }
}

