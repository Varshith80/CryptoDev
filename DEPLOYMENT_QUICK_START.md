# 🚀 Quick Start: Make It Live!

## The Fastest Way to Deploy

Follow these steps to get your anti-counterfeit system live in **30 minutes**:

---

## ⚡ Quick Deployment Steps

### 1️⃣ Set Up Database (5 min)

1. Go to [supabase.com](https://supabase.com) → New Project
2. Copy `database/schema.sql` → Paste in SQL Editor → Run
3. Copy your URL and keys from Settings → API

**Save these:**
```
✅ Supabase URL: https://xxxxx.supabase.co
✅ Anon Key: eyJhbG...
✅ Service Role Key: eyJhbG...
```

---

### 2️⃣ Deploy Smart Contracts (5 min)

1. Get testnet MATIC: [Polygon Faucet](https://faucet.polygon.technology) → Amoy Testnet
2. Open terminal:
   ```bash
   cd contracts
   npm install
   ```
3. Create `contracts/.env`:
   ```env
   POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
   PRIVATE_KEY=your_private_key_here
   ```
4. Deploy:
   ```bash
   npm run compile
   npm run deploy:amoy
   ```
5. **IMPORTANT**: Save the contract addresses!

**Save these:**
```
✅ ProductRegistry: 0x...
✅ BatchRegistry: 0x...
✅ VerificationLogger: 0x...
```

---

### 3️⃣ Set Up IPFS (2 min)

**Option A: Pinata** (recommended)
1. Go to [pinata.cloud](https://pinata.cloud) → Sign up
2. API Keys → New Key
3. Save: `API Key` and `Secret Key`

**Option B: Web3.Storage**
1. Go to [web3.storage](https://web3.storage) → Sign up
2. API Tokens → Create Token
3. Save: `Token`

---

### 4️⃣ Push to GitHub (3 min)

1. Create repo on GitHub
2. In your project:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

---

### 5️⃣ Deploy Manufacturer Portal (5 min)

1. Go to [vercel.com](https://vercel.com) → Import Project
2. Connect GitHub → Select your repo
3. Configure:
   - **Root Directory**: `apps/manufacturer-portal`
   - **Framework**: Next.js (auto-detected)
4. Add Environment Variables:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   PINATA_API_KEY=your_pinata_key
   PINATA_SECRET_KEY=your_pinata_secret
   POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
   PRIVATE_KEY=your_private_key
   CONTRACT_ADDRESSES=ProductRegistry:0x...,BatchRegistry:0x...,VerificationLogger:0x...
   NEXT_PUBLIC_CONSUMER_APP_URL=https://consumer-app.vercel.app
   NEXT_PUBLIC_MANUFACTURER_APP_URL=https://manufacturer-app.vercel.app
   ```
5. Click **Deploy** → Wait (~2 min)
6. **Copy your URL**: `https://manufacturer-app-xxxxx.vercel.app`

---

### 6️⃣ Deploy Consumer PWA (5 min)

1. In Vercel → Add New Project → Same repo
2. Configure:
   - **Root Directory**: `apps/consumer-pwa`
3. Add Environment Variable:
   ```env
   NEXT_PUBLIC_MANUFACTURER_APP_URL=https://manufacturer-app-xxxxx.vercel.app
   ```
4. Click **Deploy** → Wait (~2 min)
5. **Copy your URL**: `https://consumer-app-xxxxx.vercel.app`

---

### 7️⃣ Update URLs (2 min)

1. Go to Manufacturer Portal project in Vercel
2. Settings → Environment Variables
3. Update:
   - `NEXT_PUBLIC_CONSUMER_APP_URL` → Your Consumer PWA URL
   - `NEXT_PUBLIC_MANUFACTURER_APP_URL` → Your Manufacturer Portal URL
4. Click **Redeploy**

---

### 8️⃣ Test Everything (3 min)

1. **Test Manufacturer Portal**:
   - Visit: `https://manufacturer-app-xxxxx.vercel.app`
   - Register account
   - Create product
   - Create batch
   - Verify QR codes generated ✅

2. **Test Consumer PWA**:
   - Visit: `https://consumer-app-xxxxx.vercel.app` on mobile
   - Scan QR code
   - Verify authentication result ✅

---

## 🎉 You're Live!

Your system is now deployed and ready to use!

**Manufacturer Portal**: `https://manufacturer-app-xxxxx.vercel.app`
**Consumer PWA**: `https://consumer-app-xxxxx.vercel.app`

---

## 📚 Need More Help?

- **Detailed Guide**: See `docs/MAKE_IT_LIVE.md`
- **Deployment Checklist**: See `docs/DEPLOYMENT_CHECKLIST.md`
- **Architecture**: See `docs/ARCHITECTURE.md`
- **API Docs**: See `docs/API.md`

---

## 🔧 Quick Troubleshooting

**Build fails?**
- Check all environment variables are set
- Verify Supabase URL and keys are correct

**Contracts won't deploy?**
- Ensure you have testnet MATIC
- Check private key is correct

**QR scanner not working?**
- Must use HTTPS (Vercel provides this)
- Grant camera permission in browser

**Database errors?**
- Verify schema is deployed
- Check Supabase URL and keys

---

## 💰 Cost Estimate

All free tier:
- **Supabase**: Free (500MB database)
- **Vercel**: Free (unlimited deployments)
- **Pinata/Web3.Storage**: Free tier
- **Polygon Amoy**: Free (testnet)

**Total: $0/month** 🎉

---

## ✅ Deployment Checklist

Use this to track progress:

- [ ] Supabase project created
- [ ] Database schema deployed
- [ ] Smart contracts deployed
- [ ] IPFS service configured
- [ ] Code pushed to GitHub
- [ ] Manufacturer Portal deployed
- [ ] Consumer PWA deployed
- [ ] URLs updated
- [ ] Tested successfully

**All checked?** 🎉 You're live!

