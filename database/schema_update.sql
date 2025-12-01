-- Update QR codes table to include product_id and serial_number
-- Run this in Supabase SQL Editor if qr_codes table already exists

-- Add product_id column if it doesn't exist
ALTER TABLE qr_codes 
ADD COLUMN IF NOT EXISTS product_id UUID REFERENCES products(id) ON DELETE CASCADE;

-- Add serial_number column if it doesn't exist
ALTER TABLE qr_codes 
ADD COLUMN IF NOT EXISTS serial_number TEXT;

-- Update qr_data to be JSONB if it's not already
ALTER TABLE qr_codes 
ALTER COLUMN qr_data TYPE JSONB USING qr_data::JSONB;

-- Add index for product_id if it doesn't exist
CREATE INDEX IF NOT EXISTS idx_qr_codes_product_id ON qr_codes(product_id);

-- Add index for serial_number if it doesn't exist
CREATE INDEX IF NOT EXISTS idx_qr_codes_serial_number ON qr_codes(serial_number);

