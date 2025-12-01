"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { generateQRID } from "@/lib/qr";
import { useRouter } from "next/navigation";

interface QRCodeGeneratorProps {
  productId: string;
  batches: Array<{
    id: string;
    batch_number: string;
    quantity: number;
  }>;
}

export function QRCodeGenerator({ productId, batches }: QRCodeGeneratorProps) {
  const [batchId, setBatchId] = useState(batches[0]?.id || "");
  const [quantity, setQuantity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const supabase = createClient();

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const qty = parseInt(quantity);
      if (!qty || qty <= 0) {
        throw new Error("Please enter a valid quantity");
      }

      if (!batchId) {
        throw new Error("Please select a batch");
      }

      const selectedBatch = batches.find((b) => b.id === batchId);
      if (!selectedBatch) {
        throw new Error("Selected batch not found");
      }

      // Generate QR codes
      const qrCodes = [];
      for (let i = 0; i < qty; i++) {
        const serialNumber = `${selectedBatch.batch_number}-${String(i + 1).padStart(6, "0")}`;
        const qrId = generateQRID();
        const qrData = {
          qr_id: qrId,
          product_id: productId,
          batch_id: batchId,
          serial_number: serialNumber,
          generated_at: new Date().toISOString(),
          batch_number: selectedBatch.batch_number,
        };

        // Insert into database
        const { error: insertError } = await supabase
          .from("qr_codes")
          .insert({
            qr_id: qrId,
            product_id: productId,
            batch_id: batchId,
            serial_number: serialNumber,
            qr_data: qrData,
            qr_url: `${process.env.NEXT_PUBLIC_CONSUMER_APP_URL || "http://localhost:3001"}/verify/${qrId}`,
            is_active: true,
          });

        if (insertError) {
          console.error(`Failed to create QR code ${i + 1}:`, insertError);
          continue;
        }

        qrCodes.push(qrData);
      }

      if (qrCodes.length === 0) {
        throw new Error("Failed to generate any QR codes");
      }

      alert(`Successfully generated ${qrCodes.length} QR codes!`);
      router.refresh();
      setQuantity("");
    } catch (error: any) {
      setError(error.message || "Failed to generate QR codes");
    } finally {
      setLoading(false);
    }
  };

  if (batches.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No batches found for this product.</p>
        <p className="text-sm mt-2">Create a batch first to generate QR codes.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleGenerate} className="space-y-4">
      {error && (
        <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
          {error}
        </div>
      )}

      <div>
        <Label htmlFor="batch">Select Batch</Label>
        <select
          id="batch"
          value={batchId}
          onChange={(e) => setBatchId(e.target.value)}
          className="w-full px-3 py-2 border rounded-md mt-1"
          required
        >
          <option value="">Select a batch</option>
          {batches.map((batch) => (
            <option key={batch.id} value={batch.id}>
              {batch.batch_number} (Quantity: {batch.quantity})
            </option>
          ))}
        </select>
      </div>

      <div>
        <Label htmlFor="quantity">Number of QR Codes to Generate</Label>
        <Input
          id="quantity"
          type="number"
          min="1"
          max="10000"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="e.g., 50, 100, 1000"
          required
          className="mt-1"
        />
        <p className="text-xs text-gray-500 mt-1">
          Enter the number of QR codes you want to generate
        </p>
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? "Generating QR Codes..." : "Generate QR Codes"}
      </Button>
    </form>
  );
}

