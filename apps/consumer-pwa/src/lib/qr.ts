/**
 * QR Code utilities for consumer PWA
 */

/**
 * Validate QR ID format
 */
export function isValidQRID(qrId: string): boolean {
  return /^[a-f0-9]{32}$/.test(qrId);
}

/**
 * Extract QR ID from URL
 */
export function extractQRIDFromURL(url: string): string | null {
  const match = url.match(/\/verify\/([a-f0-9]{32})/);
  return match ? match[1] : null;
}

