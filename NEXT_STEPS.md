# ✅ Supabase Keys Added! Next Steps

## ✅ What's Done

- ✅ Supabase URL: `https://dfqcatlrgfhrqbkhtqbv.supabase.co`
- ✅ Anon key: Added to `.env.local`
- ✅ Service role key: Added to `.env.local`

## 🚀 Next Steps

### Step 1: Restart Your Server

In PowerShell where your server is running:

1. Press **Ctrl+C** to stop the server
2. Run: `npm run dev`
3. Wait for: `Ready on http://localhost:3000`

**The error should be GONE now!** ✅

### Step 2: Set Up Database Schema

1. Go to Supabase dashboard
2. Click **"SQL Editor"** (left sidebar)
3. Click **"New query"**
4. Open file: `database\schema.sql` (in your project folder)
5. Copy **all contents** of that file
6. Paste in Supabase SQL Editor
7. Click **"Run"** (or press F5)
8. Should see: **"Success. No rows returned"** ✅

**This creates all the database tables!**

### Step 3: Test Your App

1. Refresh browser: http://localhost:3000
2. You should see: **Login/Register page** ✅
3. Click "Register"
4. Create an account:
   - Company Name: `Test Company`
   - Email: `test@example.com`
   - Password: `password123`
5. Click "Register"

**After database schema is set up, registration will work!**

---

## ⚠️ Optional: Set Up IPFS (For Batch Creation)

To create batches and generate QR codes, you'll need IPFS:

### Option A: Pinata (Recommended)

1. Go to: https://pinata.cloud
2. Sign up (free)
3. Dashboard → API Keys → New Key
4. Copy API Key and Secret Key
5. Update `.env.local`:
   ```
   PINATA_API_KEY=your-pinata-key-here
   PINATA_SECRET_KEY=your-pinata-secret-here
   ```

### Option B: Web3.Storage

1. Go to: https://web3.storage
2. Sign up (free)
3. Account → API Tokens → Create Token
4. Copy token
5. Update `.env.local`:
   ```
   WEB3_STORAGE_TOKEN=your-token-here
   ```

**Note:** You can set this up later. For now, you can test login and UI!

---

## ⚠️ Optional: Set Up Blockchain (For QR Codes)

To create batches with QR codes, you'll need:

1. **Deploy Smart Contracts:**
   ```powershell
   cd C:\Users\Maniv\OneDrive\CryptoDev\contracts
   npm install
   # Create .env file with your PRIVATE_KEY
   npm run compile
   npm run deploy:amoy
   ```

2. **Update `.env.local`** with contract addresses

**Note:** You can set this up later. For now, you can test login and UI!

---

## ✅ What Works Now

After restarting server and running database schema:

- ✅ **Login/Register page** loads
- ✅ **User registration** works
- ✅ **User login** works
- ✅ **Dashboard** displays
- ✅ **Products page** works
- ✅ **Batches page** works (UI)

---

## ⚠️ What Needs Setup Later

- ⚠️ **Batch creation** (needs IPFS)
- ⚠️ **QR code generation** (needs blockchain)
- ⚠️ **Product verification** (needs blockchain)

But you can explore the UI now!

---

## 🎯 Quick Test

1. **Restart server** (Ctrl+C, then `npm run dev`)
2. **Run database schema** in Supabase SQL Editor
3. **Refresh browser:** http://localhost:3000
4. **Try registering** a new account

**Everything should work!** 🎉

---

## 🆘 If You Need Help

**Error still shows?**
- Make sure `.env.local` file exists in `apps\manufacturer-portal\`
- Restart server after updating `.env.local`
- Check no typos in keys

**Registration fails?**
- Make sure database schema is run
- Check Supabase project is active
- Check browser console for errors

**Need IPFS/Blockchain setup?**
- See `docs/GETTING_STARTED.md`
- Or set it up later when needed

