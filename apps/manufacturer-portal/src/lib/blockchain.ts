/**
 * Blockchain utilities for manufacturer portal
 */
import { ethers } from "ethers";

// Parse contract addresses from env
export function getContractAddresses() {
  const contractAddresses = process.env.CONTRACT_ADDRESSES || "";
  const addresses: Record<string, string> = {};

  contractAddresses.split(",").forEach((item) => {
    const [name, address] = item.split(":");
    if (name && address) {
      addresses[name.trim()] = address.trim();
    }
  });

  return addresses;
}

// Get blockchain provider
export function getProvider() {
  const rpcUrl = process.env.POLYGON_RPC_URL || "https://rpc-amoy.polygon.technology";
  return new ethers.JsonRpcProvider(rpcUrl);
}

// Get signer for transactions
export function getSigner() {
  const privateKey = process.env.PRIVATE_KEY;
  if (!privateKey) {
    throw new Error("PRIVATE_KEY not configured");
  }
  const provider = getProvider();
  return new ethers.Wallet(privateKey, provider);
}

// Contract ABIs
export const ProductRegistryABI = [
  "function registerProduct(bytes32 productID, string memory metadataCID)",
  "function getProduct(bytes32 productID) view returns (tuple(bytes32 productID, address manufacturerAddress, string metadataCID, uint256 createdAt, bool isActive))",
  "function isProductActive(bytes32 productID) view returns (bool)",
];

export const BatchRegistryABI = [
  "function registerBatch(bytes32 batchID, bytes32 productID, bytes32 batchHash, string memory metadataCID, uint256 mfgDate, uint256 expiryDate)",
  "function getBatchDetails(bytes32 batchID) view returns (tuple(bytes32 batchID, bytes32 productID, address manufacturerAddress, bytes32 batchHash, string metadataCID, uint256 mfgDate, uint256 expiryDate, uint256 createdAt, bool isActive))",
  "function verifyBatchHash(bytes32 batchID, bytes32 providedHash) view returns (bool)",
  "function isBatchActive(bytes32 batchID) view returns (bool)",
];

