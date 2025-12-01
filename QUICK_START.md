# 🚀 Quick Start - Run Both Websites

## Option 1: Automated (Easiest!)

**Just double-click:**
```
START_SERVERS.bat
```

This will:
- ✅ Start Manufacturer Portal (port 3000)
- ✅ Start Consumer PWA (port 3001)
- ✅ Open both in your browser automatically

---

## Option 2: Manual Commands

### Step 1: Install Dependencies (First Time Only)

Open PowerShell in project root:

```powershell
cd C:\Users\Maniv\OneDrive\CryptoDev

# Install root dependencies
npm install

# Install consumer PWA dependencies
cd apps\consumer-pwa
npm install

# Go back to root
cd ..\..
```

**Manufacturer Portal is already installed** ✅

---

### Step 2: Start Manufacturer Portal (Terminal 1)

Open **PowerShell** (first window):

```powershell
cd C:\Users\Maniv\OneDrive\CryptoDev\apps\manufacturer-portal
npm run dev
```

**Wait for:** `Ready on http://localhost:3000`

**Keep this window open!**

---

### Step 3: Start Consumer PWA (Terminal 2)

Open **another PowerShell** window (second window):

```powershell
cd C:\Users\Maniv\OneDrive\CryptoDev\apps\consumer-pwa
npm run dev
```

**Wait for:** `Ready on http://localhost:3001`

**Keep this window open!**

---

### Step 4: Open in Browser

**Open these URLs in your browser:**

1. **Manufacturer Portal:** http://localhost:3000
2. **Consumer PWA:** http://localhost:3001

Or just run:
```powershell
start http://localhost:3000
start http://localhost:3001
```

---

## ✅ What You Should See

### Manufacturer Portal (http://localhost:3000)

- **First time:** Registration/Login page
- **After login:** Dashboard with analytics
- **Navigation:** Products, Batches, Settings

### Consumer PWA (http://localhost:3001)

- **Home page:** QR Scanner interface
- **Click:** "Start Scanning" button
- **Mobile view:** Camera access request

---

## ⚠️ Important Notes

### Before Running, You Need:

1. **Environment Files Created:**
   - `apps\manufacturer-portal\.env.local` (with Supabase keys, IPFS keys, blockchain config)
   - `apps\consumer-pwa\.env.local` (with manufacturer portal URL)

2. **Supabase Database Set Up:**
   - Create project at https://supabase.com
   - Run `database\schema.sql` in SQL Editor
   - Copy API keys to `.env.local`

3. **IPFS Service Configured:**
   - Pinata account OR Web3.Storage account
   - API keys in `.env.local`

4. **Smart Contracts Deployed (Optional for testing):**
   - Can test UI without this, but batch creation won't work fully

---

## 🎯 Quick Test Without Full Setup

If you just want to see the UI working:

1. **Create basic .env.local files:**
   ```powershell
   # Manufacturer Portal
   cd apps\manufacturer-portal
   @"
   NEXT_PUBLIC_SUPABASE_URL=https://dummy.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy
   SUPABASE_SERVICE_ROLE_KEY=dummy
   NEXT_PUBLIC_CONSUMER_APP_URL=http://localhost:3001
   NEXT_PUBLIC_MANUFACTURER_APP_URL=http://localhost:3000
   "@ | Out-File -FilePath .env.local -Encoding utf8

   # Consumer PWA
   cd ..\consumer-pwa
   @"
   NEXT_PUBLIC_MANUFACTURER_APP_URL=http://localhost:3000
   "@ | Out-File -FilePath .env.local -Encoding utf8
   ```

2. **Start servers** (login/registration won't work, but UI will load)

---

## 📋 All Commands in One Place

```powershell
# 1. Install dependencies (if not done)
cd C:\Users\Maniv\OneDrive\CryptoDev\apps\consumer-pwa
npm install

# 2. Start Manufacturer Portal (Terminal 1)
cd ..\manufacturer-portal
npm run dev

# 3. Start Consumer PWA (Terminal 2 - new window)
cd ..\consumer-pwa
npm run dev

# 4. Open browsers
start http://localhost:3000
start http://localhost:3001
```

---

## 🆘 Troubleshooting

### Port Already in Use?

If port 3000 or 3001 is busy, stop the process or change ports:

**Change port in package.json:**
```json
"dev": "next dev -p 3002"  // Change 3000 to 3002
```

### Can't See Pages?

- Check both terminals show "Ready" messages
- Try opening URLs manually in browser
- Check for errors in terminal windows

### Missing Dependencies?

Run:
```powershell
cd C:\Users\Maniv\OneDrive\CryptoDev
npm install
cd apps\manufacturer-portal && npm install && cd ..\consumer-pwa && npm install
```

---

## 🎉 Ready!

Once both servers are running, you should see:

✅ **Manufacturer Portal** → http://localhost:3000  
✅ **Consumer PWA** → http://localhost:3001

**Both websites are live and ready to test!** 🚀

