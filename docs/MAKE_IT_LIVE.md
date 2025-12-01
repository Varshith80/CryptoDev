# How to Make the System Live - Step-by-Step Deployment Guide

This guide will walk you through deploying the entire anti-counterfeit system to production.

## 🎯 Deployment Overview

You need to deploy:
1. **Smart Contracts** → Polygon Amoy Testnet (or Mainnet)
2. **Database** → Supabase Cloud
3. **Manufacturer Portal** → Vercel (or your preferred host)
4. **Consumer PWA** → Vercel (or your preferred host)

## Prerequisites Checklist

Before starting, ensure you have:
- [ ] GitHub account
- [ ] Supabase account (free tier works)
- [ ] Vercel account (free tier works)
- [ ] Pinata account OR Web3.Storage account
- [ ] Polygon wallet with testnet MATIC (for Amoy testnet)
- [ ] Domain names (optional, but recommended)

---

## Step 1: Set Up Supabase Database (5 minutes)

### 1.1 Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in:
   - Project Name: `anti-counterfeit-fmcg`
   - Database Password: (choose a strong password)
   - Region: Choose closest to your users
4. Click "Create new project"
5. Wait for project to be created (~2 minutes)

### 1.2 Run Database Schema

1. Go to **SQL Editor** in Supabase dashboard
2. Click "New Query"
3. Copy entire contents of `database/schema.sql`
4. Paste into the editor
5. Click "Run" (or press Ctrl+Enter)
6. Verify success: Should see "Success. No rows returned"

### 1.3 Get API Keys

1. Go to **Settings** → **API**
2. Copy these values (you'll need them later):
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `eyJhbG...`
   - **service_role key**: `eyJhbG...` (keep this secret!)

---

## Step 2: Deploy Smart Contracts to Polygon (10 minutes)

### 2.1 Get Testnet MATIC

1. Go to [Polygon Faucet](https://faucet.polygon.technology)
2. Select **Amoy Testnet**
3. Enter your wallet address
4. Request testnet MATIC
5. Wait for funds to arrive (usually instant)

### 2.2 Deploy Contracts

1. Open terminal in project root
2. Navigate to contracts directory:
   ```bash
   cd contracts
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Create `.env` file:
   ```bash
   # Create .env file
   cat > .env << EOF
   POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
   PRIVATE_KEY=your_private_key_here
   EOF
   ```
   **⚠️ Replace `your_private_key_here` with your actual private key**

5. Compile contracts:
   ```bash
   npm run compile
   ```

6. Deploy to Polygon Amoy:
   ```bash
   npm run deploy:amoy
   ```

7. **IMPORTANT**: Save the output! You'll see something like:
   ```
   === Deployment Summary ===
   ProductRegistry: 0x1234...abcd
   BatchRegistry: 0x5678...efgh
   VerificationLogger: 0x9abc...ijkl
   
   === Save these addresses in your .env file ===
   CONTRACT_ADDRESSES=ProductRegistry:0x1234...,BatchRegistry:0x5678...,VerificationLogger:0x9abc...
   ```

### 2.3 Verify on Block Explorer

1. Go to [Polygon Amoy Explorer](https://amoy.polygonscan.com)
2. Search for your contract addresses
3. Verify they deployed successfully

---

## Step 3: Set Up IPFS (5 minutes)

### Option A: Using Pinata (Recommended)

1. Go to [pinata.cloud](https://pinata.cloud)
2. Sign up for free account
3. Go to **API Keys** in dashboard
4. Click "New Key"
5. Grant permissions:
   - `pinFileToIPFS`
   - `pinJSONToIPFS`
   - `unpin`
6. Click "Create Key"
7. **Save**:
   - `API Key`: `xxxxxxxxxxxxx`
   - `API Secret`: `xxxxxxxxxxxxx`

### Option B: Using Web3.Storage

1. Go to [web3.storage](https://web3.storage)
2. Sign up for free account
3. Go to **Account** → **API Tokens**
4. Click "Create API Token"
5. Copy the token (starts with `eyJ...`)

---

## Step 4: Push Code to GitHub (5 minutes)

### 4.1 Create GitHub Repository

1. Go to [github.com](https://github.com)
2. Click "+" → "New repository"
3. Name it: `anti-counterfeit-fmcg`
4. Set to **Private** (recommended)
5. Click "Create repository"

### 4.2 Push Your Code

1. In your project root, initialize git (if not already):
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```

2. Add GitHub remote:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/anti-counterfeit-fmcg.git
   git branch -M main
   git push -u origin main
   ```

---

## Step 5: Deploy Manufacturer Portal to Vercel (10 minutes)

### 5.1 Import Project

1. Go to [vercel.com](https://vercel.com)
2. Sign in with GitHub
3. Click "Add New" → "Project"
4. Import your GitHub repository
5. In **Configure Project**:
   - **Framework Preset**: Next.js
   - **Root Directory**: `apps/manufacturer-portal`
   - **Build Command**: `npm run build` (or leave default)
   - **Output Directory**: `.next` (or leave default)

### 5.2 Add Environment Variables

Click "Environment Variables" and add:

```env
# Database (from Supabase)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...
SUPABASE_SERVICE_ROLE_KEY=eyJhbG...

# IPFS (from Pinata or Web3.Storage)
PINATA_API_KEY=xxxxxxxxxxxxx
PINATA_SECRET_KEY=xxxxxxxxxxxxx
# OR if using Web3.Storage:
WEB3_STORAGE_TOKEN=eyJ...

# Blockchain (from Step 2)
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=your_private_key_here
CONTRACT_ADDRESSES=ProductRegistry:0x1234...,BatchRegistry:0x5678...,VerificationLogger:0x9abc...

# App URLs (update after deployment)
NEXT_PUBLIC_CONSUMER_APP_URL=https://consumer-app.vercel.app
NEXT_PUBLIC_MANUFACTURER_APP_URL=https://manufacturer-app.vercel.app
```

**⚠️ Important**: 
- Replace all placeholder values with real values
- Click "Save" after adding each variable
- For `CONTRACT_ADDRESSES`, use the format from deployment output

### 5.3 Deploy

1. Click "Deploy"
2. Wait for build to complete (~2-5 minutes)
3. Once deployed, you'll get a URL like: `https://manufacturer-app-xxxxx.vercel.app`
4. **Copy this URL** - you'll need it for next step

### 5.4 Update Environment Variables

1. Go back to **Settings** → **Environment Variables**
2. Update `NEXT_PUBLIC_MANUFACTURER_APP_URL` with your actual Vercel URL
3. Click "Redeploy" to apply changes

---

## Step 6: Deploy Consumer PWA to Vercel (10 minutes)

### 6.1 Create New Vercel Project

1. In Vercel dashboard, click "Add New" → "Project"
2. Import the **same** GitHub repository
3. In **Configure Project**:
   - **Framework Preset**: Next.js
   - **Root Directory**: `apps/consumer-pwa`
   - **Build Command**: `npm run build` (or leave default)
   - **Output Directory**: `.next` (or leave default)

### 6.2 Add Environment Variables

Add only one variable:

```env
# Manufacturer Portal API URL (from Step 5)
NEXT_PUBLIC_MANUFACTURER_APP_URL=https://manufacturer-app-xxxxx.vercel.app
```

### 6.3 Deploy

1. Click "Deploy"
2. Wait for build to complete
3. Once deployed, you'll get a URL like: `https://consumer-app-xxxxx.vercel.app`

### 6.4 Update PWA Icons (Optional but Recommended)

1. Create app icons (192x192 and 512x512 PNG files)
2. Name them: `icon-192x192.png` and `icon-512x512.png`
3. Place in `apps/consumer-pwa/public/`
4. Commit and push:
   ```bash
   git add apps/consumer-pwa/public/icon-*.png
   git commit -m "Add PWA icons"
   git push
   ```
5. Vercel will auto-redeploy

---

## Step 7: Update Manufacturer Portal Environment (2 minutes)

1. Go back to Manufacturer Portal project in Vercel
2. Go to **Settings** → **Environment Variables**
3. Update `NEXT_PUBLIC_CONSUMER_APP_URL` with Consumer PWA URL from Step 6
4. Click "Redeploy"

---

## Step 8: Test Everything (15 minutes)

### 8.1 Test Manufacturer Portal

1. Visit your Manufacturer Portal URL: `https://manufacturer-app-xxxxx.vercel.app`
2. Click "Register"
3. Create a manufacturer account
4. Log in
5. Create a product
6. Create a batch (this will upload to IPFS and register on blockchain)
7. Verify you see:
   - ✅ Batch created successfully
   - ✅ IPFS CID displayed
   - ✅ Blockchain transaction hash
   - ✅ QR codes generated

### 8.2 Test Consumer PWA

1. Visit Consumer PWA URL: `https://consumer-app-xxxxx.vercel.app`
2. On mobile device (or mobile view in browser):
   - Click "Start Scanning"
   - Grant camera permission
   - Scan a QR code from Step 8.1
3. Verify you see:
   - ✅ Authentic product confirmation
   - ✅ Product details displayed
   - ✅ Blockchain verification status

### 8.3 Verify Blockchain Transaction

1. Copy transaction hash from batch creation
2. Go to [Polygon Amoy Explorer](https://amoy.polygonscan.com)
3. Search for the transaction hash
4. Verify it's confirmed

### 8.4 Verify IPFS Upload

1. Copy IPFS CID from batch creation
2. Visit: `https://ipfs.io/ipfs/YOUR_CID`
3. Verify metadata is displayed

---

## Step 9: Set Up Custom Domains (Optional but Recommended)

### 9.1 For Manufacturer Portal

1. In Vercel, go to Manufacturer Portal project
2. Click **Settings** → **Domains**
3. Add your domain: `manufacturer.yourdomain.com`
4. Follow DNS configuration instructions
5. Wait for DNS propagation (~5-10 minutes)

### 9.2 For Consumer PWA

1. In Vercel, go to Consumer PWA project
2. Click **Settings** → **Domains**
3. Add your domain: `verify.yourdomain.com` (or any subdomain)
4. Follow DNS configuration instructions
5. Wait for DNS propagation

### 9.3 Update Environment Variables

After domains are set up, update:
- `NEXT_PUBLIC_MANUFACTURER_APP_URL` → Your manufacturer domain
- `NEXT_PUBLIC_CONSUMER_APP_URL` → Your consumer domain

Then redeploy both projects.

---

## Step 10: Monitor and Maintain

### 10.1 Set Up Monitoring

1. **Vercel Analytics** (free tier available)
   - Go to project → Analytics
   - Enable analytics

2. **Supabase Monitoring**
   - Check database usage in Supabase dashboard
   - Monitor API calls

3. **Blockchain Monitoring**
   - Monitor contract interactions on Polygon Explorer
   - Track gas usage

### 10.2 Security Checklist

- [ ] Never commit `.env` files to GitHub
- [ ] Use environment variables for all secrets
- [ ] Enable Vercel authentication (if needed)
- [ ] Set up rate limiting
- [ ] Monitor for suspicious activity

### 10.3 Maintenance Tasks

**Weekly:**
- Monitor scan logs for suspicious patterns
- Check database storage usage
- Review error logs in Vercel

**Monthly:**
- Update dependencies
- Review security patches
- Check IPFS storage usage
- Monitor blockchain gas costs

---

## Troubleshooting

### Issue: Build Fails on Vercel

**Solution:**
- Check build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`
- Verify environment variables are set correctly

### Issue: IPFS Upload Fails

**Solution:**
- Verify API keys are correct
- Check Pinata/Web3.Storage account limits
- Ensure network connectivity

### Issue: Blockchain Transactions Fail

**Solution:**
- Verify you have testnet MATIC in wallet
- Check RPC URL is correct
- Ensure contract addresses are correct
- Verify private key is valid

### Issue: QR Scanner Not Working

**Solution:**
- Ensure HTTPS is enabled (required for camera)
- Check browser permissions
- Test on real mobile device
- Verify camera API is supported

### Issue: Database Connection Errors

**Solution:**
- Verify Supabase URL and keys
- Check database is accessible
- Ensure schema is deployed correctly
- Check Supabase project status

---

## Quick Deployment Checklist

Use this checklist to ensure everything is deployed:

- [ ] Supabase project created and schema deployed
- [ ] Smart contracts deployed to Polygon Amoy
- [ ] Contract addresses saved
- [ ] IPFS service configured (Pinata/Web3.Storage)
- [ ] Code pushed to GitHub
- [ ] Manufacturer Portal deployed to Vercel
- [ ] Consumer PWA deployed to Vercel
- [ ] Environment variables configured in both projects
- [ ] Manufacturer Portal tested (register, login, create batch)
- [ ] Consumer PWA tested (scan QR code)
- [ ] Blockchain transactions verified
- [ ] IPFS uploads verified
- [ ] Custom domains configured (optional)

---

## Estimated Costs (Free Tier)

All services offer free tiers that should work for initial deployment:

- **Supabase**: Free tier (500MB database, 2GB bandwidth)
- **Vercel**: Free tier (unlimited deployments, 100GB bandwidth)
- **Pinata**: Free tier (1GB storage, unlimited requests)
- **Web3.Storage**: Free tier (5GB storage)
- **Polygon Amoy**: Free (testnet, no cost)

**Total Cost: $0/month** (for small-scale deployment)

---

## Next Steps After Deployment

1. **Create Your First Product**
   - Log into manufacturer portal
   - Add products to catalog

2. **Generate QR Codes**
   - Create batches for your products
   - Download QR codes
   - Print them on packaging

3. **Test with Real Users**
   - Share Consumer PWA link
   - Have users scan QR codes
   - Monitor verification results

4. **Set Up Analytics**
   - Track scan counts
   - Monitor suspicious activity
   - Review batch analytics

5. **Scale Up**
   - Upgrade to paid plans if needed
   - Add more products and batches
   - Expand to mainnet (when ready)

---

## Support Resources

- **Vercel Docs**: https://vercel.com/docs
- **Supabase Docs**: https://supabase.com/docs
- **Polygon Docs**: https://docs.polygon.technology
- **IPFS Docs**: https://docs.ipfs.tech

---

## 🎉 You're Live!

Your anti-counterfeit system is now live and ready to use!

**Manufacturer Portal**: `https://manufacturer-app-xxxxx.vercel.app`
**Consumer PWA**: `https://consumer-app-xxxxx.vercel.app`

Start creating products, generating QR codes, and verifying authenticity!

