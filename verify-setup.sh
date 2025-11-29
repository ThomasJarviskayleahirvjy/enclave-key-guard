#!/bin/bash
# Verification script for EnclaveList Portal setup

echo "🔍 Verifying EnclaveList Portal Setup..."
echo ""

# Check Node version
echo "1️⃣  Checking Node.js version..."
NODE_VERSION=$(node --version | sed 's/v//' | cut -d. -f1)
if [ "$NODE_VERSION" -ge 18 ]; then
    echo "   ✅ Node.js $(node --version) (>= 18 required)"
else
    echo "   ❌ Node.js $(node --version) - Need >= 18.0.0"
    exit 1
fi

# Check npm version
echo ""
echo "2️⃣  Checking npm version..."
NPM_VERSION=$(npm --version | cut -d. -f1)
if [ "$NPM_VERSION" -ge 9 ]; then
    echo "   ✅ npm $(npm --version) (>= 9 required)"
else
    echo "   ❌ npm $(npm --version) - Need >= 9.0.0"
fi

# Check node_modules
echo ""
echo "3️⃣  Checking dependencies..."
if [ -d "node_modules" ]; then
    echo "   ✅ node_modules exists"

    # Check FHE SDK
    if [ -d "node_modules/@zama-fhe/relayer-sdk" ]; then
        echo "   ✅ @zama-fhe/relayer-sdk installed"
    else
        echo "   ❌ @zama-fhe/relayer-sdk not found - run 'npm install'"
        exit 1
    fi
else
    echo "   ❌ node_modules not found - run 'npm install'"
    exit 1
fi

# Check FHE SDK import
echo ""
echo "4️⃣  Checking FHE SDK import..."
if grep -q "@zama-fhe/relayer-sdk/web" src/utils/fhe.ts; then
    echo "   ✅ Using correct import path (/web)"
elif grep -q "@zama-fhe/relayer-sdk/bundle" src/utils/fhe.ts; then
    echo "   ❌ Using incorrect import path (/bundle)"
    echo "   ⚠️  Change to: @zama-fhe/relayer-sdk/web"
    exit 1
else
    echo "   ⚠️  FHE SDK import not found in src/utils/fhe.ts"
fi

# Check .env file
echo ""
echo "5️⃣  Checking environment configuration..."
if [ -f ".env" ]; then
    echo "   ✅ .env file exists"

    # Check for required variables
    if grep -q "VITE_CONTRACT_ADDRESS" .env; then
        CONTRACT_ADDR=$(grep VITE_CONTRACT_ADDRESS .env | cut -d= -f2)
        if [ -n "$CONTRACT_ADDR" ] && [ "$CONTRACT_ADDR" != "0xYourContractAddressHere" ]; then
            echo "   ✅ VITE_CONTRACT_ADDRESS configured"
        else
            echo "   ⚠️  VITE_CONTRACT_ADDRESS not set (optional for dev)"
        fi
    else
        echo "   ⚠️  VITE_CONTRACT_ADDRESS not found in .env"
    fi

    if grep -q "VITE_WALLETCONNECT_PROJECT_ID" .env; then
        WC_ID=$(grep VITE_WALLETCONNECT_PROJECT_ID .env | cut -d= -f2)
        if [ -n "$WC_ID" ] && [ "$WC_ID" != "your_project_id_here" ]; then
            echo "   ✅ VITE_WALLETCONNECT_PROJECT_ID configured"
        else
            echo "   ⚠️  VITE_WALLETCONNECT_PROJECT_ID not set"
        fi
    fi
else
    echo "   ⚠️  .env file not found"
    echo "   Run: cp .env.example .env"
fi

# Check Vite config
echo ""
echo "6️⃣  Checking Vite configuration..."
if [ -f "vite.config.ts" ]; then
    if grep -q "optimizeDeps" vite.config.ts && grep -q "@zama-fhe/relayer-sdk" vite.config.ts; then
        echo "   ✅ Vite configured for FHE SDK"
    else
        echo "   ⚠️  Vite config may need FHE SDK optimization settings"
    fi
else
    echo "   ❌ vite.config.ts not found"
fi

# Check index.html
echo ""
echo "7️⃣  Checking HTML setup..."
if [ -f "index.html" ]; then
    if grep -q "fhe-sdk/relayer-sdk-js.js" index.html; then
        echo "   ⚠️  Unnecessary FHE SDK script tag in index.html (can be removed)"
        echo "   The /web import handles SDK loading automatically"
    else
        echo "   ✅ HTML is clean (SDK loaded via imports)"
    fi
else
    echo "   ❌ index.html not found"
fi

# Summary
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✨ Setup Verification Complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🚀 Ready to start:"
echo "   npm run dev"
echo ""
echo "📚 Documentation:"
echo "   - Quick Start: README.md"
echo "   - FHE SDK Fix: FHE_SDK_FIX.md"
echo "   - Troubleshooting: TROUBLESHOOTING.md"
echo ""
