const { ethers, upgrades } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

  // Deploy ProductRegistry
  console.log("\nDeploying ProductRegistry...");
  const ProductRegistry = await ethers.getContractFactory("ProductRegistry");
  const productRegistry = await upgrades.deployProxy(ProductRegistry, [], {
    initializer: "initialize",
    kind: "uups",
  });
  await productRegistry.waitForDeployment();
  const productRegistryAddress = await productRegistry.getAddress();
  console.log("ProductRegistry deployed to:", productRegistryAddress);

  // Deploy BatchRegistry
  console.log("\nDeploying BatchRegistry...");
  const BatchRegistry = await ethers.getContractFactory("BatchRegistry");
  const batchRegistry = await upgrades.deployProxy(BatchRegistry, [], {
    initializer: "initialize",
    kind: "uups",
  });
  await batchRegistry.waitForDeployment();
  const batchRegistryAddress = await batchRegistry.getAddress();
  console.log("BatchRegistry deployed to:", batchRegistryAddress);

  // Deploy VerificationLogger
  console.log("\nDeploying VerificationLogger...");
  const VerificationLogger = await ethers.getContractFactory("VerificationLogger");
  const verificationLogger = await upgrades.deployProxy(VerificationLogger, [], {
    initializer: "initialize",
    kind: "uups",
  });
  await verificationLogger.waitForDeployment();
  const verificationLoggerAddress = await verificationLogger.getAddress();
  console.log("VerificationLogger deployed to:", verificationLoggerAddress);

  console.log("\n=== Deployment Summary ===");
  console.log("ProductRegistry:", productRegistryAddress);
  console.log("BatchRegistry:", batchRegistryAddress);
  console.log("VerificationLogger:", verificationLoggerAddress);

  console.log("\n=== Save these addresses in your .env file ===");
  console.log(`CONTRACT_ADDRESSES=ProductRegistry:${productRegistryAddress},BatchRegistry:${batchRegistryAddress},VerificationLogger:${verificationLoggerAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

