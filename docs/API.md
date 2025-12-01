# API Documentation

## Base URLs

- **Manufacturer Portal API**: `http://localhost:3000/api` (production: `https://manufacturer-app.vercel.app/api`)
- **Consumer PWA API**: `http://localhost:3001/api` (production: `https://consumer-app.vercel.app/api`)

## Authentication

Most manufacturer portal APIs require authentication via Supabase session cookies.

## Endpoints

### POST /api/batches/create

Creates a new batch with IPFS upload, blockchain registration, and QR code generation.

**Authentication:** Required (Manufacturer session)

**Request Body:**
```json
{
  "product_id": "uuid",
  "batch_number": "BATCH-2024-001",
  "mfg_date": "2024-01-15",
  "expiry_date": "2025-01-15",
  "quantity": 1000
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "batch": {
    "id": "uuid",
    "batch_number": "BATCH-2024-001",
    "ipfs_cid": "QmXXXXX...",
    "blockchain_tx_hash": "0xXXXXX..."
  },
  "qr_codes": [
    {
      "qr_id": "abc123...",
      "qr_url": "http://consumer-app.com/verify/abc123...",
      "qr_code_base64": "data:image/png;base64,..."
    }
  ]
}
```

**Errors:**
- `400` - Missing required fields
- `401` - Unauthorized
- `404` - Product or manufacturer not found
- `500` - Internal server error

### GET /api/verify

Verifies product authenticity by checking blockchain and IPFS.

**Authentication:** Not required

**Query Parameters:**
- `qr_id` (required) - QR code identifier (32 character hex string)

**Example:**
```
GET /api/verify?qr_id=abc123def456...
```

**Response (200 OK):**
```json
{
  "is_authentic": true,
  "verification_result": "authentic",
  "blockchain_verified": true,
  "is_suspicious": false,
  "scan_count": 5,
  "metadata": {
    "product_name": "Product Name",
    "batch_number": "BATCH-2024-001",
    "mfg_date": "2024-01-15",
    "expiry_date": "2025-01-15"
  },
  "batch": {
    "id": "uuid",
    "batch_number": "BATCH-2024-001",
    "mfg_date": "2024-01-15",
    "expiry_date": "2025-01-15"
  }
}
```

**Verification Results:**
- `authentic` - Product is genuine
- `suspicious` - Multiple scans detected, needs review
- `counterfeit` - Product not found or invalid
- `error` - Verification failed

**Errors:**
- `400` - Invalid QR ID
- `200` - Returns error in response body for verification failures

### POST /api/scan-log

Logs a scan event for analytics and suspicious activity detection.

**Authentication:** Not required

**Request Body:**
```json
{
  "qr_id": "abc123...",
  "batch_id": "uuid",
  "device_id": "device123",
  "location": "India",
  "is_authentic": true,
  "verification_result": "authentic",
  "blockchain_verified": true
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "scan_log": {
    "id": "uuid",
    "qr_id": "abc123...",
    "scan_timestamp": "2024-01-15T10:00:00Z",
    "is_authentic": true,
    "verification_result": "authentic",
    "is_suspicious": false
  },
  "is_suspicious": false
}
```

**Errors:**
- `400` - Missing required fields
- `500` - Internal server error

## Rate Limiting

- Verification API: 100 requests per minute per IP
- Scan logging: 1000 requests per hour per IP
- Batch creation: 10 requests per minute per manufacturer

## Response Format

All API responses follow this format:

**Success:**
```json
{
  "success": true,
  "data": {...}
}
```

**Error:**
```json
{
  "error": "Error message",
  "details": "Additional error details"
}
```

## Status Codes

- `200` - Success
- `400` - Bad Request (invalid input)
- `401` - Unauthorized (authentication required)
- `404` - Not Found (resource not found)
- `500` - Internal Server Error

## Examples

### Create Batch (cURL)

```bash
curl -X POST http://localhost:3000/api/batches/create \
  -H "Content-Type: application/json" \
  -H "Cookie: sb-auth-token=..." \
  -d '{
    "product_id": "uuid",
    "batch_number": "BATCH-2024-001",
    "mfg_date": "2024-01-15",
    "expiry_date": "2025-01-15",
    "quantity": 1000
  }'
```

### Verify Product (cURL)

```bash
curl "http://localhost:3001/api/verify?qr_id=abc123def456..."
```

### Log Scan (cURL)

```bash
curl -X POST http://localhost:3000/api/scan-log \
  -H "Content-Type: application/json" \
  -d '{
    "qr_id": "abc123...",
    "batch_id": "uuid",
    "is_authentic": true,
    "verification_result": "authentic"
  }'
```

