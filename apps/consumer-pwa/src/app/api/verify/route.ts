import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/verify
 * Verifies product authenticity - proxies to manufacturer portal API
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const qrId = searchParams.get("qr_id");

    if (!qrId) {
      return NextResponse.json(
        { error: "QR ID is required" },
        { status: 400 }
      );
    }

    // Proxy to manufacturer portal API
    const manufacturerApiUrl = process.env.NEXT_PUBLIC_MANUFACTURER_APP_URL || "http://localhost:3000";
    const response = await fetch(`${manufacturerApiUrl}/api/verify?qr_id=${qrId}`);

    if (!response.ok) {
      return NextResponse.json(
        {
          is_authentic: false,
          verification_result: "error",
          message: "Failed to verify product",
        },
        { status: 200 } // Return 200 so UI can display error
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Error verifying product:", error);
    return NextResponse.json(
      {
        is_authentic: false,
        verification_result: "error",
        message: error.message || "Failed to verify product",
      },
      { status: 200 }
    );
  }
}

