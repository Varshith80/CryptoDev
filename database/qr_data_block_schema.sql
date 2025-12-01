-- QR Data Block System with Hash Functions and Mega QR Support
-- Run this in Supabase SQL Editor to add new columns and tables

-- 1. Add data block and hash columns to qr_codes table
DO $$ 
BEGIN
    -- Add data_block column (JSONB to store message, manufacturer, etc.)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'qr_codes' AND column_name = 'data_block'
    ) THEN
        ALTER TABLE qr_codes 
        ADD COLUMN data_block JSONB DEFAULT '{}'::JSONB;
        RAISE NOTICE 'Added data_block column';
    END IF;

    -- Add hash_function column (hash of data_block)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'qr_codes' AND column_name = 'hash_function'
    ) THEN
        ALTER TABLE qr_codes 
        ADD COLUMN hash_function TEXT;
        RAISE NOTICE 'Added hash_function column';
    END IF;

    -- Add commit_message column (latest commit message)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'qr_codes' AND column_name = 'commit_message'
    ) THEN
        ALTER TABLE qr_codes 
        ADD COLUMN commit_message TEXT;
        RAISE NOTICE 'Added commit_message column';
    END IF;

    -- Add manufacturer_name column (from manufacturers table)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'qr_codes' AND column_name = 'manufacturer_name'
    ) THEN
        ALTER TABLE qr_codes 
        ADD COLUMN manufacturer_name TEXT;
        RAISE NOTICE 'Added manufacturer_name column';
    END IF;
END $$;

-- 2. Create Mega QR Codes table
CREATE TABLE IF NOT EXISTS mega_qr_codes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    mega_qr_id TEXT UNIQUE NOT NULL,
    mega_qr_url TEXT NOT NULL,
    data_block JSONB DEFAULT '{}'::JSONB,
    hash_function TEXT,
    commit_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create relationship table: Mega QR to Individual QR Codes
CREATE TABLE IF NOT EXISTS mega_qr_relationships (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mega_qr_id UUID REFERENCES mega_qr_codes(id) ON DELETE CASCADE,
    qr_code_id UUID REFERENCES qr_codes(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(mega_qr_id, qr_code_id)
);

-- 4. Create commit history table to track message updates
CREATE TABLE IF NOT EXISTS qr_commit_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    qr_code_id UUID REFERENCES qr_codes(id) ON DELETE CASCADE,
    mega_qr_id UUID REFERENCES mega_qr_codes(id) ON DELETE CASCADE,
    commit_message TEXT NOT NULL,
    previous_hash TEXT,
    new_hash TEXT,
    committed_by UUID REFERENCES manufacturers(id) ON DELETE SET NULL,
    committed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_qr_codes_data_block ON qr_codes USING GIN(data_block);
CREATE INDEX IF NOT EXISTS idx_qr_codes_hash_function ON qr_codes(hash_function);
CREATE INDEX IF NOT EXISTS idx_mega_qr_codes_product_id ON mega_qr_codes(product_id);
CREATE INDEX IF NOT EXISTS idx_mega_qr_relationships_mega_qr_id ON mega_qr_relationships(mega_qr_id);
CREATE INDEX IF NOT EXISTS idx_mega_qr_relationships_qr_code_id ON mega_qr_relationships(qr_code_id);
CREATE INDEX IF NOT EXISTS idx_qr_commit_history_qr_code_id ON qr_commit_history(qr_code_id);
CREATE INDEX IF NOT EXISTS idx_qr_commit_history_mega_qr_id ON qr_commit_history(mega_qr_id);

-- 6. Create function to update hash when data_block changes
CREATE OR REPLACE FUNCTION update_qr_hash()
RETURNS TRIGGER AS $$
BEGIN
    -- This will be calculated in application code, but we keep it here as placeholder
    -- The hash will be calculated as SHA256 of the JSON data_block
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Note: Hash calculation will be done in application code using crypto.createHash('sha256')
-- This ensures consistency across the system

