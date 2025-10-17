#!/bin/bash

# Cast Party Game - AdSense Setup Script
# Run this script to help you set up AdSense integration

echo "🎯 Cast Party Game - AdSense Setup Helper"
echo "=========================================="
echo ""

echo "📋 Step 1: Create Google AdSense Account"
echo "1. Go to https://adsense.google.com"
echo "2. Click 'Get Started'"
echo "3. Enter your website: castpartygame.com"
echo "4. Complete account setup and get approval (1-7 days)"
echo ""

echo "🔑 Step 2: Get Your AdSense Credentials"
echo "1. In AdSense dashboard, go to 'Account' → 'Access and authorization'"
echo "2. Find 'Publisher ID': ca-pub-xxxxxxxxxx"
echo "3. Go to 'Ads' → 'By ad unit' → 'Create ad unit'"
echo "4. Create these ad units:"
echo "   - Top Banner (728x90 desktop, 320x50 mobile)"
echo "   - Bottom Banner (728x90 desktop, 320x50 mobile)"
echo "   - Content Rectangle (300x250)"
echo "   - Mobile Banner (320x50)"
echo "5. Copy the Ad Unit IDs for each"
echo ""

echo "⚙️ Step 3: Add Environment Variables"
echo "Create a .env.local file in your project root with:"
echo ""
echo "NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-your-actual-client-id-here"
echo "NEXT_PUBLIC_ADSENSE_TOP_SLOT=your-actual-top-slot-id-here"
echo "NEXT_PUBLIC_ADSENSE_BOTTOM_SLOT=your-actual-bottom-slot-id-here"
echo "NEXT_PUBLIC_ADSENSE_CONTENT_SLOT=your-actual-content-slot-id-here"
echo "NEXT_PUBLIC_ADSENSE_MOBILE_SLOT=your-actual-mobile-slot-id-here"
echo ""

echo "🧪 Step 4: Test Your Setup"
echo "1. Run: npm run dev"
echo "2. Visit: http://localhost:3000/test-ads"
echo "3. Check that ads appear for free users"
echo "4. Verify no ads for subscribers"
echo ""

echo "🚀 Step 5: Deploy to Production"
echo "1. Add environment variables to your hosting platform"
echo "2. Deploy your site"
echo "3. Test ads on live site"
echo "4. Monitor AdSense dashboard for activity"
echo ""

echo "💰 Expected Revenue:"
echo "- 1,000 daily users: ~$60-150/month"
echo "- 5,000 daily users: ~$300-750/month"
echo "- 10,000 daily users: ~$600-1500/month"
echo ""

echo "⚠️ Important Notes:"
echo "- Don't click your own ads (will get banned)"
echo "- Keep content original (your puzzles are perfect)"
echo "- Follow AdSense placement guidelines"
echo "- First payment after $100 threshold (1-2 months)"
echo ""

echo "🎉 Once complete, your Cast Party Game will generate ad revenue!"
echo ""
echo "Need help? Check the complete guide: ADSENSE_SETUP_COMPLETE.md"
