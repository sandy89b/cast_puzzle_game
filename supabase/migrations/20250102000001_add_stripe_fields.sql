-- Add Stripe-related fields to player_profiles table
ALTER TABLE player_profiles
ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS stripe_subscription_id TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'inactive' CHECK (subscription_status IN ('active', 'past_due', 'canceled', 'inactive'));

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_player_profiles_stripe_customer ON player_profiles(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_player_profiles_stripe_subscription ON player_profiles(stripe_subscription_id);

-- Add comment
COMMENT ON COLUMN player_profiles.stripe_customer_id IS 'Stripe customer ID for billing';
COMMENT ON COLUMN player_profiles.stripe_subscription_id IS 'Active Stripe subscription ID';
COMMENT ON COLUMN player_profiles.subscription_status IS 'Current subscription status: active, past_due, canceled, inactive';

