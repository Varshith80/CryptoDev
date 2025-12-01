/**
 * Hashing utilities for batch verification
 */
import { ethers } from "ethers";

/**
 * Hash batch data for verification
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

