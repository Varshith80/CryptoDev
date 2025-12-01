"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { generateQRID, generateQRCodeBuffer } from "@/lib/qr";
import { useRouter } from "next/navigation";

interface MegaQRGeneratorProps {
  selectedQRCodes: Array<{
    id: string;
    qr_id: string;
    hash_function: string;
    serial_number?: string;
    data_block?: any;
  }>;
  productId: string;
  productName: string;
  manufacturerName: string;
  manufacturerId: string;
  onSuccess?: () => void;
}

export function MegaQRGenerator({
  selectedQRCodes,
  productId,
  productName,
  manufacturerName,
  manufacturerId,
  onSuccess,
}: MegaQRGeneratorProps) {
  const [commitMessage, setCommitMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showCommitOption, setShowCommitOption] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleGenerateMegaQR = async () => {
    if (selectedQRCodes.length === 0) {
      setError("Please select at least one QR code");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Generate Mega QR via API
      const response = await fetch("/api/products/generate-mega-qr", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_id: productId,
          qr_code_ids: selectedQRCodes.map((qr) => qr.id),
          commit_message: commitMessage || `Mega QR created for ${productName}`,
          manufacturer_name: manufacturerName,
          manufacturer_id: manufacturerId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate Mega QR");
      }

      const { mega_qr_id, mega_qr_url } = await response.json();

      // Download Mega QR as PNG
      const buffer = await generateQRCodeBuffer(
        mega_qr_id,
        process.env.NEXT_PUBLIC_CONSUMER_APP_URL || "http://localhost:3001"
      );
      const blob = new Blob([buffer], { type: "image/png" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${productName}-Mega-QR-${mega_qr_id.substring(0, 8)}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      if (onSuccess) {
        onSuccess();
      }

      router.refresh();
    } catch (error: any) {
      setError(error.message || "Failed to generate Mega QR");
    } finally {
      setLoading(false);
    }
  };

  const handleCommitToMegaQR = async (megaQRId: string) => {
    if (!commitMessage.trim()) {
      setError("Please enter a commit message");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/products/commit-mega-qr", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mega_qr_id: megaQRId,
          commit_message: commitMessage,
          manufacturer_id: manufacturerId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to commit message");
      }

      alert("Message committed successfully! All related QR codes have been updated.");
      setCommitMessage("");
      setShowCommitOption(false);

      if (onSuccess) {
        onSuccess();
      }

      router.refresh();
    } catch (error: any) {
      setError(error.message || "Failed to commit message");
    } finally {
      setLoading(false);
    }
  };

  if (selectedQRCodes.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4 p-4 bg-blue-50 rounded-md border border-blue-200">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="font-semibold text-lg">Mega QR Generator</h3>
          <p className="text-sm text-gray-600 mt-1">
            {selectedQRCodes.length} QR code(s) selected
          </p>
        </div>
        {!showCommitOption && (
          <Button
            onClick={handleGenerateMegaQR}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {loading ? "Generating..." : "Generate Mega QR"}
          </Button>
        )}
      </div>

      {showCommitOption && (
        <div className="space-y-3 pt-3 border-t border-blue-300">
          <div>
            <Label htmlFor="mega_commit_message">Commit Message *</Label>
            <Input
              id="mega_commit_message"
              type="text"
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              placeholder="Enter commit message"
              className="mt-1"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              This message will be committed to all selected QR codes' data blocks
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => handleCommitToMegaQR("")}
              disabled={loading || !commitMessage.trim()}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? "Committing..." : "Commit Message"}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setShowCommitOption(false);
                setCommitMessage("");
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
          {error}
        </div>
      )}

      <div className="text-xs text-gray-500 space-y-1">
        <p>• Each selected QR code's hash function will be linked to the Mega QR</p>
        <p>• Mega QR will contain references to all individual QR hash functions</p>
        <p>• Use commit to update all related QR codes' data blocks with a message</p>
      </div>
    </div>
  );
}

