/**
 * QR Code generation and validation utilities
 */
import QRCode from "qrcode";
import { randomBytes } from "crypto";

/**
 * Generate a unique QR ID
 */
export function generateQRID(): string {
  return randomBytes(16).toString("hex");
}

/**
 * Generate QR code data URL
 */
export async function generateQRCodeDataURL(
  qrId: string,
  baseUrl: string
): Promise<string> {
  const url = `${baseUrl}/verify/${qrId}`;
  try {
    const dataURL = await QRCode.toDataURL(url, {
      errorCorrectionLevel: "M",
      type: "image/png",
      width: 400,
      margin: 2,
    });
    return dataURL;
  } catch (error) {
    console.error("Error generating QR code:", error);
    throw new Error("Failed to generate QR code");
  }
}

/**
 * Generate QR code buffer (for file download)
 */
export async function generateQRCodeBuffer(
  qrId: string,
  baseUrl: string
): Promise<Buffer> {
  const url = `${baseUrl}/verify/${qrId}`;
  try {
    const buffer = await QRCode.toBuffer(url, {
      errorCorrectionLevel: "M",
      type: "image/png",
      width: 400,
      margin: 2,
    });
    return buffer;
  } catch (error) {
    console.error("Error generating QR code buffer:", error);
    throw new Error("Failed to generate QR code buffer");
  }
}

/**
 * Extract QR ID from URL
 */
export function extractQRIDFromURL(url: string): string | null {
  const match = url.match(/\/verify\/([a-f0-9]{32})/);
  return match ? match[1] : null;
}

/**
 * Validate QR ID format
 */
export function isValidQRID(qrId: string): boolean {
  return /^[a-f0-9]{32}$/.test(qrId);
}

