"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";

export default function VerifyPage() {
  const params = useParams();
  const router = useRouter();
  const qrId = params.qrId as string;
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyProduct = async () => {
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

    if (qrId) {
      verifyProduct();
    }
  }, [qrId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center safe-area-top safe-area-bottom">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">Verifying product...</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center safe-area-top safe-area-bottom">
        <div className="text-center">
          <XCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Verification Failed</h2>
          <p className="text-gray-600 mb-4">Unable to verify product</p>
          <button
            onClick={() => router.push("/")}
            className="bg-primary text-white py-2 px-6 rounded-lg"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const isAuthentic = result.is_authentic && result.verification_result === "authentic";
  const isSuspicious = result.verification_result === "suspicious";
  const isCounterfeit = result.verification_result === "counterfeit";

  return (
    <div className="min-h-screen bg-gray-50 safe-area-top safe-area-bottom">
      <div className="max-w-md mx-auto px-4 py-8">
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
          <div className="bg-white p-6 rounded-lg shadow mt-6">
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
          <div className="bg-blue-50 p-4 rounded-lg mt-4">
            <p className="text-sm text-blue-800">
              ✓ Verified on blockchain
            </p>
          </div>
        )}

        <button
          onClick={() => router.push("/")}
          className="w-full bg-primary text-white py-4 px-6 rounded-lg font-semibold shadow-lg mt-6"
        >
          Scan Another Product
        </button>
      </div>
    </div>
  );
}

