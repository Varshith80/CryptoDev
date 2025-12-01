-- Final Schema Update for QR Codes Table
-- Run this in Supabase SQL Editor to ensure all fields exist

-- Check and add product_id column if missing
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'qr_codes' AND column_name = 'product_id'
    ) THEN
        ALTER TABLE qr_codes 
        ADD COLUMN product_id UUID REFERENCES products(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Check and add serial_number column if missing
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'qr_codes' AND column_name = 'serial_number'
    ) THEN
        ALTER TABLE qr_codes 
        ADD COLUMN serial_number TEXT;
    END IF;
END $$;

-- Check and add qr_data column if missing
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'qr_codes' AND column_name = 'qr_data'
    ) THEN
        ALTER TABLE qr_codes 
        ADD COLUMN qr_data JSONB;
    END IF;
END $$;

-- Update qr_data to JSONB if it's not already
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'qr_codes' 
        AND column_name = 'qr_data' 
        AND data_type != 'jsonb'
    ) THEN
        ALTER TABLE qr_codes 
        ALTER COLUMN qr_data TYPE JSONB USING qr_data::JSONB;
    END IF;
END $$;

-- Add index for product_id if missing
CREATE INDEX IF NOT EXISTS idx_qr_codes_product_id ON qr_codes(product_id);

-- Add index for serial_number if missing
CREATE INDEX IF NOT EXISTS idx_qr_codes_serial_number ON qr_codes(serial_number);

