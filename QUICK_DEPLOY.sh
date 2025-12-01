#!/bin/bash

# Quick Deployment Script for Anti-Counterfeit FMCG System
# This script helps automate some deployment steps

echo "🚀 Anti-Counterfeit FMCG Deployment Helper"
echo "=========================================="
echo ""

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "⚠️  Git not initialized. Would you like to initialize it? (y/n)"
    read -r response
    if [ "$response" = "y" ]; then
        git init
        echo "✅ Git initialized"
    fi
fi

# Step 1: Check dependencies
echo ""
echo "📦 Checking dependencies..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm not found. Please install npm"
    exit 1
fi

echo "✅ Dependencies check passed"

# Step 2: Install dependencies
echo ""
echo "📥 Installing dependencies..."
npm install

cd contracts
npm install
cd ..

echo "✅ Dependencies installed"

# Step 3: Check environment files
echo ""
echo "🔐 Checking environment configuration..."

if [ ! -f "apps/manufacturer-portal/.env.local" ]; then
    echo "⚠️  Manufacturer Portal .env.local not found"
    echo "Creating template..."
    cat > apps/manufacturer-portal/.env.local << EOF
# Copy this file and fill in your values
# Database
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# IPFS
PINATA_API_KEY=
PINATA_SECRET_KEY=
# OR
WEB3_STORAGE_TOKEN=

# Blockchain
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=
CONTRACT_ADDRESSES=

# App URLs
NEXT_PUBLIC_CONSUMER_APP_URL=
NEXT_PUBLIC_MANUFACTURER_APP_URL=
EOF
    echo "✅ Template created at apps/manufacturer-portal/.env.local"
fi

if [ ! -f "apps/consumer-pwa/.env.local" ]; then
    echo "⚠️  Consumer PWA .env.local not found"
    echo "Creating template..."
    cat > apps/consumer-pwa/.env.local << EOF
# Copy this file and fill in your values
NEXT_PUBLIC_MANUFACTURER_APP_URL=
EOF
    echo "✅ Template created at apps/consumer-pwa/.env.local"
fi

if [ ! -f "contracts/.env" ]; then
    echo "⚠️  Contracts .env not found"
    echo "Creating template..."
    cat > contracts/.env << EOF
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=
EOF
    echo "✅ Template created at contracts/.env"
fi

# Step 4: Deployment checklist
echo ""
echo "📋 Deployment Checklist"
echo "======================="
echo ""
echo "Before deploying, ensure you have:"
echo "  [ ] Supabase project created"
echo "  [ ] Database schema deployed (database/schema.sql)"
echo "  [ ] Supabase API keys copied"
echo "  [ ] Pinata or Web3.Storage account set up"
echo "  [ ] Polygon wallet with testnet MATIC"
echo "  [ ] GitHub repository created"
echo "  [ ] Vercel account created"
echo ""
echo "Environment files created. Please fill them in with your values."
echo ""

# Step 5: Deployment options
echo "What would you like to do next?"
echo ""
echo "1. Deploy smart contracts to Polygon Amoy"
echo "2. Test manufacturer portal locally"
echo "3. Test consumer PWA locally"
echo "4. Build both applications"
echo "5. Show deployment guide"
echo "6. Exit"
echo ""
read -p "Enter choice (1-6): " choice

case $choice in
    1)
        echo ""
        echo "📜 Deploying smart contracts..."
        cd contracts
        if [ ! -f ".env" ]; then
            echo "❌ contracts/.env not configured"
            echo "Please add your POLYGON_RPC_URL and PRIVATE_KEY"
            exit 1
        fi
        npm run compile
        npm run deploy:amoy
        echo ""
        echo "✅ Contracts deployed!"
        echo "⚠️  IMPORTANT: Save the contract addresses from the output above"
        ;;
    2)
        echo ""
        echo "🏗️  Starting manufacturer portal..."
        cd apps/manufacturer-portal
        npm run dev
        ;;
    3)
        echo ""
        echo "📱 Starting consumer PWA..."
        cd apps/consumer-pwa
        npm run dev
        ;;
    4)
        echo ""
        echo "🔨 Building applications..."
        cd apps/manufacturer-portal
        npm run build
        echo ""
        echo "✅ Manufacturer portal built"
        
        cd ../consumer-pwa
        npm run build
        echo ""
        echo "✅ Consumer PWA built"
        echo ""
        echo "Builds completed successfully!"
        ;;
    5)
        echo ""
        echo "📚 Opening deployment guide..."
        if [ -f "docs/MAKE_IT_LIVE.md" ]; then
            cat docs/MAKE_IT_LIVE.md
        else
            echo "Deployment guide not found. Check docs/MAKE_IT_LIVE.md"
        fi
        ;;
    6)
        echo "👋 Goodbye!"
        exit 0
        ;;
    *)
        echo "Invalid choice"
        exit 1
        ;;
esac

