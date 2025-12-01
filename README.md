# Anti-Counterfeit FMCG Verification System

A complete, production-grade anti-counterfeit system for FMCG companies using blockchain (Polygon), IPFS, and QR codes.

## 🏗️ Architecture

### System Components

1. **Manufacturer Portal** - Admin dashboard for product and batch management
2. **Consumer PWA** - Mobile-first QR scanner for product verification
3. **Backend APIs** - Next.js API routes with async blockchain integration
4. **Smart Contracts** - Polygon testnet contracts for immutable product registry
5. **IPFS Storage** - Decentralized metadata storage via Pinata/Web3.Storage
6. **Database** - Supabase/Postgres for relational data

### Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, TailwindCSS, Shadcn UI
- **Backend**: Next.js API Routes, Node.js
- **Blockchain**: Polygon Amoy Testnet, Ethers.js v6
- **Storage**: IPFS (Pinata/Web3.Storage)
- **Database**: Supabase (Postgres)
- **Queue**: BullMQ for async tasks
- **PWA**: Service Workers, Web Manifest

## 📁 Project Structure

```
.
├── apps/
│   ├── manufacturer-portal/    # Admin dashboard
│   └── consumer-pwa/           # Consumer QR scanner
├── contracts/                  # Smart contracts
│   ├── contracts/
│   │   ├── ProductRegistry.sol
│   │   ├── BatchRegistry.sol
│   │   └── VerificationLogger.sol
│   └── hardhat.config.js
├── packages/
│   └── shared/                 # Shared utilities
├── database/
│   └── schema.sql             # Database schema
└── docs/                      # Documentation
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- Pinata account (for IPFS)
- Polygon Amoy testnet wallet with test MATIC

### Installation

```bash
# Install all dependencies
npm run install:all

# Set up environment variables
cp .env.example .env
# Edit .env with your credentials
```

### Environment Variables

Create `.env` files in both apps with:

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

### Running Locally

```bash
# Terminal 1: Manufacturer Portal (port 3000)
npm run dev:manufacturer

# Terminal 2: Consumer PWA (port 3001)
npm run dev:consumer
```

### Deploying Smart Contracts

```bash
cd contracts
npx hardhat compile
npx hardhat deploy --network amoy
```

## 📚 Documentation

See [docs/](./docs/) for detailed documentation:
- [Architecture Diagram](./docs/architecture.md)
- [Database Schema](./docs/database.md)
- [API Documentation](./docs/api.md)
- [Deployment Guide](./docs/deployment.md)

## 🔐 Security

- QR codes contain unique identifiers, not sensitive data
- Blockchain ensures immutability of product records
- IPFS stores metadata in decentralized storage
- No crypto wallet or payment required for consumers
- Suspicious scan detection based on frequency patterns

## 📄 License

MIT

