# 🔧 Quick Setup: Fix the Supabase Error

You're seeing this error because the environment variables are missing. Here's how to fix it quickly:

## ✅ Quick Fix (5 minutes)

### Step 1: Create Supabase Project

1. Go to: **https://supabase.com**
2. Click **"New Project"**
3. Fill in:
   - Project Name: `anti-counterfeit-fmcg`
   - Database Password: (choose a strong password)
   - Region: Choose closest to you
4. Click **"Create new project"**
5. Wait ~2 minutes for project to be created

### Step 2: Get Your API Keys

1. In Supabase dashboard, go to **Settings** → **API**
2. You'll see:
   - **Project URL**: `https://xxxxx.supabase.co` ← Copy this
   - **anon public** key: `eyJhbG...` ← Copy this
   - **service_role** key: `eyJhbG...` ← Copy this (keep secret!)

### Step 3: Create Environment File

Create file: `apps\manufacturer-portal\.env.local`

**Quick PowerShell command:**
```powershell
cd C:\Users\Maniv\OneDrive\CryptoDev\apps\manufacturer-portal
notepad .env.local
```

**Paste this (then replace the placeholders with your actual values):**

```env
# Supabase Configuration (REQUIRED)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# IPFS Configuration (Optional for now - can use dummy values)
PINATA_API_KEY=dummy
PINATA_SECRET_KEY=dummy

# Blockchain Configuration (Optional for now - can use dummy values)
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=dummy
CONTRACT_ADDRESSES=dummy

# App URLs
NEXT_PUBLIC_CONSUMER_APP_URL=http://localhost:3001
NEXT_PUBLIC_MANUFACTURER_APP_URL=http://localhost:3000
```

**Replace:**
- `https://your-project-id.supabase.co` → Your Supabase Project URL
- `your-anon-key-here` → Your Supabase anon key
- `your-service-role-key-here` → Your Supabase service_role key

**Save and close.**

### Step 4: Run Database Schema

1. In Supabase dashboard → **SQL Editor**
2. Open file: `database\schema.sql` (in your project folder)
3. Copy **all contents** of that file
4. Paste in Supabase SQL Editor
5. Click **"Run"** (or press F5)
6. Should see: **"Success. No rows returned"**

### Step 5: Restart Server

1. In your PowerShell where the server is running:
   - Press **Ctrl+C** to stop
   - Run: `npm run dev`
2. Refresh your browser: http://localhost:3000
3. **Error should be gone!** ✅

---

## 🎯 Minimal Setup (To Just See UI Working)

If you want to see the UI working **right now** without setting up Supabase:

Create `.env.local` with dummy values:

```powershell
cd C:\Users\Maniv\OneDrive\CryptoDev\apps\manufacturer-portal
notepad .env.local
```

**Paste this:**
```env
NEXT_PUBLIC_SUPABASE_URL=https://dummy.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy
SUPABASE_SERVICE_ROLE_KEY=dummy
PINATA_API_KEY=dummy
PINATA_SECRET_KEY=dummy
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=dummy
CONTRACT_ADDRESSES=dummy
NEXT_PUBLIC_CONSUMER_APP_URL=http://localhost:3001
NEXT_PUBLIC_MANUFACTURER_APP_URL=http://localhost:3000
```

**Save and restart the server.** The UI will load, but login won't work until you add real Supabase credentials.

---

## 📝 What Each Variable Does

| Variable | Required? | Description |
|----------|-----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ Yes | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ Yes | Public API key (safe to expose) |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ Yes | Secret key (keep private!) |
| `PINATA_API_KEY` | ⚠️ For batch creation | Pinata API key (for IPFS) |
| `POLYGON_RPC_URL` | ⚠️ For blockchain | Polygon testnet RPC URL |
| `PRIVATE_KEY` | ⚠️ For blockchain | Wallet private key |
| `CONTRACT_ADDRESSES` | ⚠️ For blockchain | Smart contract addresses |

---

## ✅ Verification

After creating `.env.local`:

1. **Restart the server** (Ctrl+C, then `npm run dev`)
2. **Check browser** - Error should be gone
3. **You should see**: Login/Register page

---

## 🆘 Still Having Issues?

1. **Check file exists:** `apps\manufacturer-portal\.env.local`
2. **Check no typos:** Variable names must match exactly
3. **Restart server:** Must restart after creating/editing `.env.local`
4. **Check Supabase:** Make sure project is created and keys are correct

---

## 🚀 Next Steps

Once the error is fixed:

1. ✅ UI loads successfully
2. ⚠️ Set up Supabase properly for login to work
3. ⚠️ Set up IPFS for batch creation to work
4. ⚠️ Set up blockchain for QR codes to work

But you can see the UI working with just the dummy values!

