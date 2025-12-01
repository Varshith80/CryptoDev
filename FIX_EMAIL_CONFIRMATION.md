# ✅ Fix "Email Not Confirmed" Error

## The Problem

After registering, you see **"Email not confirmed"** when trying to login.

This happens because Supabase requires email confirmation by default.

## ✅ Solution: Disable Email Confirmation (Easiest)

### Step 1: Go to Supabase Dashboard

1. Go to: https://supabase.com/dashboard
2. Select your project: `anti-counterfeit-fmcg` (or your project name)

### Step 2: Disable Email Confirmation

1. In Supabase dashboard, go to:
   - **Authentication** (left sidebar)
   - **Settings** (under Authentication)
   - **Email Auth** tab

2. Find the section: **"Confirm email"**

3. **Uncheck** or **Turn OFF** the option that says:
   - "Enable email confirmations"
   - OR "Confirm email"
   - OR "Require email confirmation"

4. **Save** or **Update** settings

### Step 3: Test Registration Again

1. Go to: http://localhost:3000/register
2. Register a new account (or try logging in with existing account)
3. Login should work immediately! ✅

---

## Alternative: Confirm Email (More Secure)

If you want to keep email confirmation enabled:

### Option A: Check Your Email

1. After registration, check your email inbox
2. Look for email from Supabase
3. Click the confirmation link
4. Then login

### Option B: Confirm Manually in Supabase

1. Go to Supabase dashboard
2. **Authentication** → **Users**
3. Find your user email
4. Click on the user
5. Click **"Confirm User"** button
6. Then login

---

## Quick Fix Summary

**Easiest way:**
1. Supabase Dashboard → Authentication → Settings → Email Auth
2. Disable "Confirm email" / "Enable email confirmations"
3. Save settings
4. Try login again

**After this, login will work immediately!** ✅

---

## 🎯 Recommended for Development

For local development and testing, it's recommended to **disable email confirmation**. 

You can enable it later for production if needed.

---

## ✅ After Fixing

Once email confirmation is disabled:

1. ✅ Registration works
2. ✅ Login works immediately
3. ✅ No email confirmation needed
4. ✅ Dashboard loads

**You're all set!** 🎉

