# 📊 Database Setup - Run This First!

## ⚠️ Important: Update QR Codes Table

Before using the QR code generation feature, you need to update your database schema.

### Step 1: Run Schema Update

1. Go to Supabase Dashboard → **SQL Editor**
2. Click **"New query"**
3. Open file: `database\schema_final.sql`
4. **Copy all contents** of that file
5. **Paste** in Supabase SQL Editor
6. Click **"Run"** (or press F5)
7. Should see: **"Success. No rows returned"** ✅

This will:
- ✅ Add `product_id` column to `qr_codes` table
- ✅ Add `serial_number` column
- ✅ Add `qr_data` JSONB column
- ✅ Create necessary indexes

### Step 2: Verify

After running, verify the columns exist:

1. In Supabase → **Table Editor**
2. Click on **`qr_codes`** table
3. Verify you see these columns:
   - `id`
   - `batch_id`
   - `product_id` ✅ (should be there now)
   - `qr_id`
   - `serial_number` ✅ (should be there now)
   - `qr_data` ✅ (should be there now)
   - `qr_url`
   - `ipfs_cid`
   - `blockchain_tx_hash`
   - `is_active`
   - `created_at`
   - `updated_at`

**If all columns are present, you're good to go!** ✅

---

## 📋 Complete Schema (If Starting Fresh)

If you're setting up a new database, run the complete schema:

1. Go to Supabase → **SQL Editor**
2. Open: `database\schema.sql`
3. Copy and run all contents
4. Then run: `database\schema_final.sql` (for QR codes updates)

---

## ✅ After Setup

Once the schema is updated:

1. ✅ QR code generation will work
2. ✅ Product linking will work
3. ✅ Serial numbers will be stored
4. ✅ All features will function properly

**You're ready to generate QR codes!** 🎉

