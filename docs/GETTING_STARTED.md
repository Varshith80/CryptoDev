# Getting Started

## Quick Start Guide

This guide will help you set up and run the Anti-Counterfeit FMCG System locally.

## Prerequisites

1. **Node.js** 18+ installed
2. **npm** or **yarn** package manager
3. **Git** for version control
4. **Supabase** account (free tier works)
5. **Pinata** account OR **Web3.Storage** account (for IPFS)
6. **Polygon** testnet wallet with test MATIC

## Step 1: Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd CryptoDev

# Install root dependencies
npm install

# Install all workspace dependencies
npm run install:all
```

## Step 2: Set Up Database

1. Create a new project on [Supabase](https://supabase.com)
2. Go to SQL Editor
3. Copy the contents of `database/schema.sql`
4. Execute the SQL script
5. Note your Supabase URL and anon key from Settings > API

## Step 3: Set Up IPFS

### Option A: Pinata

1. Sign up at [Pinata](https://pinata.cloud)
2. Create API keys in Account Settings
3. Save your API Key and Secret Key

### Option B: Web3.Storage

1. Sign up at [Web3.Storage](https://web3.storage)
2. Create an API token
3. Save your token

## Step 4: Deploy Smart Contracts

```bash
cd contracts

# Create .env file
cat > .env << EOF
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=your_private_key_here
EOF

# Install dependencies
npm install

# Compile contracts
npm run compile

# Deploy to Polygon Amoy testnet
npm run deploy:amoy
```

**Save the contract addresses** from the deployment output.

## Step 5: Configure Environment Variables

### Manufacturer Portal

Create `apps/manufacturer-portal/.env.local`:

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

# App URLs
NEXT_PUBLIC_CONSUMER_APP_URL=http://localhost:3001
NEXT_PUBLIC_MANUFACTURER_APP_URL=http://localhost:3000
```

### Consumer PWA

Create `apps/consumer-pwa/.env.local`:

```env
# Manufacturer Portal API URL
NEXT_PUBLIC_MANUFACTURER_APP_URL=http://localhost:3000
```

## Step 6: Run Development Servers

### Terminal 1: Manufacturer Portal

```bash
npm run dev:manufacturer
```

Portal will be available at `http://localhost:3000`

### Terminal 2: Consumer PWA

```bash
npm run dev:consumer
```

PWA will be available at `http://localhost:3001`

## Step 7: Test the System

1. **Register Manufacturer**
   - Go to `http://localhost:3000/register`
   - Create a manufacturer account
   - Log in

2. **Create Product**
   - Navigate to Products page
   - Click "Add Product"
   - Fill in product details
   - Save

3. **Create Batch**
   - Navigate to Batches page
   - Click "Create Batch"
   - Select product, enter batch details
   - Submit (this will upload to IPFS, register on blockchain, and generate QR codes)

4. **Test QR Scanning**
   - Open `http://localhost:3001` on your phone
   - Use the QR code generated from the batch
   - Scan and verify authenticity

## Troubleshooting

### Contracts Won't Deploy

- Ensure you have testnet MATIC in your wallet
- Get testnet MATIC from [Polygon Faucet](https://faucet.polygon.technology)
- Verify RPC URL is correct

### IPFS Upload Fails

- Check your Pinata/Web3.Storage API keys
- Ensure keys have proper permissions
- Try using a different IPFS service

### Database Connection Issues

- Verify Supabase URL and keys
- Check if database is accessible
- Ensure schema.sql has been executed

### QR Scanner Not Working

- Grant camera permissions in browser
- Use HTTPS or localhost (required for camera access)
- Try a different browser (Chrome/Safari recommended)

## Next Steps

- Read [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment
- Check [ARCHITECTURE.md](./ARCHITECTURE.md) for system design
- Review [API.md](./API.md) for API documentation

## Support

For issues and questions:
- Check the documentation in `docs/` folder
- Review error messages in browser console
- Check server logs in terminal

