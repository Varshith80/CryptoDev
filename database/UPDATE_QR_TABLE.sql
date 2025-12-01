-- UPDATE QR Codes Table - Add Missing Columns
-- This is SAFE to run - it only ADDS columns, won't delete any data
-- Run this in Supabase SQL Editor AFTER you've run schema.sql

-- Add product_id column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'qr_codes' AND column_name = 'product_id'
    ) THEN
        ALTER TABLE qr_codes 
        ADD COLUMN product_id UUID REFERENCES products(id) ON DELETE CASCADE;
        RAISE NOTICE 'Added product_id column';
    ELSE
        RAISE NOTICE 'product_id column already exists';
    END IF;
END $$;

-- Add serial_number column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'qr_codes' AND column_name = 'serial_number'
    ) THEN
        ALTER TABLE qr_codes 
        ADD COLUMN serial_number TEXT;
        RAISE NOTICE 'Added serial_number column';
    ELSE
        RAISE NOTICE 'serial_number column already exists';
    END IF;
END $$;

-- Add qr_data column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'qr_codes' AND column_name = 'qr_data'
    ) THEN
        ALTER TABLE qr_codes 
        ADD COLUMN qr_data JSONB;
        RAISE NOTICE 'Added qr_data column';
    ELSE
        RAISE NOTICE 'qr_data column already exists';
    END IF;
END $$;

-- Ensure qr_data is JSONB type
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
        RAISE NOTICE 'Updated qr_data to JSONB type';
    ELSE
        RAISE NOTICE 'qr_data is already JSONB type';
    END IF;
END $$;

-- Add index for product_id if it doesn't exist
CREATE INDEX IF NOT EXISTS idx_qr_codes_product_id ON qr_codes(product_id);

-- Add index for serial_number if it doesn't exist
CREATE INDEX IF NOT EXISTS idx_qr_codes_serial_number ON qr_codes(serial_number);

-- Verify columns were added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'qr_codes' 
ORDER BY ordinal_position;

