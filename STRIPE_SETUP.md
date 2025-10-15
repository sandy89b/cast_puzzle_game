# Stripe Integration Setup Guide

This guide will help you set up Stripe payments for Cast Party subscriptions.

## Prerequisites

- A Stripe account (sign up at https://stripe.com)
- Access to your Stripe Dashboard
- Supabase project with the latest migrations applied

## Step 1: Get Stripe API Keys

1. Log in to your [Stripe Dashboard](https://dashboard.stripe.com)
2. Navigate to **Developers > API keys**
3. Copy your **Publishable key** and **Secret key**
   - For development: use test keys (starting with `pk_test_` and `sk_test_`)
   - For production: use live keys (starting with `pk_live_` and `sk_live_`)

## Step 2: Create Subscription Products

### Create Monthly Subscription
1. Go to **Products** in Stripe Dashboard
2. Click **Add Product**
3. Set up:
   - **Name**: Cast Party Plus - Monthly
   - **Description**: Monthly subscription to Cast Party Plus
   - **Pricing**: $1.99 USD / month
   - **Billing period**: Monthly
   - **Payment type**: Recurring
4. Click **Save product**
5. Copy the **Price ID** (starts with `price_`)

### Create Yearly Subscription
1. Click **Add Product** again
2. Set up:
   - **Name**: Cast Party Plus - Yearly
   - **Description**: Yearly subscription to Cast Party Plus
   - **Pricing**: $20.00 USD / year
   - **Billing period**: Yearly
   - **Payment type**: Recurring
4. Click **Save product**
5. Copy the **Price ID** (starts with `price_`)

## Step 3: Set Up Webhook

1. Go to **Developers > Webhooks** in Stripe Dashboard
2. Click **Add endpoint**
3. Set **Endpoint URL** to: `https://your-domain.com/api/stripe/webhook`
   - For local development: Use [Stripe CLI](https://stripe.com/docs/stripe-cli) to forward webhooks
4. Select events to listen to:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
5. Click **Add endpoint**
6. Copy the **Signing secret** (starts with `whsec_`)

## Step 4: Configure Environment Variables

Create a `.env.local` file in your project root and add:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Stripe Price IDs
NEXT_PUBLIC_STRIPE_MONTHLY_PRICE_ID=price_your_monthly_price_id
NEXT_PUBLIC_STRIPE_YEARLY_PRICE_ID=price_your_yearly_price_id

# App Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

**Important:** The `SUPABASE_SERVICE_ROLE_KEY` is required for webhooks to bypass RLS policies and update user profiles. You can find this in your Supabase project settings under API.

Replace the placeholder values with your actual keys from steps 1-3.

## Step 5: Run Database Migration

Apply the Stripe-related database migration:

```bash
# Using Supabase CLI
supabase db push

# Or manually execute the migration
# supabase/migrations/20250102000001_add_stripe_fields.sql
```

This adds the following fields to `player_profiles`:
- `stripe_customer_id` - Stripe customer ID
- `stripe_subscription_id` - Active subscription ID
- `subscription_status` - Subscription status (active, past_due, canceled, inactive)

## Step 6: Test Local Webhooks (Development Only)

For local testing, use the Stripe CLI to forward webhooks:

1. Install [Stripe CLI](https://stripe.com/docs/stripe-cli)
2. Login to Stripe CLI:
   ```bash
   stripe login
   ```
3. Forward webhooks to your local server:
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```
4. Copy the webhook signing secret from the CLI output and update your `.env.local`

## Step 7: Enable Stripe Customer Portal

1. Go to **Settings > Billing > Customer portal** in Stripe Dashboard
2. Click **Activate** to enable the customer portal
3. Configure settings:
   - **Allow customers to**: Update payment methods, Cancel subscriptions
   - **Business information**: Add your company name and support email
4. Click **Save**

## API Endpoints

The integration includes three API endpoints:

### 1. Create Checkout Session
- **Endpoint**: `/api/stripe/checkout`
- **Method**: POST
- **Body**: 
  ```json
  {
    "priceId": "price_xxx",
    "billingPeriod": "monthly" | "yearly"
  }
  ```
- **Response**: Stripe checkout session URL

### 2. Customer Portal
- **Endpoint**: `/api/stripe/portal`
- **Method**: POST
- **Response**: Stripe customer portal URL

### 3. Webhook Handler
- **Endpoint**: `/api/stripe/webhook`
- **Method**: POST
- **Handles**: Subscription lifecycle events

## Subscription Flow

### New Subscription
1. User clicks "Subscribe" button
2. Frontend calls `/api/stripe/checkout`
3. User redirected to Stripe Checkout
4. After payment, Stripe sends `checkout.session.completed` webhook
5. Webhook handler updates `player_profiles` with:
   - `subscription_tier = 'plus'`
   - `subscription_status = 'active'`
   - `stripe_subscription_id`

### Manage Subscription
1. User clicks "Manage Subscription"
2. Frontend calls `/api/stripe/portal`
3. User redirected to Stripe Customer Portal
4. User can update payment method or cancel
5. Stripe sends appropriate webhook events
6. Webhook handler updates database

### Subscription Updates
- **Active**: Full Plus features enabled
- **Past Due**: Payment failed, notify user
- **Canceled**: Downgrade to free tier

## Testing

### Test Cards
Use these test card numbers in Stripe Checkout:

- **Successful payment**: `4242 4242 4242 4242`
- **Payment declined**: `4000 0000 0000 0002`
- **Requires authentication**: `4000 0025 0000 3155`

Use any future expiry date, any 3-digit CVC, and any ZIP code.

### Test Webhook Events
Trigger test webhook events using Stripe CLI:

```bash
# Test successful subscription
stripe trigger checkout.session.completed

# Test subscription update
stripe trigger customer.subscription.updated

# Test subscription cancellation
stripe trigger customer.subscription.deleted

# Test failed payment
stripe trigger invoice.payment_failed
```

## Security Considerations

1. **Never expose secret keys**: Keep `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` server-side only
2. **Verify webhooks**: Always verify webhook signatures using `stripe.webhooks.constructEvent()`
3. **Use HTTPS in production**: Required for Stripe webhooks
4. **Validate user sessions**: Check authentication before creating checkout sessions

## Going Live

Before launching to production:

1. ✅ Switch from test keys to live keys
2. ✅ Update webhook endpoint URL to production domain
3. ✅ Test subscription flow end-to-end
4. ✅ Configure customer portal settings
5. ✅ Set up email notifications in Stripe Dashboard
6. ✅ Enable tax collection if required
7. ✅ Review refund policy settings

## Troubleshooting

### Webhook Not Working
- Check that webhook URL is publicly accessible
- Verify webhook signing secret is correct
- Check webhook event logs in Stripe Dashboard
- Use Stripe CLI for local testing

### Subscription Not Updating
- Verify database migration was applied
- Check webhook handler logs for errors
- Ensure `supabase_user_id` is in webhook metadata

### Checkout Session Fails
- Verify price IDs are correct
- Check that Stripe customer creation succeeded
- Review checkout session logs in Stripe Dashboard

## Support

- Stripe Documentation: https://stripe.com/docs
- Stripe Support: https://support.stripe.com
- Cast Party Issues: [Your GitHub repo]

## Additional Resources

- [Stripe Checkout Documentation](https://stripe.com/docs/payments/checkout)
- [Stripe Customer Portal](https://stripe.com/docs/billing/subscriptions/integrating-customer-portal)
- [Stripe Webhooks](https://stripe.com/docs/webhooks)
- [Stripe Testing](https://stripe.com/docs/testing)

