# 🚀 Quick Start: Run Locally First

Run these commands in order to test everything locally before deploying.

## Step 1: Install Dependencies (First Time Only)

Open PowerShell or Terminal in the project root (`C:\Users\Maniv\OneDrive\CryptoDev`)

```powershell
# Install root dependencies
npm install

# Install manufacturer portal dependencies
cd apps\manufacturer-portal
npm install

# Install consumer PWA dependencies
cd ..\consumer-pwa
npm install

# Install contract dependencies
cd ..\..\contracts
npm install

# Go back to root
cd ..
```

---

## Step 2: Set Up Environment Files

### 2.1 Create Manufacturer Portal .env.local

Create file: `apps\manufacturer-portal\.env.local`

```powershell
cd apps\manufacturer-portal
@"
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# IPFS - Choose ONE option below:
# Option 1: Pinata
PINATA_API_KEY=your_pinata_key_here
PINATA_SECRET_KEY=your_pinata_secret_here

# Option 2: Web3.Storage (uncomment if using this instead)
# WEB3_STORAGE_TOKEN=your_web3_storage_token_here

# Blockchain
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=your_private_key_here
CONTRACT_ADDRESSES=ProductRegistry:0x...,BatchRegistry:0x...,VerificationLogger:0x...

# App URLs (for local testing)
NEXT_PUBLIC_CONSUMER_APP_URL=http://localhost:3001
NEXT_PUBLIC_MANUFACTURER_APP_URL=http://localhost:3000
"@ | Out-File -FilePath .env.local -Encoding utf8

cd ..\..
```

**⚠️ IMPORTANT**: Edit `.env.local` and replace all `your_xxx_here` with actual values!

### 2.2 Create Consumer PWA .env.local

```powershell
cd apps\consumer-pwa
@"
NEXT_PUBLIC_MANUFACTURER_APP_URL=http://localhost:3000
"@ | Out-File -FilePath .env.local -Encoding utf8

cd ..\..
```

### 2.3 Create Contracts .env (if deploying contracts)

```powershell
cd contracts
@"
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=your_private_key_here
"@ | Out-File -FilePath .env -Encoding utf8

cd ..
```

---

## Step 3: Set Up Database First

### 3.1 Create Supabase Project

1. Go to https://supabase.com
2. Click "New Project"
3. Fill in details → Create
4. Wait for project to be created (~2 minutes)

### 3.2 Run Database Schema

1. In Supabase dashboard → SQL Editor
2. Open `database\schema.sql` file
3. Copy entire contents
4. Paste in SQL Editor → Click "Run"
5. Verify success: Should see "Success. No rows returned"

### 3.3 Get API Keys

1. Go to Settings → API
2. Copy:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `eyJhbG...`
   - **service_role key**: `eyJhbG...`

3. Update `apps\manufacturer-portal\.env.local` with these values

---

## Step 4: Set Up IPFS (Choose One)

### Option A: Pinata (Recommended)

1. Go to https://pinata.cloud → Sign up (free)
2. Dashboard → API Keys → New Key
3. Grant permissions: `pinFileToIPFS`, `pinJSONToIPFS`
4. Copy `API Key` and `Secret Key`
5. Update `apps\manufacturer-portal\.env.local`

### Option B: Web3.Storage

1. Go to https://web3.storage → Sign up (free)
2. Account → API Tokens → Create Token
3. Copy token (starts with `eyJ...`)
4. Uncomment `WEB3_STORAGE_TOKEN` in `.env.local`
5. Update the value

---

## Step 5: Deploy Smart Contracts (Testnet)

### 5.1 Get Testnet MATIC

1. Go to https://faucet.polygon.technology
2. Select **Amoy Testnet**
3. Enter your wallet address
4. Request testnet MATIC
5. Wait for funds (~1 minute)

### 5.2 Deploy Contracts

```powershell
cd contracts

# Make sure .env file has your PRIVATE_KEY
# Then compile and deploy:
npm run compile
npm run deploy:amoy
```

**⚠️ IMPORTANT**: Save the output! You'll see contract addresses like:
```
ProductRegistry: 0x1234...
BatchRegistry: 0x5678...
VerificationLogger: 0x9abc...
```

### 5.3 Update Environment Variables

Update `apps\manufacturer-portal\.env.local`:
```
CONTRACT_ADDRESSES=ProductRegistry:0x1234...,BatchRegistry:0x5678...,VerificationLogger:0x9abc...
```

Replace `0x1234...` etc. with actual addresses from deployment output.

---

## Step 6: Run Applications Locally

### 6.1 Start Manufacturer Portal (Terminal 1)

```powershell
cd apps\manufacturer-portal
npm run dev
```

Wait for: `Ready on http://localhost:3000`

### 6.2 Start Consumer PWA (Terminal 2 - Open New PowerShell)

```powershell
cd apps\consumer-pwa
npm run dev
```

Wait for: `Ready on http://localhost:3001`

---

## Step 7: Test Everything

### 7.1 Test Manufacturer Portal

1. Open browser: http://localhost:3000
2. Click "Register"
3. Fill in:
   - Company Name: `Test Company`
   - Email: `test@example.com`
   - Password: `password123`
   - Address: `Test Address`
4. Click "Register"
5. You'll be logged in automatically → Dashboard opens

### 7.2 Create a Product

1. Click "Products" in sidebar
2. Click "Add Product"
3. Fill in:
   - Name: `Test Product`
   - Description: `This is a test product`
   - Category: `Food`
4. Click "Save" or "Create"

### 7.3 Create a Batch

1. Click "Batches" in sidebar
2. Click "Create Batch"
3. Fill in:
   - Product: Select the product you just created
   - Batch Number: `BATCH-001`
   - Manufacturing Date: Today's date
   - Expiry Date: Date in future (e.g., 1 year from now)
   - Quantity: `10`
4. Click "Create Batch"

**This will:**
- Upload metadata to IPFS ✅
- Register on blockchain ✅
- Generate QR codes ✅

5. You should see:
   - ✅ IPFS CID
   - ✅ Blockchain transaction hash
   - ✅ QR codes generated

### 7.4 Test QR Scanning (Consumer PWA)

1. Open browser: http://localhost:3001
2. **On Mobile Device**:
   - Open http://YOUR_IP:3001 (replace YOUR_IP with your computer's local IP)
   - Or use browser's mobile view
3. Click "Start Scanning"
4. Grant camera permission
5. Scan a QR code from Step 7.3
6. You should see:
   - ✅ "Authentic Product" message
   - ✅ Product details
   - ✅ Batch information

---

## Step 8: Verify Everything Works

✅ **Manufacturer Portal**: http://localhost:3000
- Can register/login
- Can create products
- Can create batches
- QR codes generated

✅ **Consumer PWA**: http://localhost:3001
- QR scanner works
- Can verify products
- Shows authentication result

✅ **Blockchain**: Check transaction on https://amoy.polygonscan.com
- Search for transaction hash from batch creation

✅ **IPFS**: Check metadata
- Visit: `https://ipfs.io/ipfs/YOUR_CID`
- Should show batch metadata in JSON

---

## Troubleshooting

### Port 3000 or 3001 Already in Use?

Change ports in `package.json`:
```json
"dev": "next dev -p 3002"  // Change port
```

### Database Connection Error?

- Check Supabase URL and keys are correct
- Verify database schema is deployed
- Check Supabase project is running

### IPFS Upload Fails?

- Verify API keys are correct
- Check Pinata/Web3.Storage account is active
- Try using the other IPFS service

### Blockchain Transaction Fails?

- Verify you have testnet MATIC in wallet
- Check private key is correct
- Verify contract addresses are correct

### QR Scanner Not Working?

- Must use HTTPS or localhost (HTTP works on localhost)
- Grant camera permissions in browser
- Try on real mobile device
- Use Chrome or Safari (better camera support)

---

## All Commands in One Place

### Quick Setup (Copy-Paste These)

```powershell
# 1. Install all dependencies
npm install
cd apps\manufacturer-portal && npm install && cd ..\consumer-pwa && npm install && cd ..\..\contracts && npm install && cd ..

# 2. Create environment files (then edit them!)
cd apps\manufacturer-portal
New-Item -Path .env.local -ItemType File -Force
cd ..\consumer-pwa
New-Item -Path .env.local -ItemType File -Force
cd ..\..\contracts
New-Item -Path .env -ItemType File -Force
cd ..

# 3. Start Manufacturer Portal (Terminal 1)
cd apps\manufacturer-portal
npm run dev

# 4. Start Consumer PWA (Terminal 2 - new window)
cd apps\consumer-pwa
npm run dev
```

**Remember**: Edit `.env.local` files with your actual API keys before running!

---

## Next Steps After Local Testing Works

Once everything works locally:

1. **Push to GitHub** (prepare for deployment)
2. **Deploy to Vercel** (follow `docs/MAKE_IT_LIVE.md`)
3. **Test production deployment**
4. **Set up custom domains** (optional)

---

## 🎉 Ready to Test!

Follow the steps above to run everything locally. Once it works, you're ready to deploy!

**Need help?** Check:
- `docs/MAKE_IT_LIVE.md` for deployment
- `docs/ARCHITECTURE.md` for system overview
- `docs/API.md` for API documentation

