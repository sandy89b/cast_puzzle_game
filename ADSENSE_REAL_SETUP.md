# Complete AdSense Setup with Your Real Publisher ID

## 🎯 **Your AdSense Information:**
- **Publisher ID**: `ca-pub-3378826033639929` ✅
- **Customer ID**: `5425773855` ✅
- **Ad Unit IDs**: ❌ **MISSING - Need to Create These**

---

## 🚨 **What You Need to Complete:**

You have the **Publisher ID** (which is great!), but you need to create **Ad Unit IDs** for each specific ad placement.

### **Step 1: Create Ad Units in AdSense Dashboard**

1. **Go to your AdSense Dashboard**: [adsense.google.com](https://adsense.google.com)
2. **Navigate to**: "Ads" → "By ad unit" → "Create ad unit"
3. **Create these 4 ad units**:

#### **Ad Unit 1: Top Banner**
- **Name**: "Cast Party - Top Banner"
- **Size**: 
  - Desktop: 728x90 (Leaderboard)
  - Mobile: 320x50 (Mobile Banner)
- **Type**: Display
- **Copy the Ad Unit ID** (looks like: `1234567890`)

#### **Ad Unit 2: Bottom Banner**
- **Name**: "Cast Party - Bottom Banner"
- **Size**: 
  - Desktop: 728x90 (Leaderboard)
  - Mobile: 320x50 (Mobile Banner)
- **Type**: Display
- **Copy the Ad Unit ID**

#### **Ad Unit 3: Content Rectangle**
- **Name**: "Cast Party - Content Rectangle"
- **Size**: 300x250 (Medium Rectangle)
- **Type**: Display
- **Copy the Ad Unit ID**

#### **Ad Unit 4: Mobile Banner**
- **Name**: "Cast Party - Mobile Banner"
- **Size**: 320x50 (Mobile Banner)
- **Type**: Display
- **Copy the Ad Unit ID**

---

## ⚙️ **Step 2: Update Environment Variables**

Once you have the 4 Ad Unit IDs, create a `.env.local` file in your project root:

```env
# AdSense Configuration (REAL VALUES)
NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-3378826033639929
NEXT_PUBLIC_ADSENSE_TOP_SLOT=your-top-banner-ad-unit-id-here
NEXT_PUBLIC_ADSENSE_BOTTOM_SLOT=your-bottom-banner-ad-unit-id-here
NEXT_PUBLIC_ADSENSE_CONTENT_SLOT=your-content-rectangle-ad-unit-id-here
NEXT_PUBLIC_ADSENSE_MOBILE_SLOT=your-mobile-banner-ad-unit-id-here

# Other existing variables...
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
```

---

## 🧪 **Step 3: Test Your Setup**

1. **Start your development server**:
   ```bash
   npm run dev
   ```

2. **Visit the test page**:
   ```
   http://localhost:3000/test-ads
   ```

3. **Check that**:
   - ✅ Ads appear for free users
   - ✅ No ads for subscribers
   - ✅ Different ad sizes on mobile/desktop

---

## 📱 **Step 4: Add AdSense Script to Your Site**

I'll update your layout to include the AdSense script with your Publisher ID:
