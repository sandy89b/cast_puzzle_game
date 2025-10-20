# Import Feature Fix - Setup Required

## ✅ What Was Fixed

The import feature was failing with **403 Forbidden / RLS Policy Violation** errors because the code was using a client that respects Row-Level Security policies. 

I've updated ALL admin puzzle API routes to use the **Service Role Client** which has full admin access and bypasses RLS policies:

### Updated Files:
- ✅ `app/api/admin/puzzles/import/route.ts` - Import endpoint
- ✅ `app/api/admin/puzzles/route.ts` - Create puzzle
- ✅ `app/api/admin/puzzles/[id]/route.ts` - Update/Delete puzzle
- ✅ `app/api/admin/puzzles/[id]/hints/route.ts` - Update hints

## 🔑 Required: Add Service Role Key

To complete the fix, you need to add your **Supabase Service Role Key** to your environment variables.

### Step 1: Get Your Service Role Key

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Go to **Project Settings** → **API**
4. Scroll down to find **service_role** key (under "Project API keys")
5. Copy the `service_role` secret key ⚠️ **Keep this secret!**

### Step 2: Add to .env.local

Open your `.env.local` file and add:

```bash
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

Your `.env.local` should look like this:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Stripe keys (if using)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_...
STRIPE_SECRET_KEY=sk_...
# ... other keys
```

### Step 3: Restart Your Dev Server

After adding the key:

```bash
# Stop your current dev server (Ctrl+C)
# Then restart:
npm run dev
```

## 🎉 Test the Import

1. Go to `/admin/puzzles`
2. Click "Import from CSV/Excel"
3. Upload your Excel file
4. Preview the data
5. Click "Import 561 Puzzles" (or however many you have)
6. ✅ Should work now!

## ⚠️ Security Note

The **Service Role Key**:
- Has FULL admin access to your database
- Bypasses ALL security policies
- Should NEVER be exposed to clients
- Should ONLY be used in server-side API routes (✅ which we're doing)

This is secure because:
1. ✅ The key is only in `.env.local` (server-side)
2. ✅ We check `isAdmin()` before allowing any operations
3. ✅ The import API route runs on the server, not the client
4. ✅ Never sent to the browser

## 🐛 Troubleshooting

### Error: "SUPABASE_SERVICE_ROLE_KEY is not set"
- Make sure you added it to `.env.local`
- Restart your dev server
- Check for typos in the variable name

### Still getting 403 errors
- Verify the service role key is correct
- Check that you're logged in as an admin user
- Clear your browser cache and try again

### Import succeeds but says "0 puzzles imported"
- Check your Excel file format
- Make sure required columns (title/solution) have data
- Check the browser console for detailed errors

## ✨ What's Now Working

With the service role key configured:
- ✅ Import CSV/Excel with 500+ puzzles
- ✅ Create new puzzles via admin panel
- ✅ Edit existing puzzles
- ✅ Delete puzzles
- ✅ Update puzzle hints
- ✅ All admin operations bypass RLS properly

---

**After adding the service role key, try your import again!** 🚀

