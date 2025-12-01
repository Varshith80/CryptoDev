import { createHash } from "crypto";

/**
 * Data Block Structure for QR Codes
 * Contains: message, manufacturer_name, created_at, updated_at, commit_history
 */
export interface QRDataBlock {
  message: string; // Commit message
  manufacturer_name: string;
  manufacturer_id: string;
  created_at: string;
  updated_at: string;
  commit_history?: Array<{
    message: string;
    committed_at: string;
    committed_by: string;
  }>;
}

/**
 * Generate hash function (SHA256) for a data block
 */
export function generateDataBlockHash(dataBlock: QRDataBlock): string {
  const dataString = JSON.stringify(dataBlock, Object.keys(dataBlock).sort());
  return createHash("sha256").update(dataString).digest("hex");
}

/**
 * Create a data block with initial message
 */
export function createDataBlock(
  message: string,
  manufacturerName: string,
  manufacturerId: string
): QRDataBlock {
  const now = new Date().toISOString();
  const dataBlock: QRDataBlock = {
    message,
    manufacturer_name: manufacturerName,
    manufacturer_id: manufacturerId,
    created_at: now,
    updated_at: now,
    commit_history: [
      {
        message,
        committed_at: now,
        committed_by: manufacturerId,
      },
    ],
  };
  return dataBlock;
}

/**
 * Update data block with new commit message
 */
export function updateDataBlock(
  existingBlock: QRDataBlock,
  newMessage: string,
  committedBy: string
): QRDataBlock {
  const now = new Date().toISOString();
  return {
    ...existingBlock,
    message: newMessage,
    updated_at: now,
    commit_history: [
      ...(existingBlock.commit_history || []),
      {
        message: newMessage,
        committed_at: now,
        committed_by: committedBy,
      },
    ],
  };
}

/**
 * Generate hash for Mega QR data block
 * Contains references to all individual QR hash functions
 */
export interface MegaQRDataBlock {
  message: string;
  manufacturer_name: string;
  manufacturer_id: string;
  qr_hashes: string[]; // Array of hash functions from individual QR codes
  created_at: string;
  updated_at: string;
  commit_history?: Array<{
    message: string;
    committed_at: string;
    committed_by: string;
  }>;
}

export function createMegaQRDataBlock(
  message: string,
  manufacturerName: string,
  manufacturerId: string,
  qrHashes: string[]
): MegaQRDataBlock {
  const now = new Date().toISOString();
  return {
    message,
    manufacturer_name: manufacturerName,
    manufacturer_id: manufacturerId,
    qr_hashes: qrHashes.sort(), // Sort for consistent hashing
    created_at: now,
    updated_at: now,
    commit_history: [
      {
        message,
        committed_at: now,
        committed_by: manufacturerId,
      },
    ],
  };
}

export function updateMegaQRDataBlock(
  existingBlock: MegaQRDataBlock,
  newMessage: string,
  committedBy: string
): MegaQRDataBlock {
  const now = new Date().toISOString();
  return {
    ...existingBlock,
    message: newMessage,
    updated_at: now,
    commit_history: [
      ...(existingBlock.commit_history || []),
      {
        message: newMessage,
        committed_at: now,
        committed_by: committedBy,
      },
    ],
  };
}

export function generateMegaQRHash(dataBlock: MegaQRDataBlock): string {
  const dataString = JSON.stringify(dataBlock, Object.keys(dataBlock).sort());
  return createHash("sha256").update(dataString).digest("hex");
}

