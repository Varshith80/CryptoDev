# 🚀 All Commands to Run and Deploy

Copy-paste these commands to get everything running!

---

## 📦 Part 1: Install Dependencies (Do This First!)

Open PowerShell in project root: `C:\Users\Maniv\OneDrive\CryptoDev`

```powershell
# Install everything
npm install
cd apps\manufacturer-portal
npm install
cd ..\consumer-pwa
npm install
cd ..\..\contracts
npm install
cd ..
```

**Or run the automated script:**
```powershell
.\run-local.bat
```

---

## ⚙️ Part 2: Set Up Environment Files

### Create Manufacturer Portal .env.local

```powershell
cd apps\manufacturer-portal
notepad .env.local
```

**Paste this (then fill in your values):**
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...
SUPABASE_SERVICE_ROLE_KEY=eyJhbG...

PINATA_API_KEY=your_pinata_key
PINATA_SECRET_KEY=your_pinata_secret

POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=your_private_key
CONTRACT_ADDRESSES=ProductRegistry:0x...,BatchRegistry:0x...,VerificationLogger:0x...

NEXT_PUBLIC_CONSUMER_APP_URL=http://localhost:3001
NEXT_PUBLIC_MANUFACTURER_APP_URL=http://localhost:3000
```

**Save and close.**

### Create Consumer PWA .env.local

```powershell
cd ..\consumer-pwa
notepad .env.local
```

**Paste this:**
```env
NEXT_PUBLIC_MANUFACTURER_APP_URL=http://localhost:3000
```

**Save and close.**

### Create Contracts .env (if deploying)

```powershell
cd ..\..\contracts
notepad .env
```

**Paste this (then fill in your private key):**
```env
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=your_private_key_here
```

**Save and close.**

```powershell
cd ..
```

---

## 🗄️ Part 3: Set Up Database (One-Time Setup)

### 1. Create Supabase Project

1. Go to: https://supabase.com
2. Click "New Project"
3. Fill in details → Create
4. Wait ~2 minutes

### 2. Run Database Schema

1. In Supabase → SQL Editor
2. Open file: `database\schema.sql`
3. Copy all contents
4. Paste in SQL Editor
5. Click "Run" (or Ctrl+Enter)
6. Should see: "Success. No rows returned"

### 3. Get API Keys

1. Settings → API
2. Copy:
   - Project URL
   - anon public key
   - service_role key
3. Paste into `apps\manufacturer-portal\.env.local`

---

## 📡 Part 4: Set Up IPFS (Choose One)

### Option A: Pinata (Recommended)

1. Go to: https://pinata.cloud
2. Sign up (free)
3. Dashboard → API Keys → New Key
4. Copy API Key and Secret Key
5. Paste into `apps\manufacturer-portal\.env.local`

### Option B: Web3.Storage

1. Go to: https://web3.storage
2. Sign up (free)
3. API Tokens → Create Token
4. Copy token
5. Add to `.env.local`:
   ```env
   WEB3_STORAGE_TOKEN=eyJ...
   ```

---

## ⛓️ Part 5: Deploy Smart Contracts (Testnet)

### 1. Get Testnet MATIC

1. Go to: https://faucet.polygon.technology
2. Select **Amoy Testnet**
3. Enter wallet address
4. Request MATIC

### 2. Deploy Contracts

```powershell
cd contracts
npm run compile
npm run deploy:amoy
```

**⚠️ IMPORTANT: Save the contract addresses from output!**

Example output:
```
ProductRegistry: 0x1234...
BatchRegistry: 0x5678...
VerificationLogger: 0x9abc...
```

### 3. Update .env.local

Edit `apps\manufacturer-portal\.env.local`:

```
CONTRACT_ADDRESSES=ProductRegistry:0x1234...,BatchRegistry:0x5678...,VerificationLogger:0x9abc...
```

Replace `0x1234...` etc. with your actual addresses.

```powershell
cd ..
```

---

## 🚀 Part 6: Run Applications Locally

### Terminal 1: Manufacturer Portal

```powershell
cd apps\manufacturer-portal
npm run dev
```

**Wait for:** `Ready on http://localhost:3000`

### Terminal 2: Consumer PWA (Open New PowerShell)

```powershell
cd apps\consumer-pwa
npm run dev
```

**Wait for:** `Ready on http://localhost:3001`

---

## ✅ Part 7: Test Everything

### Test Manufacturer Portal

1. Open: http://localhost:3000
2. Click "Register"
3. Create account:
   - Company Name: `Test Company`
   - Email: `test@example.com`
   - Password: `password123`
4. Login
5. Create a product
6. Create a batch
7. **Check:** QR codes generated! ✅

### Test Consumer PWA

1. Open: http://localhost:3001
2. Click "Start Scanning"
3. Grant camera permission
4. Scan a QR code from batch creation
5. **Check:** "Authentic Product" message! ✅

---

## 🌐 Part 8: Deploy to Production (Make It Live!)

### Step 1: Push to GitHub

```powershell
# Initialize git (if not already)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Anti-Counterfeit System"

# Add remote (replace with your GitHub repo URL)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git

# Push
git push -u origin main
```

### Step 2: Deploy Manufacturer Portal to Vercel

1. Go to: https://vercel.com
2. Sign in with GitHub
3. Click "Add New" → "Project"
4. Import your repository
5. Configure:
   - **Root Directory**: `apps/manufacturer-portal`
   - **Framework**: Next.js (auto)
6. Add **Environment Variables** (from `.env.local`)
7. Click "Deploy"
8. **Copy your URL:** `https://manufacturer-app-xxxxx.vercel.app`

### Step 3: Deploy Consumer PWA to Vercel

1. In Vercel → "Add New" → "Project"
2. Import **same** repository
3. Configure:
   - **Root Directory**: `apps/consumer-pwa`
4. Add **Environment Variable**:
   ```
   NEXT_PUBLIC_MANUFACTURER_APP_URL=https://manufacturer-app-xxxxx.vercel.app
   ```
5. Click "Deploy"
6. **Copy your URL:** `https://consumer-app-xxxxx.vercel.app`

### Step 4: Update URLs

1. Go to Manufacturer Portal project in Vercel
2. Settings → Environment Variables
3. Update:
   - `NEXT_PUBLIC_CONSUMER_APP_URL` → Your Consumer PWA URL
   - `NEXT_PUBLIC_MANUFACTURER_APP_URL` → Your Manufacturer Portal URL
4. Click "Redeploy"

---

## 🎉 You're Live!

**Manufacturer Portal**: `https://manufacturer-app-xxxxx.vercel.app`
**Consumer PWA**: `https://consumer-app-xxxxx.vercel.app`

---

## 📋 Quick Reference

### Start Locally
```powershell
# Terminal 1
cd apps\manufacturer-portal && npm run dev

# Terminal 2 (new window)
cd apps\consumer-pwa && npm run dev
```

### Deploy Contracts
```powershell
cd contracts
npm run compile
npm run deploy:amoy
```

### Build for Production
```powershell
cd apps\manufacturer-portal
npm run build

cd ..\consumer-pwa
npm run build
```

---

## 🆘 Troubleshooting

### Port Already in Use?
```powershell
# Change port in package.json
# "dev": "next dev -p 3002"
```

### Build Fails?
- Check all environment variables are set
- Verify Supabase keys are correct
- Check contract addresses are valid

### QR Scanner Not Working?
- Must use HTTPS (production) or localhost (local)
- Grant camera permissions
- Try on real mobile device

---

## 📚 More Help

- **Local Setup**: `START_LOCALLY.md`
- **Deployment Guide**: `docs/MAKE_IT_LIVE.md`
- **Architecture**: `docs/ARCHITECTURE.md`
- **API Docs**: `docs/API.md`

---

## ✅ Checklist

- [ ] Dependencies installed
- [ ] Environment files created and filled
- [ ] Supabase database set up
- [ ] IPFS service configured
- [ ] Smart contracts deployed
- [ ] Apps running locally
- [ ] Everything tested
- [ ] Pushed to GitHub
- [ ] Deployed to Vercel
- [ ] URLs updated
- [ ] **LIVE!** 🎉

