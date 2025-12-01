"use client";

import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { X } from "lucide-react";

interface QRScannerProps {
  onScan: (qrId: string) => void;
  onCancel: () => void;
}

export function QRScanner({ onScan, onCancel }: QRScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    const initScanner = async () => {
      try {
        const html5QrCode = new Html5Qrcode("qr-reader");
        scannerRef.current = html5QrCode;

        // Find back camera (usually rear-facing)
        const devices = await Html5Qrcode.getCameras();
        const backCamera = devices.find((device) => 
          device.label.toLowerCase().includes("back") ||
          device.label.toLowerCase().includes("rear")
        ) || devices[0];

        if (!backCamera) {
          throw new Error("No camera found");
        }

        await html5QrCode.start(
          backCamera.id,
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
          },
          (decodedText) => {
            // Extract QR ID from URL or use directly
            const qrIdMatch = decodedText.match(/\/verify\/([a-f0-9]{32})/);
            const qrId = qrIdMatch ? qrIdMatch[1] : decodedText;

            if (qrId && /^[a-f0-9]{32}$/.test(qrId)) {
              html5QrCode.stop();
              onScan(qrId);
            }
          },
          (errorMessage) => {
            // Ignore scan errors (they happen frequently)
          }
        );

        setScanning(true);
      } catch (err: any) {
        setError(err.message || "Failed to initialize scanner");
      }
    };

    initScanner();

    return () => {
      if (scannerRef.current && scanning) {
        scannerRef.current.stop().catch(() => {
          // Ignore stop errors
        });
      }
    };
  }, [onScan, scanning]);

  const handleCancel = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
      } catch (err) {
        // Ignore stop errors
      }
    }
    onCancel();
  };

  return (
    <div className="fixed inset-0 bg-black z-50 safe-area-top safe-area-bottom">
      <div className="absolute top-0 left-0 right-0 z-10 flex justify-between items-center p-4">
        <h2 className="text-white font-semibold">Scan QR Code</h2>
        <button
          onClick={handleCancel}
          className="text-white p-2 rounded-full hover:bg-white/20"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="relative w-full h-full flex items-center justify-center">
        <div id="qr-reader" className="w-full h-full" />

        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80">
            <div className="bg-white p-6 rounded-lg m-4">
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={handleCancel}
                className="w-full bg-gray-200 py-2 px-4 rounded"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {!error && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
            <div className="w-64 h-64 border-2 border-white rounded-lg">
              <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-primary rounded-tl-lg" />
              <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-primary rounded-tr-lg" />
              <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-primary rounded-bl-lg" />
              <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-primary rounded-br-lg" />
            </div>
          </div>
        )}
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-6 text-center text-white">
        <p className="text-sm">Position the QR code within the frame</p>
      </div>
    </div>
  );
}

