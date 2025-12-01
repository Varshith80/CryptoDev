"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, CheckCircle2 } from "lucide-react";
import JSZip from "jszip";
import { createClient } from "@/lib/supabase/client";
import { format } from "date-fns";
import { MegaQRGenerator } from "@/components/products/mega-qr-generator";

// Function to fetch QR code URL from API
async function getQRCodeUrl(qrId: string, productName: string, serialNumber?: string): Promise<string> {
  try {
    const response = await fetch('/api/qrcode', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        qrId,
        productName,
        serialNumber
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to generate QR code');
    }

    const data = await response.json();
    return data.qrUrl;
  } catch (error) {
    console.error('Error getting QR code URL:', error);
    throw error;
  }
}

interface QRCodeListProps {
  qrCodes: Array<{
    id: string;
    qr_id: string;
    serial_number?: string;
    qr_data?: any;
    data_block?: any;
    hash_function?: string;
    commit_message?: string;
    created_at: string;
    batch?: any;
  }>;
  productName: string;
  productId: string;
  manufacturerName: string;
  manufacturerId: string;
  batchNumber?: string;
}

export function QRCodeList({
  qrCodes,
  productName,
  productId,
  manufacturerName,
  manufacturerId,
  batchNumber,
}: QRCodeListProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [downloading, setDownloading] = useState<string | null>(null);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const consumerAppUrl = process.env.NEXT_PUBLIC_CONSUMER_APP_URL || "http://localhost:3001";

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === qrCodes.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(qrCodes.map((qr) => qr.id)));
    }
  };

  const downloadQR = async (qrCode: typeof qrCodes[0]) => {
  setDownloading(qrCode.id);
  try {
    // First, try to get the QR code URL
    const response = await fetch('/api/qrcode', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        qrId: qrCode.qr_id,
        productName,
        serialNumber: qrCode.serial_number
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to generate QR code');
    }

    const { qrUrl } = await response.json();
    
    // Create a temporary link to download the file
    const a = document.createElement('a');
    a.href = qrUrl;
    a.download = `${productName}-${qrCode.serial_number || qrCode.qr_id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
  } catch (error) {
    console.error("Failed to download QR code:", error);
    alert("Failed to download QR code. Please try again.");
  } finally {
    setDownloading(null);
  }
};

  const downloadZip = async () => {
    if (selectedIds.size === 0) {
      alert("Please select QR codes to download");
      return;
    }

    setDownloadingZip(true);
    try {
      const zip = new JSZip();
      const selectedQRCodes = qrCodes.filter((qr) => selectedIds.has(qr.id));

      for (const qrCode of selectedQRCodes) {
        try {
          const qrUrl = await getQRCodeUrl(
            qrCode.qr_id,
            productName,
            qrCode.serial_number
          );
          
          // Fetch the QR code image
          const response = await fetch(qrUrl);
          if (!response.ok) throw new Error(`Failed to fetch QR code ${qrCode.qr_id}`);
          
          const blob = await response.blob();
          const arrayBuffer = await blob.arrayBuffer();
          const batchNum = batchNumber || qrCode.batch?.batch_number || "batch";
          const serialNum = qrCode.serial_number || qrCode.qr_id;
          const filename = `${productName}-${batchNum}-${serialNum}.png`;
          zip.file(filename, arrayBuffer);
        } catch (error) {
          console.error(`Error processing QR code ${qrCode.qr_id}:`, error);
          // Continue with other QR codes even if one fails
        }
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${productName}-QR-Codes.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      alert(`Successfully downloaded ${selectedIds.size} QR codes!`);
      setSelectedIds(new Set());
    } catch (error) {
      console.error("Failed to download ZIP:", error);
      alert("Failed to download ZIP file");
    } finally {
      setDownloadingZip(false);
    }
  };

  if (qrCodes.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No QR codes generated yet.</p>
        <p className="text-sm mt-2">Generate QR codes using the form above.</p>
      </div>
    );
  }

  const selectedQRCodes = qrCodes.filter((qr) => selectedIds.has(qr.id));

  return (
    <div className="space-y-4">
      {/* Mega QR Generator */}
      {selectedIds.size > 0 && (
        <MegaQRGenerator
          selectedQRCodes={selectedQRCodes}
          productId={productId}
          productName={productName}
          manufacturerName={manufacturerName}
          manufacturerId={manufacturerId}
          onSuccess={() => setSelectedIds(new Set())}
        />
      )}

      {/* Download ZIP option */}
      {selectedIds.size > 0 && (
        <div className="flex justify-between items-center p-4 bg-gray-50 rounded-md border">
          <p className="text-sm font-medium">
            {selectedIds.size} QR code(s) selected for download
          </p>
          <Button
            onClick={downloadZip}
            disabled={downloadingZip}
            size="sm"
            variant="outline"
          >
            <Download className="mr-2 h-4 w-4" />
            {downloadingZip ? "Downloading..." : "Download ZIP"}
          </Button>
        </div>
      )}

      <div className="flex justify-between items-center mb-4">
        <Button
          variant="outline"
          size="sm"
          onClick={toggleSelectAll}
        >
          {selectedIds.size === qrCodes.length ? "Deselect All" : "Select All"}
        </Button>
        <p className="text-sm text-gray-600">
          Total: {qrCodes.length} QR code(s)
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b">
              <th className="text-left p-2">
                <input
                  type="checkbox"
                  checked={selectedIds.size === qrCodes.length && qrCodes.length > 0}
                  onChange={toggleSelectAll}
                  className="rounded"
                />
              </th>
              <th className="text-left p-2">Serial Number</th>
              <th className="text-left p-2">Commit Message</th>
              <th className="text-left p-2">Hash Function</th>
              <th className="text-left p-2">Created</th>
              <th className="text-left p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {qrCodes.map((qrCode) => (
              <tr key={qrCode.id} className="border-b hover:bg-gray-50">
                <td className="p-2">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(qrCode.id)}
                    onChange={() => toggleSelect(qrCode.id)}
                    className="rounded"
                  />
                </td>
                <td className="p-2 font-mono text-sm">
                  {qrCode.serial_number || "N/A"}
                </td>
                <td className="p-2 text-sm max-w-xs truncate" title={qrCode.commit_message || ""}>
                  {qrCode.commit_message || "No message"}
                </td>
                <td className="p-2 font-mono text-xs break-all max-w-xs truncate" title={qrCode.hash_function || ""}>
                  {qrCode.hash_function ? `${qrCode.hash_function.substring(0, 16)}...` : "N/A"}
                </td>
                <td className="p-2 text-sm text-gray-600">
                  {format(new Date(qrCode.created_at), "MMM dd, yyyy HH:mm")}
                </td>
                <td className="p-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => downloadQR(qrCode)}
                    disabled={downloading === qrCode.id}
                  >
                    <Download className="h-4 w-4 mr-1" />
                    {downloading === qrCode.id ? "..." : "PNG"}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

