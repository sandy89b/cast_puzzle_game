-- Admin Testing Setup Script
-- Run this in your Supabase SQL Editor to set up test data

-- ==============================================
-- STEP 1: Get your user ID first
-- ==============================================
-- In your browser console, run:
-- const { data: { user } } = await window.supabase.auth.getUser()
-- console.log('Your User ID:', user.id)

-- ==============================================
-- STEP 2: Replace YOUR_USER_ID with your actual user ID
-- ==============================================
-- Then run one of these commands:

-- Make yourself an admin (recommended for testing)
-- SELECT create_test_admin('YOUR_USER_ID');

-- Or make yourself a subscriber
-- SELECT promote_to_subscriber('YOUR_USER_ID');

-- Or make yourself a moderator
-- SELECT promote_to_moderator('YOUR_USER_ID');

-- Or reset to free user
-- SELECT reset_user_to_free('YOUR_USER_ID');

-- ==============================================
-- STEP 3: Verify your role
-- ==============================================
-- Check your current role and permissions
-- SELECT * FROM get_user_roles('YOUR_USER_ID');
-- SELECT * FROM get_user_permissions('YOUR_USER_ID');

-- ==============================================
-- STEP 4: View test data
-- ==============================================
-- View all users and their roles
-- SELECT * FROM get_all_users_with_roles();

-- View role statistics
-- SELECT * FROM get_role_statistics();

-- View puzzle statistics
-- SELECT * FROM get_puzzle_statistics();

-- View game session statistics
-- SELECT * FROM get_game_session_statistics();

-- ==============================================
-- STEP 5: Test specific permissions
-- ==============================================
-- Test if you have admin permissions
-- SELECT user_has_permission('YOUR_USER_ID', 'puzzle.create');
-- SELECT user_has_permission('YOUR_USER_ID', 'user.manage_roles');
-- SELECT user_has_permission('YOUR_USER_ID', 'system.settings');

-- Test game permissions
-- SELECT user_has_permission('YOUR_USER_ID', 'game.play');
-- SELECT user_has_permission('YOUR_USER_ID', 'game.view_analytics');

-- ==============================================
-- QUICK TEST COMMANDS
-- ==============================================

-- Quick admin setup (replace YOUR_USER_ID)
-- SELECT create_test_admin('YOUR_USER_ID');

-- Quick permission check
-- SELECT 
--   user_has_permission('YOUR_USER_ID', 'puzzle.create') as can_create_puzzle,
--   user_has_permission('YOUR_USER_ID', 'user.manage_roles') as can_manage_users,
--   user_has_permission('YOUR_USER_ID', 'system.settings') as can_access_system;

-- View your profile
-- SELECT 
--   pp.user_id,
--   pp.is_admin,
--   pp.subscription_tier,
--   ur.name as primary_role,
--   pp.points_balance,
--   pp.current_streak
-- FROM player_profiles pp
-- LEFT JOIN user_roles ur ON pp.primary_role_id = ur.id
-- WHERE pp.user_id = 'YOUR_USER_ID';

-- ==============================================
-- TROUBLESHOOTING
-- ==============================================

-- If you get "User not found" error, make sure you have a player profile first
-- This should happen automatically when you register, but if not:
-- INSERT INTO player_profiles (user_id, subscription_tier) 
-- VALUES ('YOUR_USER_ID', 'free') 
-- ON CONFLICT (user_id) DO NOTHING;

-- Check if you have any role assignments
-- SELECT * FROM user_role_assignments WHERE user_id = 'YOUR_USER_ID';

-- Check all available roles
-- SELECT * FROM user_roles;

-- Check all available permissions
-- SELECT * FROM permissions ORDER BY resource, action;
