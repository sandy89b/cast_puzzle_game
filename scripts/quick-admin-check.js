// Quick Admin Check Script
// Copy and paste this into your browser console on the Cast Party app

(async function() {
  console.log('🔧 Quick Admin Check Starting...');
  
  // Get current user
  const { data: { user } } = await window.supabase.auth.getUser();
  
  if (!user) {
    console.log('❌ No user logged in');
    return;
  }
  
  console.log('👤 User ID:', user.id);
  console.log('📧 Email:', user.email);
  
  // Check profile
  const { data: profile, error } = await window.supabase
    .from('player_profiles')
    .select('is_admin, subscription_tier, primary_role_id')
    .eq('user_id', user.id)
    .single();
  
  if (error) {
    console.log('❌ Error getting profile:', error);
    return;
  }
  
  console.log('📊 Profile Data:', profile);
  console.log('🔑 Is Admin:', profile?.is_admin ? '✅ YES' : '❌ NO');
  console.log('💳 Subscription:', profile?.subscription_tier);
  console.log('🎭 Role ID:', profile?.primary_role_id);
  
  if (!profile?.is_admin) {
    console.log('\n🚀 To make yourself admin, run this SQL in Supabase:');
    console.log(`SELECT create_test_admin('${user.id}');`);
    console.log('\n📋 Steps:');
    console.log('1. Go to your Supabase Dashboard');
    console.log('2. Navigate to SQL Editor');
    console.log('3. Run the SQL command above');
    console.log('4. Refresh this page');
  } else {
    console.log('\n✅ You are an admin! If you don\'t see the admin tab:');
    console.log('1. Try refreshing the page');
    console.log('2. Clear browser cache');
    console.log('3. Check browser console for errors');
  }
  
  // Check if admin tab should be visible
  const adminTab = document.querySelector('a[href="/admin"]');
  if (adminTab) {
    console.log('✅ Admin tab found in navigation');
  } else {
    console.log('❌ Admin tab not found in navigation');
  }
})();
