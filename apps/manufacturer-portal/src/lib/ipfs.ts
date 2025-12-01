/**
 * IPFS utilities using Pinata or Web3.Storage
 */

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

export async function uploadToIPFS(data: Metadata): Promise<string> {
  // Try Pinata first
  if (process.env.PINATA_API_KEY && process.env.PINATA_SECRET_KEY) {
    return uploadToPinata(data);
  }

  // Fallback to Web3.Storage
  if (process.env.WEB3_STORAGE_TOKEN) {
    return uploadToWeb3Storage(data);
  }

  throw new Error("No IPFS service configured");
}

async function uploadToPinata(data: Metadata): Promise<string> {
  const { PinataSDK } = await import("@pinata/sdk");
  const pinata = new PinataSDK({
    pinataApiKey: process.env.PINATA_API_KEY!,
    pinataSecretApiKey: process.env.PINATA_SECRET_KEY!,
  });

  const result = await pinata.pinJSONToIPFS(data, {
    pinataMetadata: {
      name: data.batchID || data.productID || "metadata",
    },
  });

  return result.IpfsHash;
}

async function uploadToWeb3Storage(data: Metadata): Promise<string> {
  const { Web3Storage } = await import("web3.storage");
  const client = new Web3Storage({ token: process.env.WEB3_STORAGE_TOKEN! });

  const jsonString = JSON.stringify(data);
  const blob = new Blob([jsonString], { type: "application/json" });
  const file = new File([blob], "metadata.json", { type: "application/json" });

  const cid = await client.put([file], { wrapWithDirectory: false });
  return cid;
}

export async function fetchFromIPFS(cid: string): Promise<Metadata> {
  const gateways = [
    `https://ipfs.io/ipfs/${cid}`,
    `https://gateway.pinata.cloud/ipfs/${cid}`,
    `https://${cid}.ipfs.w3s.link`,
  ];

  for (const gateway of gateways) {
    try {
      const response = await fetch(gateway);
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      continue;
    }
  }

  throw new Error(`Failed to fetch from IPFS: ${cid}`);
}

