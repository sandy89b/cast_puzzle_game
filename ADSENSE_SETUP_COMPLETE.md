# Complete AdSense Setup Guide

## 🎯 **Step-by-Step AdSense Integration**

Follow these steps to complete your ad revenue setup:

---

## 📋 **Step 1: Create Google AdSense Account**

### **1.1 Sign Up for AdSense**
1. Go to [adsense.google.com](https://adsense.google.com)
2. Click **"Get Started"**
3. Enter your website: `castpartygame.com`
4. Choose your country and payment method

### **1.2 Complete Account Setup**
1. **Personal Information**: Add your details
2. **Website Information**: Confirm your domain
3. **Payment Information**: Add bank account details
4. **Tax Information**: Complete tax forms

### **1.3 Get Approval**
- **Review Process**: 1-7 days typically
- **Requirements**: 
  - Original content ✅ (your puzzles)
  - Privacy policy ✅ (you'll need this)
  - Terms of service ✅ (you'll need this)
  - Sufficient content ✅ (your game)

---

## 🔑 **Step 2: Get Your AdSense Credentials**

### **2.1 Get Client ID**
1. In AdSense dashboard, go to **"Account"** → **"Access and authorization"**
2. Find **"Publisher ID"**: `ca-pub-xxxxxxxxxx`
3. Copy this ID

### **2.2 Create Ad Units**
1. Go to **"Ads"** → **"By ad unit"**
2. Click **"Create ad unit"**
3. Create these ad units:

#### **Top Banner Ad**
- **Name**: "Cast Party - Top Banner"
- **Size**: 728x90 (desktop), 320x50 (mobile)
- **Type**: Display
- **Copy the Ad Unit ID**: `1234567890`

#### **Bottom Banner Ad**
- **Name**: "Cast Party - Bottom Banner"  
- **Size**: 728x90 (desktop), 320x50 (mobile)
- **Type**: Display
- **Copy the Ad Unit ID**: `1234567890`

#### **Content Rectangle Ad**
- **Name**: "Cast Party - Content Rectangle"
- **Size**: 300x250
- **Type**: Display
- **Copy the Ad Unit ID**: `1234567890`

#### **Mobile Banner Ad**
- **Name**: "Cast Party - Mobile Banner"
- **Size**: 320x50
- **Type**: Display
- **Copy the Ad Unit ID**: `1234567890`

---

## ⚙️ **Step 3: Add Environment Variables**

### **3.1 Create .env.local File**
Create a file called `.env.local` in your project root:

```env
# AdSense Configuration
NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-your-actual-client-id-here
NEXT_PUBLIC_ADSENSE_TOP_SLOT=your-actual-top-slot-id-here
NEXT_PUBLIC_ADSENSE_BOTTOM_SLOT=your-actual-bottom-slot-id-here
NEXT_PUBLIC_ADSENSE_CONTENT_SLOT=your-actual-content-slot-id-here
NEXT_PUBLIC_ADSENSE_MOBILE_SLOT=your-actual-mobile-slot-id-here

# Optional: AdSense Settings
ADSENSE_ENABLED=true
ADSENSE_TEST_MODE=false
```

### **3.2 Replace Placeholder Values**
Replace these with your actual AdSense IDs:
- `ca-pub-your-actual-client-id-here` → Your Publisher ID
- `your-actual-top-slot-id-here` → Your Top Banner Ad Unit ID
- `your-actual-bottom-slot-id-here` → Your Bottom Banner Ad Unit ID
- `your-actual-content-slot-id-here` → Your Content Rectangle Ad Unit ID
- `your-actual-mobile-slot-id-here` → Your Mobile Banner Ad Unit ID

---

## 🧪 **Step 4: Test Your Setup**

### **4.1 Test Page**
Visit: `http://localhost:3000/test-ads`

### **4.2 What to Check**
- ✅ Ads appear for free users
- ✅ No ads for subscribers
- ✅ Different ad sizes on mobile/desktop
- ✅ Subscription upsell banner works

### **4.3 AdSense Dashboard**
- Check **"Reports"** → **"Overview"**
- Look for impressions and clicks
- Monitor revenue (may take 24-48 hours)

---

## 🚀 **Step 5: Deploy to Production**

### **5.1 Update Production Environment**
Add the same environment variables to your production hosting:

**Vercel:**
1. Go to Vercel Dashboard
2. Select your project
3. Go to **"Settings"** → **"Environment Variables"**
4. Add all AdSense variables

**Other Hosting:**
- Add environment variables in your hosting platform
- Ensure they're available at build time

### **5.2 Verify Production**
1. Deploy your site
2. Test ads on live site
3. Check AdSense dashboard for activity

---

## 📊 **Step 6: Monitor Performance**

### **6.1 AdSense Dashboard**
- **Reports**: Track impressions, clicks, revenue
- **Ad Units**: Monitor individual ad performance
- **Sites**: Check site-specific metrics

### **6.2 Optimization Tips**
- **High-traffic pages**: Focus ads on popular pages
- **Mobile users**: Most traffic is mobile
- **User engagement**: Show ads after interaction
- **A/B testing**: Test different placements

---

## 💰 **Expected Revenue**

### **Industry Averages for Gaming Sites:**
- **CPM**: $2-5 per 1,000 impressions
- **CTR**: 0.5-1.5% click-through rate
- **Monthly Revenue**: $500-2000 (depending on traffic)

### **Your Revenue Potential:**
- **1,000 daily users**: ~$60-150/month
- **5,000 daily users**: ~$300-750/month
- **10,000 daily users**: ~$600-1500/month

---

## ⚠️ **Important Notes**

### **AdSense Policies:**
- **Don't click your own ads** (will get banned)
- **Don't ask others to click** (against policy)
- **Keep content original** (your puzzles are perfect)
- **Follow placement guidelines** (we've implemented correctly)

### **Revenue Timeline:**
- **First impressions**: Within 24 hours
- **First clicks**: Within 48 hours  
- **First payment**: After $100 threshold (usually 1-2 months)
- **Payment schedule**: Monthly after threshold

---

## 🆘 **Troubleshooting**

### **Ads Not Showing?**
1. Check environment variables are correct
2. Verify AdSense account is approved
3. Check browser console for errors
4. Ensure site is live (not localhost)

### **Low Revenue?**
1. **Increase traffic**: More users = more impressions
2. **Optimize placement**: Test different positions
3. **Mobile optimization**: Most users are mobile
4. **Content quality**: Better content = higher CPM

### **Need Help?**
- **AdSense Help Center**: [support.google.com/adsense](https://support.google.com/adsense)
- **AdSense Community**: [support.google.com/adsense/community](https://support.google.com/adsense/community)

---

## 🎉 **You're All Set!**

Once you complete these steps:
1. ✅ **AdSense account** created and approved
2. ✅ **Ad units** created with IDs
3. ✅ **Environment variables** added
4. ✅ **Site deployed** with ads live
5. ✅ **Revenue tracking** in AdSense dashboard

**Your Cast Party Game will start generating ad revenue! 🚀**

---

## 📞 **Quick Setup Checklist**

- [ ] Create AdSense account
- [ ] Get Publisher ID (`ca-pub-xxxxxxxxxx`)
- [ ] Create 4 ad units (top, bottom, content, mobile)
- [ ] Get Ad Unit IDs
- [ ] Add to `.env.local` file
- [ ] Test on `/test-ads` page
- [ ] Deploy to production
- [ ] Monitor AdSense dashboard
- [ ] Start earning revenue! 💰
