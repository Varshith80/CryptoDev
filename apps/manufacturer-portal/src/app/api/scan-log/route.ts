import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * POST /api/scan-log
 * Logs a scan event for analytics and suspicious activity detection
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    const body = await request.json();
    const {
      qr_id,
      batch_id,
      device_id,
      location,
      is_authentic,
      verification_result,
      blockchain_verified,
    } = body;

    if (!qr_id) {
      return NextResponse.json(
        { error: "QR ID is required" },
        { status: 400 }
      );
    }

    const clientIP = request.headers.get("x-forwarded-for") || 
                     request.headers.get("x-real-ip") || 
                     "unknown";
    const userAgent = request.headers.get("user-agent") || "unknown";

    // Get existing scan count for this QR
    const { data: existingScans } = await supabase
      .from("scan_logs")
      .select("id, scan_timestamp")
      .eq("qr_id", qr_id)
      .order("scan_timestamp", { ascending: false });

    const scanCount = (existingScans?.length || 0) + 1;
    const recentScans = existingScans?.filter(
      (log: any) => 
        new Date(log.scan_timestamp).getTime() > Date.now() - 3600000 // Last hour
    ).length || 0;

    // Determine if suspicious
    const isSuspicious = scanCount > 1000 || recentScans > 100;

    // Insert scan log
    const { data: scanLog, error: logError } = await supabase
      .from("scan_logs")
      .insert({
        qr_id: qr_id,
        batch_id: batch_id,
        ip_address: clientIP,
        user_agent: userAgent,
        device_id: device_id,
        location: location,
        is_authentic: is_authentic,
        verification_result: verification_result || (is_authentic ? "authentic" : "counterfeit"),
        blockchain_verified: blockchain_verified || false,
        scan_count: scanCount,
        is_suspicious: isSuspicious,
      })
      .select()
      .single();

    if (logError) {
      return NextResponse.json(
        { error: "Failed to log scan", details: logError },
        { status: 500 }
      );
    }

    // If suspicious, update QR code status
    if (isSuspicious) {
      await supabase
        .from("qr_codes")
        .update({ is_active: false })
        .eq("qr_id", qr_id);
    }

    return NextResponse.json({
      success: true,
      scan_log: scanLog,
      is_suspicious: isSuspicious,
    });
  } catch (error: any) {
    console.error("Error logging scan:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error.message },
      { status: 500 }
    );
  }
}

