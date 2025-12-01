import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { fetchFromIPFS } from "@/lib/ipfs";
import { getContractAddresses, getProvider, BatchRegistryABI } from "@/lib/blockchain";
import { ethers } from "ethers";
import { isValidQRID } from "@/lib/qr";

/**
 * GET /api/verify
 * Verifies product authenticity by checking blockchain and IPFS
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const qrId = searchParams.get("qr_id");

    if (!qrId || !isValidQRID(qrId)) {
      return NextResponse.json(
        { error: "Invalid QR ID" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Find QR code in database
    const { data: qrCode, error: qrError } = await supabase
      .from("qr_codes")
      .select(`
        *,
        batch:batches(*, product:products(*))
      `)
      .eq("qr_id", qrId)
      .single();

    if (qrError || !qrCode) {
      return NextResponse.json(
        { 
          is_authentic: false,
          verification_result: "counterfeit",
          message: "QR code not found in database"
        },
        { status: 200 }
      );
    }

    // Check if batch exists
    const batch = qrCode.batch;
    if (!batch) {
      return NextResponse.json(
        {
          is_authentic: false,
          verification_result: "counterfeit",
          message: "Batch not found"
        },
        { status: 200 }
      );
    }

    // Fetch metadata from IPFS
    let ipfsMetadata = null;
    try {
      if (qrCode.ipfs_cid) {
        ipfsMetadata = await fetchFromIPFS(qrCode.ipfs_cid);
      }
    } catch (error) {
      console.error("Failed to fetch from IPFS:", error);
    }

    // Verify on blockchain
    const contractAddresses = getContractAddresses();
    const batchRegistryAddress = contractAddresses.BatchRegistry;
    
    let blockchainVerified = false;
    let batchDetails = null;

    if (batchRegistryAddress && batch.blockchain_tx_hash) {
      try {
        const provider = getProvider();
        const batchRegistry = new ethers.Contract(
          batchRegistryAddress,
          BatchRegistryABI,
          provider
        );

        const batchID = ethers.encodeBytes32String(`${batch.manufacturer_id}-${batch.batch_number}`);
        batchDetails = await batchRegistry.getBatchDetails(batchID);
        blockchainVerified = batchDetails.isActive;

        // Verify batch hash
        if (batchDetails && batch.batch_hash) {
          const hashVerified = await batchRegistry.verifyBatchHash(
            batchID,
            batch.batch_hash
          );
          blockchainVerified = blockchainVerified && hashVerified;
        }
      } catch (error) {
        console.error("Blockchain verification failed:", error);
      }
    }

    // Check for suspicious activity
    const { data: scanLogs } = await supabase
      .from("scan_logs")
      .select("*")
      .eq("qr_id", qrId)
      .order("scan_timestamp", { ascending: false })
      .limit(100);

    const scanCount = scanLogs?.length || 0;
    const recentScans = scanLogs?.filter(
      (log: any) => 
        new Date(log.scan_timestamp).getTime() > Date.now() - 3600000 // Last hour
    ).length || 0;

    const isSuspicious = scanCount > 1000 || recentScans > 100;

    // Log the scan
    const clientIP = request.headers.get("x-forwarded-for") || 
                     request.headers.get("x-real-ip") || 
                     "unknown";
    const userAgent = request.headers.get("user-agent") || "unknown";

    await supabase.from("scan_logs").insert({
      qr_id: qrId,
      batch_id: batch.id,
      ip_address: clientIP,
      user_agent: userAgent,
      is_authentic: blockchainVerified && !isSuspicious,
      verification_result: blockchainVerified && !isSuspicious ? "authentic" : "suspicious",
      blockchain_verified: blockchainVerified,
      scan_count: scanCount + 1,
      is_suspicious: isSuspicious,
    });

    // Determine final result
    let verificationResult = "authentic";
    if (!blockchainVerified) {
      verificationResult = "counterfeit";
    } else if (isSuspicious) {
      verificationResult = "suspicious";
    }

    return NextResponse.json({
      is_authentic: blockchainVerified && !isSuspicious,
      verification_result: verificationResult,
      blockchain_verified: blockchainVerified,
      is_suspicious: isSuspicious,
      scan_count: scanCount + 1,
      metadata: ipfsMetadata || {
        batch_number: batch.batch_number,
        product_name: batch.product?.name,
        mfg_date: batch.mfg_date,
        expiry_date: batch.expiry_date,
      },
      batch: {
        id: batch.id,
        batch_number: batch.batch_number,
        mfg_date: batch.mfg_date,
        expiry_date: batch.expiry_date,
      },
    });
  } catch (error: any) {
    console.error("Error verifying product:", error);
    return NextResponse.json(
      { 
        is_authentic: false,
        verification_result: "error",
        message: error.message 
      },
      { status: 500 }
    );
  }
}

