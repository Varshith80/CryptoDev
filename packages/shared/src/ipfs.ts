/**
 * IPFS utilities for storing and retrieving metadata
 */

export interface IPFSUploadOptions {
  pinataApiKey?: string;
  pinataSecretKey?: string;
  web3StorageToken?: string;
}

export interface Metadata {
  batchID?: string;
  manufacturerID?: string;
  productID?: string;
  mfg_date?: string;
  expiry_date?: string;
  product_name?: string;
  batch_number?: string;
  quantity?: number;
  risk_hash?: string;
  [key: string]: any;
}

/**
 * Upload metadata to IPFS using Pinata
 */
export async function uploadToIPFSPinata(
  data: Metadata,
  apiKey: string,
  secretKey: string
): Promise<string> {
  try {
    const pinataSDK = require("@pinata/sdk");
    const pinata = new pinataSDK({ pinataApiKey: apiKey, pinataSecretApiKey: secretKey });

    const options = {
      pinataMetadata: {
        name: data.batchID || data.productID || "metadata",
      },
      pinataOptions: {
        cidVersion: 1,
      },
    };

    const result = await pinata.pinJSONToIPFS(data, options);
    return result.IpfsHash; // CID
  } catch (error) {
    console.error("Error uploading to Pinata:", error);
    throw new Error("Failed to upload to IPFS via Pinata");
  }
}

/**
 * Upload metadata to IPFS using Web3.Storage
 */
export async function uploadToIPFSWeb3Storage(
  data: Metadata,
  token: string
): Promise<string> {
  try {
    const { Web3Storage } = require("web3.storage");
    const client = new Web3Storage({ token });

    const jsonString = JSON.stringify(data);
    const blob = new Blob([jsonString], { type: "application/json" });
    const file = new File([blob], "metadata.json", { type: "application/json" });

    const cid = await client.put([file], {
      wrapWithDirectory: false,
    });

    return cid;
  } catch (error) {
    console.error("Error uploading to Web3.Storage:", error);
    throw new Error("Failed to upload to IPFS via Web3.Storage");
  }
}

/**
 * Upload metadata to IPFS (auto-selects service)
 */
export async function uploadToIPFS(
  data: Metadata,
  options: IPFSUploadOptions
): Promise<string> {
  if (options.pinataApiKey && options.pinataSecretKey) {
    return uploadToIPFSPinata(data, options.pinataApiKey, options.pinataSecretKey);
  } else if (options.web3StorageToken) {
    return uploadToIPFSWeb3Storage(data, options.web3StorageToken);
  } else {
    throw new Error("No IPFS service configured. Provide Pinata or Web3.Storage credentials.");
  }
}

/**
 * Fetch metadata from IPFS
 */
export async function fetchFromIPFS(cid: string): Promise<Metadata> {
  try {
    // Try multiple IPFS gateways
    const gateways = [
      `https://ipfs.io/ipfs/${cid}`,
      `https://gateway.pinata.cloud/ipfs/${cid}`,
      `https://${cid}.ipfs.w3s.link`,
      `https://cloudflare-ipfs.com/ipfs/${cid}`,
    ];

    for (const gateway of gateways) {
      try {
        const response = await fetch(gateway);
        if (response.ok) {
          const data = await response.json();
          return data as Metadata;
        }
      } catch (error) {
        // Try next gateway
        continue;
      }
    }

    throw new Error("Failed to fetch from IPFS");
  } catch (error) {
    console.error("Error fetching from IPFS:", error);
    throw new Error(`Failed to fetch metadata from IPFS: ${cid}`);
  }
}

/**
 * Generate IPFS gateway URL
 */
export function getIPFSGatewayURL(cid: string): string {
  return `https://ipfs.io/ipfs/${cid}`;
}

