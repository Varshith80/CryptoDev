"use client";

import { useState, useEffect } from "react";
import { QRScanner } from "@/components/qr-scanner";
import { CheckCircle2, XCircle, AlertTriangle, Camera } from "lucide-react";

export default function HomePage() {
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleScan = async (qrId: string) => {
    setLoading(true);
    setScanning(false);
    setResult(null);

    try {
      const response = await fetch(`/api/verify?qr_id=${qrId}`);
      const data = await response.json();

      setResult(data);
    } catch (error) {
      setResult({
        is_authentic: false,
        verification_result: "error",
        message: "Failed to verify product",
      });
    } finally {
      setLoading(false);
    }
  };

  const resetScan = () => {
    setResult(null);
    setScanning(false);
  };

  if (result) {
    return (
      <div className="min-h-screen bg-gray-50 safe-area-top safe-area-bottom">
        <div className="max-w-md mx-auto px-4 py-8">
          <VerificationResult result={result} onScanAgain={resetScan} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 safe-area-top safe-area-bottom">
      <div className="max-w-md mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Product Verifier</h1>
          <p className="text-gray-600">Scan QR code to verify authenticity</p>
        </div>

        {!scanning && !loading && (
          <div className="space-y-4">
            <button
              onClick={() => setScanning(true)}
              className="w-full bg-primary text-white py-4 px-6 rounded-lg font-semibold flex items-center justify-center gap-2 shadow-lg"
            >
              <Camera className="w-5 h-5" />
              Start Scanning
            </button>

            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="font-semibold mb-2">How it works:</h2>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>1. Tap "Start Scanning" to open camera</li>
                <li>2. Point camera at product QR code</li>
                <li>3. Get instant authenticity verification</li>
              </ul>
            </div>
          </div>
        )}

        {scanning && (
          <QRScanner
            onScan={handleScan}
            onCancel={() => setScanning(false)}
          />
        )}

        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="mt-4 text-gray-600">Verifying product...</p>
          </div>
        )}
      </div>
    </div>
  );
}

function VerificationResult({ result, onScanAgain }: { result: any; onScanAgain: () => void }) {
  const isAuthentic = result.is_authentic && result.verification_result === "authentic";
  const isSuspicious = result.verification_result === "suspicious";
  const isCounterfeit = result.verification_result === "counterfeit";

  return (
    <div className="space-y-6">
      <div className={`p-6 rounded-lg text-center ${
        isAuthentic ? "bg-green-50" :
        isSuspicious ? "bg-yellow-50" :
        "bg-red-50"
      }`}>
        {isAuthentic && (
          <>
            <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-green-800 mb-2">Authentic Product</h2>
            <p className="text-green-700">This product has been verified as genuine.</p>
          </>
        )}
        {isSuspicious && (
          <>
            <AlertTriangle className="w-16 h-16 text-yellow-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-yellow-800 mb-2">Suspicious Activity</h2>
            <p className="text-yellow-700">Multiple scans detected. Please verify through official channels.</p>
          </>
        )}
        {isCounterfeit && (
          <>
            <XCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-red-800 mb-2">Counterfeit Alert</h2>
            <p className="text-red-700">This product could not be verified. Do not purchase.</p>
          </>
        )}
      </div>

      {result.metadata && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="font-semibold mb-4">Product Details</h3>
          <div className="space-y-2 text-sm">
            {result.metadata.product_name && (
              <div>
                <span className="text-gray-600">Product: </span>
                <span className="font-semibold">{result.metadata.product_name}</span>
              </div>
            )}
            {result.metadata.batch_number && (
              <div>
                <span className="text-gray-600">Batch: </span>
                <span className="font-semibold">{result.metadata.batch_number}</span>
              </div>
            )}
            {result.metadata.mfg_date && (
              <div>
                <span className="text-gray-600">Manufacturing Date: </span>
                <span className="font-semibold">{new Date(result.metadata.mfg_date).toLocaleDateString()}</span>
              </div>
            )}
            {result.metadata.expiry_date && (
              <div>
                <span className="text-gray-600">Expiry Date: </span>
                <span className="font-semibold">{new Date(result.metadata.expiry_date).toLocaleDateString()}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {result.blockchain_verified && (
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-sm text-blue-800">
            ✓ Verified on blockchain
          </p>
        </div>
      )}

      <button
        onClick={onScanAgain}
        className="w-full bg-primary text-white py-4 px-6 rounded-lg font-semibold shadow-lg"
      >
        Scan Another Product
      </button>
    </div>
  );
}

