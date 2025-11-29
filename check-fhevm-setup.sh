#!/bin/bash
# FHEVM 0.9 环境检查脚本
# 验证所有依赖和配置是否正确

set -e

echo "🔍 检查 FHEVM 0.9 环境配置..."
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查函数
check_pass() {
    echo -e "${GREEN}✅ $1${NC}"
}

check_fail() {
    echo -e "${RED}❌ $1${NC}"
}

check_warn() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# 1. 检查 Node.js 版本
echo "1️⃣  检查 Node.js 版本..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -ge 18 ]; then
    check_pass "Node.js 版本: $(node -v) (>= 18.0.0)"
else
    check_fail "Node.js 版本过低: $(node -v), 需要 >= 18.0.0"
    exit 1
fi
echo ""

# 2. 检查 npm 版本
echo "2️⃣  检查 npm 版本..."
NPM_VERSION=$(npm -v | cut -d'.' -f1)
if [ "$NPM_VERSION" -ge 9 ]; then
    check_pass "npm 版本: $(npm -v) (>= 9.0.0)"
else
    check_warn "npm 版本: $(npm -v), 建议升级到 >= 9.0.0"
fi
echo ""

# 3. 检查关键依赖
echo "3️⃣  检查关键依赖..."

# 检查是否已安装依赖
if [ ! -d "node_modules" ]; then
    check_fail "依赖未安装,请运行: npm install"
    exit 1
fi

# 检查 relayer-sdk 版本
RELAYER_VERSION=$(npm list @zama-fhe/relayer-sdk --depth=0 2>/dev/null | grep @zama-fhe/relayer-sdk | sed -n 's/.*@\([0-9.-]*\).*/\1/p' || echo "未安装")
if [[ "$RELAYER_VERSION" == "0.3.0-5" ]]; then
    check_pass "@zama-fhe/relayer-sdk: $RELAYER_VERSION ✨"
elif [[ "$RELAYER_VERSION" == "未安装" ]] || [[ -z "$RELAYER_VERSION" ]]; then
    check_fail "@zama-fhe/relayer-sdk 未安装"
    echo "运行: npm install @zama-fhe/relayer-sdk@0.3.0-5"
    exit 1
else
    check_warn "@zama-fhe/relayer-sdk: $RELAYER_VERSION (建议使用 0.3.0-5)"
fi

# 检查 ethers 版本
ETHERS_VERSION=$(npm list ethers --depth=0 2>/dev/null | grep ethers | sed -n 's/.*@\([0-9.]*\).*/\1/p' || echo "未安装")
if [[ "$ETHERS_VERSION" =~ ^6\. ]]; then
    check_pass "ethers: $ETHERS_VERSION (v6.x)"
else
    check_warn "ethers: $ETHERS_VERSION (建议使用 v6.x)"
fi

# 检查 vite 版本
VITE_VERSION=$(npm list vite --depth=0 2>/dev/null | grep vite | sed -n 's/.*@\([0-9.]*\).*/\1/p' || echo "未安装")
if [[ "$VITE_VERSION" =~ ^5\. ]]; then
    check_pass "vite: $VITE_VERSION (v5.x)"
else
    check_warn "vite: $VITE_VERSION"
fi
echo ""

# 4. 检查 TypeScript 配置
echo "4️⃣  检查 TypeScript 配置..."
if [ -f "tsconfig.json" ]; then
    check_pass "tsconfig.json 存在"
else
    check_fail "tsconfig.json 不存在"
fi
echo ""

# 5. 检查环境变量
echo "5️⃣  检查环境变量..."
if [ -f ".env" ]; then
    check_pass ".env 文件存在"

    # 检查关键变量
    if grep -q "VITE_CONTRACT_ADDRESS=" .env; then
        CONTRACT_ADDR=$(grep "VITE_CONTRACT_ADDRESS=" .env | cut -d'=' -f2)
        if [[ "$CONTRACT_ADDR" == "0x0000000000000000000000000000000000000000" ]]; then
            check_warn "CONTRACT_ADDRESS 尚未配置 (使用默认值)"
        else
            check_pass "CONTRACT_ADDRESS 已配置: $CONTRACT_ADDR"
        fi
    else
        check_warn "缺少 VITE_CONTRACT_ADDRESS"
    fi

    if grep -q "VITE_WALLETCONNECT_PROJECT_ID=" .env; then
        WC_ID=$(grep "VITE_WALLETCONNECT_PROJECT_ID=" .env | cut -d'=' -f2)
        if [[ "$WC_ID" == "your_project_id_here" ]] || [[ -z "$WC_ID" ]]; then
            check_warn "WalletConnect Project ID 尚未配置"
        else
            check_pass "WalletConnect Project ID 已配置"
        fi
    fi
else
    check_fail ".env 文件不存在"
    echo "运行: cp .env.example .env"
    exit 1
fi
echo ""

# 6. 检查关键文件
echo "6️⃣  检查关键文件..."
REQUIRED_FILES=(
    "src/utils/fhe.ts"
    "src/hooks/usePrivateListContract.ts"
    "src/config/contract.ts"
    "vite.config.ts"
)

for file in "${REQUIRED_FILES[@]}"; do
    if [ -f "$file" ]; then
        check_pass "$file"
    else
        check_fail "$file 不存在"
    fi
done
echo ""

# 7. 检查 FHE 工具函数
echo "7️⃣  检查 FHE 工具函数..."
if grep -q "publicDecrypt" src/utils/fhe.ts; then
    check_pass "publicDecrypt() 函数已实现 (FHEVM 0.9)"
else
    check_fail "publicDecrypt() 函数未找到"
fi

if grep -q "userDecrypt" src/utils/fhe.ts; then
    check_pass "userDecrypt() 函数已实现 (FHEVM 0.9)"
else
    check_fail "userDecrypt() 函数未找到"
fi

if grep -q "withRetry" src/utils/fhe.ts; then
    check_pass "withRetry() 重试机制已实现"
else
    check_warn "withRetry() 重试机制未找到"
fi
echo ""

# 8. 检查 Vite 配置
echo "8️⃣  检查 Vite 配置..."
if grep -q "fixCommonJSImports" vite.config.ts; then
    check_pass "CommonJS 修复插件已配置"
else
    check_warn "CommonJS 修复插件未配置"
fi

if grep -q "optimizeDeps" vite.config.ts; then
    check_pass "optimizeDeps 已配置"
else
    check_warn "optimizeDeps 未配置"
fi
echo ""

# 9. 尝试构建
echo "9️⃣  尝试构建项目..."
if npm run build > /dev/null 2>&1; then
    check_pass "构建成功 ✨"
else
    check_fail "构建失败,请查看错误信息"
    echo "运行 'npm run build' 查看详细错误"
    exit 1
fi
echo ""

# 总结
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo -e "${GREEN}✅ FHEVM 0.9 环境检查完成!${NC}"
echo ""
echo "📦 已安装的关键依赖:"
echo "   • @zama-fhe/relayer-sdk: $RELAYER_VERSION"
echo "   • ethers: $ETHERS_VERSION"
echo "   • vite: $VITE_VERSION"
echo ""
echo "🚀 下一步:"
echo "   1. 配置 .env 文件 (如果尚未配置)"
echo "   2. 运行 'npm run dev' 启动开发服务器"
echo "   3. 部署合约并更新 CONTRACT_ADDRESS"
echo "   4. 查看 FHEVM_0.9_UPGRADE.md 了解新功能"
echo ""
echo "📚 参考文档:"
echo "   • FHEVM 0.9 升级报告: ./FHEVM_0.9_UPGRADE.md"
echo "   • 完整 FHE 指南: ./FHE_COMPLETE_GUIDE_FULL_CN.md"
echo "   • 部署指南: ./DEPLOYMENT.md"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
