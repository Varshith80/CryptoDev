# Deployment Guide

## Prerequisites

1. **Supabase Account**: Create a project at https://supabase.com
2. **Pinata Account**: Get API keys from https://pinata.cloud (or use Web3.Storage)
3. **Polygon Wallet**: Get testnet MATIC from https://faucet.polygon.technology
4. **Vercel Account**: For hosting (or your preferred platform)

## Step 1: Set Up Database

1. Create a new Supabase project
2. Run the SQL schema from `database/schema.sql` in the Supabase SQL Editor
3. Note your Supabase URL and anon key from Settings > API

## Step 2: Deploy Smart Contracts

1. Navigate to `contracts/` directory
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file:
   ```env
   POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
   PRIVATE_KEY=your_private_key_here
   ```

4. Compile contracts:
   ```bash
   npm run compile
   ```

5. Deploy to Polygon Amoy testnet:
   ```bash
   npm run deploy:amoy
   ```

6. Save the contract addresses from the deployment output

## Step 3: Configure Environment Variables

### Manufacturer Portal

Create `.env.local` in `apps/manufacturer-portal/`:

```env
# Database
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# IPFS
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET_KEY=your_pinata_secret_key
# OR
WEB3_STORAGE_TOKEN=your_web3_storage_token

# Blockchain
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=your_deployer_private_key
CONTRACT_ADDRESSES=ProductRegistry:0x...,BatchRegistry:0x...,VerificationLogger:0x...

# App URLs (update with your production URLs)
NEXT_PUBLIC_CONSUMER_APP_URL=https://consumer-app.vercel.app
NEXT_PUBLIC_MANUFACTURER_APP_URL=https://manufacturer-app.vercel.app
```

### Consumer PWA

Create `.env.local` in `apps/consumer-pwa/`:

```env
# Manufacturer Portal API URL
NEXT_PUBLIC_MANUFACTURER_APP_URL=https://manufacturer-app.vercel.app
```

## Step 4: Deploy to Vercel

### Manufacturer Portal

1. Push your code to GitHub
2. Import project in Vercel
3. Set root directory to `apps/manufacturer-portal`
4. Add environment variables
5. Deploy

### Consumer PWA

1. Import project in Vercel (separate project)
2. Set root directory to `apps/consumer-pwa`
3. Add environment variables
4. Deploy

## Step 5: Update PWA Icons

1. Generate icons (192x192 and 512x512) for the consumer PWA
2. Place them in `apps/consumer-pwa/public/`:
   - `icon-192x192.png`
   - `icon-512x512.png`

## Step 6: Testing

1. Register a manufacturer account
2. Create a product
3. Create a batch with QR codes
4. Test QR scanning on mobile device
5. Verify blockchain transactions on Polygon Amoy explorer

## Troubleshooting

- **Contract deployment fails**: Ensure you have testnet MATIC in your wallet
- **IPFS upload fails**: Check Pinata/Web3.Storage API keys
- **QR codes not scanning**: Ensure camera permissions are granted
- **PWA not installing**: Check manifest.json and service worker configuration

## Production Checklist

- [ ] Update contract addresses in environment variables
- [ ] Update app URLs in environment variables
- [ ] Test on real devices
- [ ] Set up monitoring (Sentry, etc.)
- [ ] Configure custom domains
- [ ] Enable HTTPS
- [ ] Set up analytics
- [ ] Test offline functionality

