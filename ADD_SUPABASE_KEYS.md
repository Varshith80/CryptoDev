# ✅ Adding Your Supabase Keys to .env.local

## Your Supabase URL (Correct!)
```
https://dfqcatlrgfhrqbv.supabase.co
```

## Next Steps:

### 1. Find Your API Keys

On the same API Settings page in Supabase, scroll down to find:

**Section: "Project API keys"**

You'll see:
- **anon public** key: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` ← Copy this
- **service_role** key: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` ← Copy this (keep secret!)

### 2. Update Your .env.local File

Open your `.env.local` file:
```powershell
cd C:\Users\Maniv\OneDrive\CryptoDev\apps\manufacturer-portal
notepad .env.local
```

**Replace with your actual values:**

```env
# Supabase Configuration (REQUIRED)
NEXT_PUBLIC_SUPABASE_URL=https://dfqcatlrgfhrqbv.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# IPFS Configuration (Optional for now)
PINATA_API_KEY=dummy
PINATA_SECRET_KEY=dummy

# Blockchain Configuration (Optional for now)
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=dummy
CONTRACT_ADDRESSES=dummy

# App URLs
NEXT_PUBLIC_CONSUMER_APP_URL=http://localhost:3001
NEXT_PUBLIC_MANUFACTURER_APP_URL=http://localhost:3000
```

**Replace:**
- `your-anon-key-here` → Your **anon public** key (from Supabase)
- `your-service-role-key-here` → Your **service_role** key (from Supabase)

### 3. Save and Restart Server

1. **Save** the file (Ctrl+S)
2. **Go back to PowerShell** where server is running
3. Press **Ctrl+C** to stop server
4. Run: `npm run dev`
5. **Refresh browser**: http://localhost:3000

**Error should be gone!** ✅

### 4. Run Database Schema (Important!)

1. In Supabase dashboard → Click **"SQL Editor"** (left sidebar)
2. Click **"New query"**
3. Open file: `database\schema.sql` (in your project folder)
4. **Copy all contents** of that file
5. **Paste** in Supabase SQL Editor
6. Click **"Run"** (or press F5)
7. Should see: **"Success. No rows returned"** ✅

Now your database is set up!

---

## ✅ Summary

1. ✅ Your URL: `https://dfqcatlrgfhrqbv.supabase.co` (Correct!)
2. ⚠️ Copy **anon public** key from API Settings
3. ⚠️ Copy **service_role** key from API Settings
4. ⚠️ Add both to `.env.local` file
5. ⚠️ Run database schema in SQL Editor
6. ⚠️ Restart server

**After this, your app will work!** 🎉

