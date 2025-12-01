# Deployment Checklist - Make It Live!

Use this checklist to track your deployment progress.

## Pre-Deployment Setup

### 1. Supabase Database Setup
- [ ] Create Supabase account
- [ ] Create new project
- [ ] Run `database/schema.sql` in SQL Editor
- [ ] Copy Supabase URL
- [ ] Copy Supabase anon key
- [ ] Copy Supabase service_role key

**Status**: ⬜ Not Started | 🟡 In Progress | ✅ Complete

**Notes**:
```
Supabase URL: _____________________________
Anon Key: _____________________________
Service Role Key: _____________________________
```

---

### 2. IPFS Service Setup
- [ ] Choose service (Pinata or Web3.Storage)
- [ ] Create account
- [ ] Get API keys/token
- [ ] Test upload (optional)

**Status**: ⬜ Not Started | 🟡 In Progress | ✅ Complete

**Notes**:
```
Service: [ ] Pinata [ ] Web3.Storage
API Key/Token: _____________________________
Secret Key (if Pinata): _____________________________
```

---

### 3. Blockchain Setup
- [ ] Create Polygon wallet
- [ ] Get testnet MATIC from faucet
- [ ] Get wallet private key
- [ ] Deploy smart contracts
- [ ] Save contract addresses

**Status**: ⬜ Not Started | 🟡 In Progress | ✅ Complete

**Notes**:
```
Wallet Address: _____________________________
ProductRegistry: _____________________________
BatchRegistry: _____________________________
VerificationLogger: _____________________________
```

---

## Deployment Steps

### 4. Smart Contract Deployment
- [ ] Install contract dependencies (`cd contracts && npm install`)
- [ ] Configure `contracts/.env` with PRIVATE_KEY
- [ ] Compile contracts (`npm run compile`)
- [ ] Deploy to Polygon Amoy (`npm run deploy:amoy`)
- [ ] Verify contracts on Polygon Explorer
- [ ] Save contract addresses in format: `ProductRegistry:0x...,BatchRegistry:0x...,VerificationLogger:0x...`

**Status**: ⬜ Not Started | 🟡 In Progress | ✅ Complete

**Transaction Hashes**:
```
ProductRegistry TX: _____________________________
BatchRegistry TX: _____________________________
VerificationLogger TX: _____________________________
```

---

### 5. GitHub Setup
- [ ] Create GitHub repository
- [ ] Initialize git in project
- [ ] Commit all files
- [ ] Push to GitHub
- [ ] Verify repository is accessible

**Status**: ⬜ Not Started | 🟡 In Progress | ✅ Complete

**Repository URL**: _____________________________

---

### 6. Manufacturer Portal Deployment
- [ ] Create Vercel account
- [ ] Import GitHub repository
- [ ] Set root directory to `apps/manufacturer-portal`
- [ ] Add all environment variables
- [ ] Deploy
- [ ] Copy deployment URL

**Status**: ⬜ Not Started | 🟡 In Progress | ✅ Complete

**Environment Variables Added**:
- [ ] NEXT_PUBLIC_SUPABASE_URL
- [ ] NEXT_PUBLIC_SUPABASE_ANON_KEY
- [ ] SUPABASE_SERVICE_ROLE_KEY
- [ ] PINATA_API_KEY (or WEB3_STORAGE_TOKEN)
- [ ] PINATA_SECRET_KEY (if using Pinata)
- [ ] POLYGON_RPC_URL
- [ ] PRIVATE_KEY
- [ ] CONTRACT_ADDRESSES
- [ ] NEXT_PUBLIC_CONSUMER_APP_URL (update later)
- [ ] NEXT_PUBLIC_MANUFACTURER_APP_URL (update later)

**Deployment URL**: _____________________________

---

### 7. Consumer PWA Deployment
- [ ] Create new Vercel project
- [ ] Import same GitHub repository
- [ ] Set root directory to `apps/consumer-pwa`
- [ ] Add NEXT_PUBLIC_MANUFACTURER_APP_URL
- [ ] Deploy
- [ ] Copy deployment URL

**Status**: ⬜ Not Started | 🟡 In Progress | ✅ Complete

**Deployment URL**: _____________________________

---

### 8. Update Environment Variables
- [ ] Update NEXT_PUBLIC_MANUFACTURER_APP_URL in Manufacturer Portal
- [ ] Update NEXT_PUBLIC_CONSUMER_APP_URL in Manufacturer Portal
- [ ] Redeploy both projects

**Status**: ⬜ Not Started | 🟡 In Progress | ✅ Complete

---

## Testing

### 9. Test Manufacturer Portal
- [ ] Visit manufacturer portal URL
- [ ] Register new manufacturer account
- [ ] Log in successfully
- [ ] Create a product
- [ ] Create a batch
- [ ] Verify IPFS CID is generated
- [ ] Verify blockchain transaction hash is shown
- [ ] Verify QR codes are generated
- [ ] Download QR codes

**Status**: ⬜ Not Started | 🟡 In Progress | ✅ Complete

**Test Results**:
```
Registration: [ ] Success [ ] Failed
Login: [ ] Success [ ] Failed
Product Creation: [ ] Success [ ] Failed
Batch Creation: [ ] Success [ ] Failed
QR Code Generation: [ ] Success [ ] Failed
```

---

### 10. Test Consumer PWA
- [ ] Visit consumer PWA URL on mobile device
- [ ] Grant camera permission
- [ ] Scan QR code from Step 9
- [ ] Verify authentication result displayed
- [ ] Verify product details shown
- [ ] Test offline functionality

**Status**: ⬜ Not Started | 🟡 In Progress | ✅ Complete

**Test Results**:
```
QR Scanner: [ ] Works [ ] Failed
Verification: [ ] Works [ ] Failed
Product Details: [ ] Shown [ ] Missing
Offline Support: [ ] Works [ ] Failed
```

---

### 11. Verify Blockchain & IPFS
- [ ] Verify blockchain transaction on Polygon Explorer
- [ ] Verify IPFS CID resolves (visit ipfs.io/ipfs/CID)
- [ ] Verify metadata is correct
- [ ] Test multiple scans

**Status**: ⬜ Not Started | 🟡 In Progress | ✅ Complete

**Verification Results**:
```
Blockchain TX: [ ] Verified [ ] Failed
IPFS CID: [ ] Resolves [ ] Failed
Metadata: [ ] Correct [ ] Incorrect
```

---

## Post-Deployment

### 12. Custom Domains (Optional)
- [ ] Purchase domain (if not owned)
- [ ] Configure DNS for manufacturer portal
- [ ] Configure DNS for consumer PWA
- [ ] Update environment variables
- [ ] Verify SSL certificates

**Status**: ⬜ Not Started | 🟡 In Progress | ✅ Complete

**Domains**:
```
Manufacturer: _____________________________
Consumer: _____________________________
```

---

### 13. Monitoring Setup
- [ ] Enable Vercel Analytics
- [ ] Set up Supabase monitoring
- [ ] Configure error tracking (optional)
- [ ] Set up uptime monitoring (optional)

**Status**: ⬜ Not Started | 🟡 In Progress | ✅ Complete

---

### 14. Security Checklist
- [ ] Verify no secrets in code
- [ ] Verify all environment variables are set
- [ ] Enable Vercel authentication (if needed)
- [ ] Review access controls
- [ ] Set up rate limiting (optional)

**Status**: ⬜ Not Started | 🟡 In Progress | ✅ Complete

---

## Final Verification

### All Systems Operational
- [ ] Manufacturer Portal accessible
- [ ] Consumer PWA accessible
- [ ] Smart contracts deployed and verified
- [ ] Database connected and working
- [ ] IPFS uploads working
- [ ] Blockchain transactions working
- [ ] QR scanning working
- [ ] Analytics tracking working

**Overall Status**: ⬜ Not Started | 🟡 In Progress | ✅ Complete

---

## Deployment Summary

**Deployment Date**: _____________________________

**Manufacturer Portal URL**: _____________________________

**Consumer PWA URL**: _____________________________

**Polygon Explorer**: _____________________________

**Key Issues Encountered**:
```
1. _____________________________
2. _____________________________
3. _____________________________
```

**Notes**:
```
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________
```

---

## Next Steps After Deployment

- [ ] Create first production product
- [ ] Generate QR codes for real products
- [ ] Test with real users
- [ ] Monitor analytics
- [ ] Plan scaling strategy

---

## Quick Links

- **Manufacturer Portal**: [Your URL]
- **Consumer PWA**: [Your URL]
- **Supabase Dashboard**: [Your URL]
- **Vercel Dashboard**: [Your URL]
- **Polygon Explorer**: https://amoy.polygonscan.com

---

**🎉 Deployment Status**: ⬜ Pending | 🟡 In Progress | ✅ Complete

**Last Updated**: _____________________________

