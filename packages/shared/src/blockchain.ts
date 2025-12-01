/**
 * Blockchain utilities for interacting with smart contracts
 */
import { ethers } from "ethers";

// Contract ABIs (simplified - in production, import from artifacts)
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

export const VerificationLoggerABI = [
  "function logVerification(bytes32 qrID, bytes32 batchID, bool isAuthentic, string memory metadata)",
  "function getVerificationEvents(bytes32 qrID) view returns (tuple(bytes32 qrID, bytes32 batchID, address scannerAddress, bool isAuthentic, uint256 timestamp, string metadata)[])",
  "function isSuspicious(bytes32 qrID) view returns (bool)",
  "event VerificationLogged(bytes32 indexed qrID, bytes32 indexed batchID, address scannerAddress, bool isAuthentic, uint256 timestamp)",
  "event SuspiciousScanFlagged(bytes32 indexed qrID, bytes32 indexed batchID, uint256 scanCount, string reason, uint256 timestamp)",
];

/**
 * Create a blockchain provider (read-only)
 */
export function createProvider(rpcUrl: string): ethers.JsonRpcProvider {
  return new ethers.JsonRpcProvider(rpcUrl);
}

/**
 * Create a blockchain signer (for transactions)
 */
export function createSigner(
  rpcUrl: string,
  privateKey: string
): ethers.Wallet {
  const provider = createProvider(rpcUrl);
  return new ethers.Wallet(privateKey, provider);
}

/**
 * Get contract instance
 */
export function getContract<T = ethers.Contract>(
  address: string,
  abi: string[],
  signerOrProvider: ethers.Signer | ethers.Provider
): T {
  return new ethers.Contract(address, abi, signerOrProvider) as T;
}

/**
 * Convert string to bytes32
 */
export function stringToBytes32(str: string): string {
  return ethers.encodeBytes32String(str.slice(0, 31));
}

/**
 * Convert bytes32 to string
 */
export function bytes32ToString(bytes32: string): string {
  return ethers.decodeBytes32String(bytes32);
}

/**
 * Hash data for batch verification
 */
export function hashBatchData(data: {
  batchNumber: string;
  productID: string;
  mfgDate: string;
  expiryDate: string;
  quantity: number;
}): string {
  const hash = ethers.keccak256(
    ethers.toUtf8Bytes(
      `${data.batchNumber}-${data.productID}-${data.mfgDate}-${data.expiryDate}-${data.quantity}`
    )
  );
  return hash;
}

