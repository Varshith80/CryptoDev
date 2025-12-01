# 🔐 How to Login - Create Your Account First!

## ❌ The Problem

You're seeing "Invalid login credentials" because **you haven't created an account yet**!

This is a **brand new system** - you need to **register first** before you can login.

---

## ✅ Solution: Register Your Account

### Step 1: Go to Registration Page

1. On the login page, look for a link that says:
   - **"Don't have an account? Register"** OR
   - **"Sign up"** OR
   - **"Create account"**

2. OR directly go to: **http://localhost:3000/register**

### Step 2: Fill in Registration Form

Fill in these details:

- **Company Name:** `Test Company` (or your company name)
- **Email:** `manivarshithkudithyala@gmail.com` (or any email)
- **Address:** `Test Address, City, Country` (optional but good to add)
- **Password:** `password123` (or any password you want, min 6 characters)

### Step 3: Click "Register"

Click the **"Register"** button.

**What happens:**
1. ✅ Account is created in Supabase
2. ✅ You're automatically logged in
3. ✅ You're redirected to the Dashboard

---

## 🎯 Quick Steps

1. **Click "Register" link** on login page
2. **OR go to:** http://localhost:3000/register
3. **Fill in form:**
   - Company Name: `Test Company`
   - Email: `manivarshithkudithyala@gmail.com`
   - Address: `Your address`
   - Password: `password123`
4. **Click "Register"**
5. **You're in!** ✅

---

## 🔑 Your Login Credentials (After Registration)

Once registered, use these to login in the future:

- **Email:** `manivarshithkudithyala@gmail.com`
- **Password:** `password123` (or whatever you set)

---

## ⚠️ Important Notes

### If Registration Fails

**Error: "Failed to register"**

**Check:**
1. ✅ Database schema is run (in Supabase SQL Editor)
2. ✅ Supabase keys are correct in `.env.local`
3. ✅ Server is running (http://localhost:3000)

**To fix:**
1. Go to Supabase → SQL Editor
2. Open `database\schema.sql`
3. Copy all contents
4. Paste in SQL Editor
5. Click "Run"
6. Try registering again

---

## 📝 Step-by-Step Registration

### 1. Open Registration Page

```
http://localhost:3000/register
```

### 2. Fill Form

**Example:**
- Company Name: `My FMCG Company`
- Email: `manivarshithkudithyala@gmail.com`
- Address: `123 Manufacturing St, Mumbai, India`
- Password: `SecurePassword123!`

### 3. Click Register

After clicking, you should:
- ✅ See "Account created successfully"
- ✅ Be redirected to Dashboard
- ✅ See sidebar with Products, Batches, etc.

### 4. Login Next Time

After registration, you can use the same credentials to login anytime:

- Email: `manivarshithkudithyala@gmail.com`
- Password: `SecurePassword123!`

---

## 🆘 Troubleshooting

### Can't Find Register Link?

**Direct URL:** http://localhost:3000/register

### Registration Button Doesn't Work?

1. Check browser console (F12) for errors
2. Check Supabase project is active
3. Check database schema is run
4. Restart server: `Ctrl+C` then `npm run dev`

### Database Error?

Make sure you ran the schema:

1. Supabase → SQL Editor
2. Copy `database\schema.sql` contents
3. Paste and Run
4. Should see: "Success. No rows returned"

---

## ✅ After Registration

Once registered, you'll have:

- ✅ **Dashboard** - Analytics and overview
- ✅ **Products** - Manage product catalog
- ✅ **Batches** - Create batches and QR codes
- ✅ **Settings** - Account settings

**You're all set!** 🎉

---

## 🎯 Quick Summary

**To Login:**
1. **First time:** Go to `/register` and create account
2. **Next time:** Use email + password to login at `/login`

**Default Credentials (after registration):**
- Email: `manivarshithkudithyala@gmail.com`
- Password: `whatever-you-set`

**No default credentials exist - you must register first!**

