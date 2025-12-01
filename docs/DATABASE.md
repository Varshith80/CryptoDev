# Database Schema

## Overview

The system uses PostgreSQL (via Supabase) for storing relational data. All sensitive blockchain operations are stored on-chain, while non-sensitive metadata is stored in the database.

## Entity Relationship Diagram

```
manufacturers ─┬─ products ─┬─ batches ─┬─ qr_codes
               │            │           │
               │            │           └─ scan_logs
               │            │
               └────────────┘
```

## Tables

### manufacturers

Stores manufacturer information.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Manufacturer ID (linked to Supabase Auth user) |
| email | TEXT (UNIQUE) | Email address |
| name | TEXT | Company name |
| address | TEXT | Physical address |
| wallet_address | TEXT | Blockchain wallet address (optional) |
| created_at | TIMESTAMP | Creation timestamp |
| updated_at | TIMESTAMP | Last update timestamp |

### products

Stores product catalog.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Product ID |
| manufacturer_id | UUID (FK) | Reference to manufacturers |
| name | TEXT | Product name |
| description | TEXT | Product description |
| category | TEXT | Product category |
| image_url | TEXT | Product image URL |
| created_at | TIMESTAMP | Creation timestamp |
| updated_at | TIMESTAMP | Last update timestamp |

### batches

Stores batch information.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Batch ID |
| product_id | UUID (FK) | Reference to products |
| manufacturer_id | UUID (FK) | Reference to manufacturers |
| batch_number | TEXT | Unique batch number |
| mfg_date | DATE | Manufacturing date |
| expiry_date | DATE | Expiry date |
| quantity | INTEGER | Number of items in batch |
| ipfs_cid | TEXT | IPFS CID for batch metadata |
| blockchain_tx_hash | TEXT | Blockchain transaction hash |
| batch_hash | TEXT | Hash for verification |
| contract_address | TEXT | Smart contract address |
| status | TEXT | active, expired, recalled |
| created_at | TIMESTAMP | Creation timestamp |
| updated_at | TIMESTAMP | Last update timestamp |

**Unique Constraint:** (manufacturer_id, batch_number)

### qr_codes

Stores QR code information.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | QR code record ID |
| batch_id | UUID (FK) | Reference to batches |
| qr_id | TEXT (UNIQUE) | Unique QR identifier |
| qr_url | TEXT | Full QR code URL |
| ipfs_cid | TEXT | IPFS CID reference |
| blockchain_tx_hash | TEXT | Blockchain transaction hash |
| is_active | BOOLEAN | Active status |
| created_at | TIMESTAMP | Creation timestamp |
| updated_at | TIMESTAMP | Last update timestamp |

### scan_logs

Stores scan events for analytics and fraud detection.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Scan log ID |
| qr_id | TEXT (FK) | Reference to qr_codes |
| batch_id | UUID (FK) | Reference to batches |
| scan_timestamp | TIMESTAMP | Scan timestamp |
| ip_address | TEXT | Client IP address |
| user_agent | TEXT | Browser user agent |
| device_id | TEXT | Device identifier |
| location | TEXT | Location data (optional) |
| is_authentic | BOOLEAN | Verification result |
| verification_result | TEXT | authentic, suspicious, counterfeit |
| blockchain_verified | BOOLEAN | Blockchain verification status |
| scan_count | INTEGER | Total scan count |
| is_suspicious | BOOLEAN | Suspicious activity flag |
| metadata | JSONB | Additional metadata |
| created_at | TIMESTAMP | Creation timestamp |

## Views

### batch_analytics

Aggregated analytics for batches.

| Column | Type | Description |
|--------|------|-------------|
| batch_id | UUID | Batch ID |
| batch_number | TEXT | Batch number |
| product_name | TEXT | Product name |
| manufacturer_name | TEXT | Manufacturer name |
| total_scans | BIGINT | Total number of scans |
| authentic_scans | BIGINT | Number of authentic scans |
| suspicious_scans | BIGINT | Number of suspicious scans |
| counterfeit_alerts | BIGINT | Number of counterfeit alerts |
| first_scan | TIMESTAMP | First scan timestamp |
| last_scan | TIMESTAMP | Last scan timestamp |

## Indexes

For performance optimization:

- `idx_batches_product_id` - On batches(product_id)
- `idx_batches_manufacturer_id` - On batches(manufacturer_id)
- `idx_batches_batch_number` - On batches(batch_number)
- `idx_qr_codes_batch_id` - On qr_codes(batch_id)
- `idx_qr_codes_qr_id` - On qr_codes(qr_id)
- `idx_scan_logs_qr_id` - On scan_logs(qr_id)
- `idx_scan_logs_batch_id` - On scan_logs(batch_id)
- `idx_scan_logs_timestamp` - On scan_logs(scan_timestamp)
- `idx_scan_logs_ip_address` - On scan_logs(ip_address)
- `idx_scan_logs_device_id` - On scan_logs(device_id)
- `idx_scan_logs_suspicious` - On scan_logs(is_suspicious)

## Triggers

### update_updated_at_column

Automatically updates `updated_at` timestamp when records are modified.

Applied to:
- manufacturers
- products
- batches
- qr_codes

## Security

- Row-level security (RLS) enabled via Supabase
- Authentication required for manufacturer portal
- Public read access for verification API
- API rate limiting configured

