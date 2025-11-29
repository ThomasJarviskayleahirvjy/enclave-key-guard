import { ethers } from "hardhat";

async function main() {
  console.log("🚀 Starting PrivateListCheck contract deployment...");
  console.log("━".repeat(60));

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);

  // Check balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "ETH");

  if (balance === 0n) {
    throw new Error("❌ Deployer account has no ETH. Get testnet ETH from https://sepoliafaucet.com/");
  }

  console.log("━".repeat(60));

  // Deploy contract
  console.log("📦 Deploying PrivateListCheck contract...");
  const PrivateListCheck = await ethers.getContractFactory("PrivateListCheck");

  const contract = await PrivateListCheck.deploy();
  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();

  console.log("━".repeat(60));
  console.log("✅ Contract deployed successfully!");
  console.log("━".repeat(60));
  console.log("📍 Contract Address:", contractAddress);
  console.log("👑 Owner:", deployer.address);
  console.log("🌐 Network: Sepolia Testnet");
  console.log("━".repeat(60));

  // Verify contract info
  console.log("\n📊 Verifying contract...");
  const version = await contract.version();
  const owner = await contract.owner();
  console.log("✓ Version:", version);
  console.log("✓ Owner:", owner);

  // Wait for confirmations
  console.log("\n⏳ Waiting for block confirmations...");
  const deployTx = contract.deploymentTransaction();
  if (deployTx) {
    const receipt = await deployTx.wait(5); // Wait for 5 confirmations
    console.log("✓ Confirmed in block:", receipt?.blockNumber);
  }

  console.log("\n━".repeat(60));
  console.log("🎉 Deployment Complete!");
  console.log("━".repeat(60));

  // Instructions
  console.log("\n📝 Next Steps:");
  console.log("1. Update .env file:");
  console.log(`   VITE_CONTRACT_ADDRESS=${contractAddress}`);
  console.log("\n2. Verify on Etherscan:");
  console.log(`   npx hardhat verify --network sepolia ${contractAddress}`);
  console.log("\n3. View on Explorer:");
  console.log(`   https://sepolia.etherscan.io/address/${contractAddress}`);
  console.log("\n4. Start frontend:");
  console.log("   npm run dev");
  console.log("━".repeat(60));

  // Save deployment info
  const deploymentInfo = {
    contractAddress: contractAddress,
    owner: deployer.address,
    network: "sepolia",
    chainId: 11155111,
    deployedAt: new Date().toISOString(),
    version: version,
    blockNumber: deployTx ? (await deployTx.wait())?.blockNumber : undefined,
    transactionHash: deployTx?.hash
  };

  console.log("\n💾 Deployment Info:");
  console.log(JSON.stringify(deploymentInfo, null, 2));

  return {
    contract,
    address: contractAddress,
    deployer: deployer.address
  };
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  });
