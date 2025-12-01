# System Architecture

## Overview

The Anti-Counterfeit FMCG System is a complete, production-grade solution for preventing fake products using blockchain and IPFS. It consists of three main components:

1. **Manufacturer Portal** - Admin dashboard for product and batch management
2. **Consumer PWA** - Mobile-first QR scanner for product verification
3. **Blockchain Infrastructure** - Smart contracts on Polygon testnet

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    CONSUMER DEVICE                          │
│  ┌─────────────────────────────────────────────────────┐   │
│  │         Consumer PWA (Mobile Web App)               │   │
│  │  - QR Scanner (html5-qrcode)                        │   │
│  │  - Verification UI                                   │   │
│  │  - Offline Support (PWA)                            │   │
│  └──────────────┬──────────────────────────────────────┘   │
└─────────────────┼──────────────────────────────────────────┘
                  │ HTTPS
                  ▼
┌─────────────────────────────────────────────────────────────┐
│              MANUFACTURER PORTAL                            │
│  ┌─────────────────────────────────────────────────────┐   │
│  │         Next.js 14 App (Server + Client)            │   │
│  │  - Dashboard with Analytics                         │   │
│  │  - Product Management                               │   │
│  │  - Batch Creation                                   │   │
│  │  - QR Code Generation                               │   │
│  └──────────────┬──────────────────────────────────────┘   │
└─────────────────┼──────────────────────────────────────────┘
                  │
        ┌─────────┼─────────┐
        │         │         │
        ▼         ▼         ▼
┌──────────┐ ┌──────────┐ ┌──────────────┐
│ Supabase │ │   IPFS   │ │   Polygon    │
│ (Postgres│ │  (Pinata │ │   Amoy       │
│ Database)│ │ /Web3.   │ │  Testnet     │
│          │ │ Storage) │ │              │
│          │ │          │ │ Smart        │
│ - Products│ │ - Batch │ │ Contracts:   │
│ - Batches│ │ Metadata │ │ - Product    │
│ - QR     │ │          │ │   Registry   │
│   Codes  │ │          │ │ - Batch      │
│ - Scan   │ │          │ │   Registry   │
│   Logs   │ │          │ │ - Verification│
│          │ │          │ │   Logger     │
└──────────┘ └──────────┘ └──────────────┘
```

## Data Flow

### Batch Creation Flow

```
1. Manufacturer logs in → Manufacturer Portal
2. Creates product → Stored in Supabase
3. Creates batch → 
   ├─> Uploads metadata to IPFS → Returns CID
   ├─> Registers on blockchain → Returns TX hash
   ├─> Stores in Supabase → Batch record
   └─> Generates QR codes → One per item
4. QR codes stored in database with unique IDs
```

### Product Verification Flow

```
1. Consumer scans QR code → Consumer PWA
2. Extracts QR ID from URL → /verify/{qrId}
3. API call to /api/verify →
   ├─> Fetch QR code from Supabase
   ├─> Get batch details
   ├─> Fetch metadata from IPFS (using CID)
   ├─> Verify on blockchain (check batch exists & active)
   ├─> Check for suspicious activity (scan frequency)
   └─> Log scan event
4. Return verification result →
   ├─> Authentic ✓
   ├─> Suspicious ⚠
   └─> Counterfeit ✗
5. Display result to consumer
```

## System Components

### 1. Manufacturer Portal

**Tech Stack:**
- Next.js 14 (App Router)
- TypeScript
- TailwindCSS + Shadcn UI
- Supabase Auth
- Recharts (Analytics)

**Key Features:**
- User authentication (Supabase Auth)
- Product catalog management
- Batch creation with IPFS upload
- Blockchain registration
- QR code generation
- Analytics dashboard
- Suspicious scan alerts

**Pages:**
- `/login` - Authentication
- `/register` - Registration
- `/dashboard` - Analytics overview
- `/products` - Product list
- `/products/new` - Create product
- `/batches` - Batch list
- `/batches/new` - Create batch
- `/batches/[id]` - Batch details

**API Routes:**
- `POST /api/batches/create` - Create batch, upload to IPFS, register on blockchain
- `GET /api/verify` - Verify product authenticity
- `POST /api/scan-log` - Log scan events

### 2. Consumer PWA

**Tech Stack:**
- Next.js 14 (App Router)
- TypeScript
- TailwindCSS
- HTML5-QRCode (QR scanner)
- Next-PWA (Progressive Web App)

**Key Features:**
- Mobile-first design
- Camera-based QR scanning
- Offline support (PWA)
- Real-time verification
- Product metadata display
- Batch history timeline

**Pages:**
- `/` - QR scanner home
- `/verify/[qrId]` - Verification result
- `/offline` - Offline fallback page

**PWA Features:**
- Installable on mobile devices
- Service worker for offline support
- Web manifest for app-like experience
- Cache strategies for performance

### 3. Blockchain Infrastructure

**Smart Contracts (Solidity 0.8.20):**

1. **ProductRegistry.sol**
   - Stores product information
   - Links to IPFS metadata
   - UUPS upgradeable
   - Functions: `registerProduct`, `getProduct`, `isProductActive`

2. **BatchRegistry.sol**
   - Stores batch information
   - Hash-based verification
   - Links to IPFS metadata
   - Functions: `registerBatch`, `getBatchDetails`, `verifyBatchHash`

3. **VerificationLogger.sol**
   - Logs all verification scans
   - Detects suspicious activity
   - Free to use (no payment required)
   - Functions: `logVerification`, `isSuspicious`

**Network:**
- Polygon Amoy Testnet
- Ethers.js v6 for interactions
- Server-side signing (no wallet needed for consumers)

### 4. Storage Solutions

**IPFS (InterPlanetary File System):**
- Decentralized metadata storage
- Immutable and tamper-proof
- Supports Pinata or Web3.Storage
- Stores batch metadata, product info, risk hashes

**Supabase (PostgreSQL):**
- Relational database
- Stores non-sensitive data
- Products, batches, QR codes
- Scan logs and analytics
- Row-level security enabled

## Security Features

1. **Blockchain Immutability**
   - Product data stored on-chain
   - Cannot be altered after registration

2. **IPFS Decentralization**
   - Metadata distributed across nodes
   - CID-based verification

3. **Hash Verification**
   - Batch hash stored on-chain
   - Verified on each scan

4. **Suspicious Activity Detection**
   - Tracks scan frequency
   - Flags excessive scans
   - IP and device tracking

5. **No Payment Required**
   - Free scanning for consumers
   - No crypto wallet needed
   - Server-side transactions

## Scalability Considerations

1. **Async Processing**
   - Background job queue for blockchain transactions
   - IPFS uploads handled asynchronously

2. **Caching**
   - IPFS metadata cached
   - Blockchain reads cached
   - Database queries optimized

3. **Horizontal Scaling**
   - Stateless API routes
   - Database connection pooling
   - CDN for static assets

4. **Rate Limiting**
   - Scan frequency limits
   - API rate limiting
   - Suspicious activity throttling

## Sequence Diagrams

### QR Scan → Verification Sequence

```
Consumer      Consumer PWA    API Route    Supabase    IPFS    Blockchain
   │                │             │            │         │          │
   │  Scan QR       │             │            │         │          │
   │───────────────>│             │            │         │          │
   │                │             │            │         │          │
   │                │  GET /api/  │            │         │          │
   │                │  verify     │            │         │          │
   │                │────────────>│            │         │          │
   │                │             │            │         │          │
   │                │             │  Query QR  │         │          │
   │                │             │───────────>│         │          │
   │                │             │<───────────│         │          │
   │                │             │            │         │          │
   │                │             │  Fetch     │         │          │
   │                │             │  Metadata  │         │          │
   │                │             │─────────────────────>│          │
   │                │             │<─────────────────────│          │
   │                │             │            │         │          │
   │                │             │  Verify    │         │          │
   │                │             │  Batch     │         │          │
   │                │             │────────────────────────────────>│
   │                │             │<────────────────────────────────│
   │                │             │            │         │          │
   │                │             │  Log Scan  │         │          │
   │                │             │───────────>│         │          │
   │                │             │<───────────│         │          │
   │                │             │            │         │          │
   │                │  Result     │            │         │          │
   │                │<────────────│            │         │          │
   │                │             │            │         │          │
   │  Display       │             │            │         │          │
   │  Result        │             │            │         │          │
   │<───────────────│             │            │         │          │
```

## Deployment Architecture

```
┌─────────────────────────────────────────────────┐
│              Vercel (Hosting)                   │
│                                                 │
│  ┌─────────────────┐  ┌─────────────────┐     │
│  │ Manufacturer    │  │ Consumer PWA    │     │
│  │ Portal          │  │                 │     │
│  │ (app.vercel.app)│  │ (pwa.vercel.app)│     │
│  └────────┬────────┘  └────────┬────────┘     │
└───────────┼─────────────────────┼──────────────┘
            │                     │
            │                     │
    ┌───────┴──────────┐          │
    │                  │          │
    ▼                  ▼          ▼
┌──────────┐    ┌──────────┐  ┌──────────┐
│ Supabase │    │   IPFS   │  │ Polygon  │
│ Cloud    │    │  Network │  │  Testnet │
└──────────┘    └──────────┘  └──────────┘
```

## Future Enhancements

1. **Multi-chain Support**
   - Ethereum mainnet
   - Other L2s (Arbitrum, Optimism)

2. **Advanced Analytics**
   - ML-based fraud detection
   - Predictive analytics
   - Supply chain tracking

3. **Mobile Apps**
   - Native iOS/Android apps
   - Better camera integration

4. **Enterprise Features**
   - Multi-tenant support
   - Custom branding
   - API access for partners

