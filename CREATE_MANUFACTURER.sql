-- Quick Fix: Create Manufacturer Record
-- Run this in Supabase SQL Editor

-- Step 1: Get your User ID from Authentication → Users
-- Step 2: Replace 'YOUR_USER_ID_HERE' with your actual User UID
-- Step 3: Update email, name, and address as needed
-- Step 4: Run this SQL

INSERT INTO manufacturers (id, email, name, address)
VALUES (
  'YOUR_USER_ID_HERE',  -- ⚠️ REPLACE THIS with your User UID from Auth → Users
  'manivarshithkudithyala@gmail.com',  -- Your email
  'Test Company',  -- Your company name (change if needed)
  'Test Address'   -- Your address (change if needed)
)
ON CONFLICT (id) DO UPDATE 
SET 
  email = EXCLUDED.email,
  name = EXCLUDED.name,
  address = EXCLUDED.address;

-- This will:
-- ✅ Create manufacturer record if it doesn't exist
-- ✅ Update it if it already exists
-- ✅ Keep all your data safe!

-- After running, check Table Editor → manufacturers table
-- You should see your record!

