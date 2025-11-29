#!/bin/bash

# EnclaveList Portal - 环境检查脚本
# 运行此脚本检查部署环境是否正确配置

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔍 EnclaveList Portal - 环境检查"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查计数
CHECKS_PASSED=0
CHECKS_FAILED=0
CHECKS_WARNING=0

# 检查函数
check_pass() {
    echo -e "${GREEN}✓${NC} $1"
    ((CHECKS_PASSED++))
}

check_fail() {
    echo -e "${RED}✗${NC} $1"
    ((CHECKS_FAILED++))
}

check_warn() {
    echo -e "${YELLOW}⚠${NC} $1"
    ((CHECKS_WARNING++))
}

echo "📦 检查软件版本..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# 检查 Node.js
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    NODE_MAJOR=$(node --version | cut -d'.' -f1 | sed 's/v//')
    if [ "$NODE_MAJOR" -ge 18 ]; then
        check_pass "Node.js: $NODE_VERSION (>= 18.0.0)"
    else
        check_fail "Node.js: $NODE_VERSION (需要 >= 18.0.0)"
    fi
else
    check_fail "Node.js: 未安装"
fi

# 检查 npm
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    check_pass "npm: $NPM_VERSION"
else
    check_fail "npm: 未安装"
fi

echo ""
echo "📁 检查文件结构..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# 检查 .env 文件
if [ -f ".env" ]; then
    check_pass ".env 文件存在"

    # 检查 .env 内容
    if grep -q "PRIVATE_KEY=" .env; then
        PRIVATE_KEY=$(grep "PRIVATE_KEY=" .env | cut -d'=' -f2)
        if [ -z "$PRIVATE_KEY" ]; then
            check_warn "PRIVATE_KEY 未填写"
        elif [ ${#PRIVATE_KEY} -eq 64 ]; then
            check_pass "PRIVATE_KEY 格式正确 (64位)"
        else
            check_fail "PRIVATE_KEY 长度不正确 (应为64位，当前${#PRIVATE_KEY}位)"
        fi
    fi

    if grep -q "VITE_WALLETCONNECT_PROJECT_ID=" .env; then
        WC_ID=$(grep "VITE_WALLETCONNECT_PROJECT_ID=" .env | cut -d'=' -f2)
        if [ -z "$WC_ID" ] || [ "$WC_ID" = "your_project_id_here" ]; then
            check_warn "VITE_WALLETCONNECT_PROJECT_ID 未配置"
        else
            check_pass "VITE_WALLETCONNECT_PROJECT_ID 已配置"
        fi
    fi
else
    check_fail ".env 文件不存在 (运行: cp .env.example .env)"
fi

# 检查 .gitignore
if [ -f ".gitignore" ]; then
    if grep -q ".env" .gitignore; then
        check_pass ".env 在 .gitignore 中 (安全)"
    else
        check_fail ".env 不在 .gitignore 中 (危险!)"
    fi
else
    check_warn ".gitignore 文件不存在"
fi

# 检查合约文件
if [ -f "contracts/index.sol" ]; then
    check_pass "合约文件存在: contracts/index.sol"
else
    check_fail "合约文件不存在: contracts/index.sol"
fi

if [ -f "contracts/hardhat.config.ts" ]; then
    check_pass "Hardhat 配置存在"
else
    check_fail "Hardhat 配置不存在"
fi

if [ -f "contracts/scripts/deploy.ts" ]; then
    check_pass "部署脚本存在"
else
    check_fail "部署脚本不存在"
fi

# 检查前端文件
if [ -f "src/utils/fhe.ts" ]; then
    check_pass "FHE 工具模块存在"
else
    check_fail "FHE 工具模块不存在"
fi

if [ -f "src/config/contract.ts" ]; then
    check_pass "合约配置存在"
else
    check_fail "合约配置不存在"
fi

if [ -f "src/hooks/usePrivateListContract.ts" ]; then
    check_pass "合约 Hooks 存在"
else
    check_fail "合约 Hooks 不存在"
fi

echo ""
echo "📚 检查依赖..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# 检查前端依赖
if [ -d "node_modules" ]; then
    check_pass "前端依赖已安装 (node_modules/)"

    # 检查关键依赖
    if [ -d "node_modules/@zama-fhe" ]; then
        check_pass "@zama-fhe/relayer-sdk 已安装"
    else
        check_fail "@zama-fhe/relayer-sdk 未安装"
    fi

    if [ -d "node_modules/ethers" ]; then
        check_pass "ethers 已安装"
    else
        check_fail "ethers 未安装"
    fi
else
    check_warn "前端依赖未安装 (运行: npm install)"
fi

# 检查合约依赖
if [ -d "contracts/node_modules" ]; then
    check_pass "合约依赖已安装 (contracts/node_modules/)"

    if [ -d "contracts/node_modules/@fhevm" ]; then
        check_pass "@fhevm/solidity 已安装"
    else
        check_fail "@fhevm/solidity 未安装"
    fi

    if [ -d "contracts/node_modules/hardhat" ]; then
        check_pass "hardhat 已安装"
    else
        check_fail "hardhat 未安装"
    fi
else
    check_warn "合约依赖未安装 (运行: cd contracts && npm install)"
fi

echo ""
echo "🌐 检查网络配置..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# 测试 RPC 连接
if command -v curl &> /dev/null; then
    RPC_URL="https://ethereum-sepolia-rpc.publicnode.com"
    echo -n "测试 Sepolia RPC 连接... "

    RESPONSE=$(curl -s -X POST $RPC_URL \
        -H "Content-Type: application/json" \
        -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
        --connect-timeout 5)

    if echo "$RESPONSE" | grep -q "result"; then
        check_pass "Sepolia RPC 可访问"
    else
        check_warn "Sepolia RPC 可能不可用 (请稍后重试)"
    fi
else
    check_warn "curl 未安装，无法测试 RPC 连接"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 检查结果"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo -e "${GREEN}✓ 通过: $CHECKS_PASSED${NC}"
echo -e "${YELLOW}⚠ 警告: $CHECKS_WARNING${NC}"
echo -e "${RED}✗ 失败: $CHECKS_FAILED${NC}"
echo ""

# 总结和建议
if [ $CHECKS_FAILED -eq 0 ] && [ $CHECKS_WARNING -eq 0 ]; then
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}🎉 所有检查通过！环境配置完美！${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo "🚀 你可以开始部署了："
    echo ""
    echo "   cd contracts"
    echo "   npm run compile"
    echo "   npm run deploy"
    echo ""
elif [ $CHECKS_FAILED -eq 0 ]; then
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${YELLOW}⚠️  环境基本就绪，但有一些警告${NC}"
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo "📝 建议修复以下警告后再部署："
    echo ""
    if grep -q "PRIVATE_KEY 未填写" <(check_warn "test" 2>&1) 2>/dev/null; then
        echo "   - 在 .env 中填写 PRIVATE_KEY"
        echo "     查看: cat ENV_SETUP_GUIDE.md"
    fi
    echo ""
else
    echo -e "${RED}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${RED}❌ 发现错误，需要修复后才能部署${NC}"
    echo -e "${RED}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo "🔧 请修复上述错误，然后重新运行此脚本"
    echo ""
    echo "📚 参考文档："
    echo "   - ENV_SETUP_GUIDE.md - 环境配置指南"
    echo "   - QUICKSTART.md - 快速开始"
    echo "   - PRE_DEPLOY_CHECKLIST.md - 部署前检查清单"
    echo ""
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
