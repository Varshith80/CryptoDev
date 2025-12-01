-- Complete Database Schema with QR Code Updates
-- Run this ONLY if you're starting fresh (new database)
-- If you already have data, use UPDATE_QR_TABLE.sql instead

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Manufacturers Table
CREATE TABLE IF NOT EXISTS manufacturers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    address TEXT,
    wallet_address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Products Table
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    manufacturer_id UUID REFERENCES manufacturers(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Batches Table
CREATE TABLE IF NOT EXISTS batches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    manufacturer_id UUID REFERENCES manufacturers(id) ON DELETE CASCADE,
    batch_number TEXT NOT NULL,
    mfg_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    quantity INTEGER NOT NULL,
    ipfs_cid TEXT,
    blockchain_tx_hash TEXT,
    batch_hash TEXT,
    contract_address TEXT,
    status TEXT DEFAULT 'active', -- active, expired, recalled
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(manufacturer_id, batch_number)
);

-- QR Codes Table (UPDATED with product_id, serial_number, qr_data)
CREATE TABLE IF NOT EXISTS qr_codes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    batch_id UUID REFERENCES batches(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    qr_id TEXT UNIQUE NOT NULL, -- Unique identifier in QR code
    qr_url TEXT NOT NULL,
    serial_number TEXT, -- Unique serial number per QR code
    qr_data JSONB, -- JSON data with product_id, batch_id, serial_number, timestamp
    ipfs_cid TEXT,
    blockchain_tx_hash TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Scan Logs Table (for suspicious activity detection)
CREATE TABLE IF NOT EXISTS scan_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    qr_id TEXT REFERENCES qr_codes(qr_id) ON DELETE CASCADE,
    batch_id UUID REFERENCES batches(id) ON DELETE CASCADE,
    scan_timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ip_address TEXT,
    user_agent TEXT,
    device_id TEXT,
    location TEXT,
    is_authentic BOOLEAN,
    verification_result TEXT, -- authentic, suspicious, counterfeit
    blockchain_verified BOOLEAN DEFAULT FALSE,
    scan_count INTEGER DEFAULT 1,
    is_suspicious BOOLEAN DEFAULT FALSE,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_batches_product_id ON batches(product_id);
CREATE INDEX IF NOT EXISTS idx_batches_manufacturer_id ON batches(manufacturer_id);
CREATE INDEX IF NOT EXISTS idx_batches_batch_number ON batches(batch_number);
CREATE INDEX IF NOT EXISTS idx_qr_codes_batch_id ON qr_codes(batch_id);
CREATE INDEX IF NOT EXISTS idx_qr_codes_product_id ON qr_codes(product_id);
CREATE INDEX IF NOT EXISTS idx_qr_codes_qr_id ON qr_codes(qr_id);
CREATE INDEX IF NOT EXISTS idx_qr_codes_serial_number ON qr_codes(serial_number);
CREATE INDEX IF NOT EXISTS idx_scan_logs_qr_id ON scan_logs(qr_id);
CREATE INDEX IF NOT EXISTS idx_scan_logs_batch_id ON scan_logs(batch_id);
CREATE INDEX IF NOT EXISTS idx_scan_logs_timestamp ON scan_logs(scan_timestamp);
CREATE INDEX IF NOT EXISTS idx_scan_logs_ip_address ON scan_logs(ip_address);
CREATE INDEX IF NOT EXISTS idx_scan_logs_device_id ON scan_logs(device_id);
CREATE INDEX IF NOT EXISTS idx_scan_logs_suspicious ON scan_logs(is_suspicious);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_manufacturers_updated_at BEFORE UPDATE ON manufacturers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_batches_updated_at BEFORE UPDATE ON batches
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_qr_codes_updated_at BEFORE UPDATE ON qr_codes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- View for batch analytics
CREATE OR REPLACE VIEW batch_analytics AS
SELECT 
    b.id AS batch_id,
    b.batch_number,
    p.name AS product_name,
    m.name AS manufacturer_name,
    COUNT(DISTINCT sl.id) AS total_scans,
    COUNT(DISTINCT CASE WHEN sl.is_authentic = TRUE THEN sl.id END) AS authentic_scans,
    COUNT(DISTINCT CASE WHEN sl.is_suspicious = TRUE THEN sl.id END) AS suspicious_scans,
    COUNT(DISTINCT CASE WHEN sl.verification_result = 'counterfeit' THEN sl.id END) AS counterfeit_alerts,
    MIN(sl.scan_timestamp) AS first_scan,
    MAX(sl.scan_timestamp) AS last_scan
FROM batches b
LEFT JOIN products p ON b.product_id = p.id
LEFT JOIN manufacturers m ON b.manufacturer_id = m.id
LEFT JOIN scan_logs sl ON b.id = sl.batch_id
GROUP BY b.id, b.batch_number, p.name, m.name;

