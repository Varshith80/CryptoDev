import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { uploadToIPFS } from "@/lib/ipfs";
import { getContractAddresses, getSigner, BatchRegistryABI } from "@/lib/blockchain";
import { ethers } from "ethers";
import { generateQRID, generateQRCodeBuffer } from "@/lib/qr";
import { hashBatchData } from "@/lib/hash";

/**
 * POST /api/batches/create
 * Creates a new batch with IPFS metadata, blockchain registration, and QR codes
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Verify authentication
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      product_id,
      batch_number,
      mfg_date,
      expiry_date,
      quantity,
    } = body;

    // Validate input
    if (!product_id || !batch_number || !mfg_date || !expiry_date || !quantity) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Get manufacturer info
    const { data: manufacturer } = await supabase
      .from("manufacturers")
      .select("*")
      .eq("id", session.user.id)
      .single();

    if (!manufacturer) {
      return NextResponse.json({ error: "Manufacturer not found" }, { status: 404 });
    }

    // Get product info
    const { data: product } = await supabase
      .from("products")
      .select("*")
      .eq("id", product_id)
      .single();

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Prepare batch metadata
    const batchID = ethers.encodeBytes32String(`${manufacturer.id}-${batch_number}`);
    const productID = ethers.encodeBytes32String(product.id);
    
    const metadata = {
      batchID: batchID,
      manufacturerID: manufacturer.id,
      productID: product.id,
      mfg_date: mfg_date,
      expiry_date: expiry_date,
      product_name: product.name,
      batch_number: batch_number,
      quantity: quantity,
      risk_hash: hashBatchData({
        batchNumber: batch_number,
        productID: product.id,
        mfgDate: mfg_date,
        expiryDate: expiry_date,
        quantity: quantity,
      }),
    };

    // Upload metadata to IPFS
    const ipfsCID = await uploadToIPFS(metadata);

    // Register batch on blockchain
    const contractAddresses = getContractAddresses();
    const batchRegistryAddress = contractAddresses.BatchRegistry;
    
    if (!batchRegistryAddress) {
      return NextResponse.json(
        { error: "BatchRegistry contract not configured" },
        { status: 500 }
      );
    }

    const signer = getSigner();
    const batchRegistry = new ethers.Contract(
      batchRegistryAddress,
      BatchRegistryABI,
      signer
    );

    const mfgTimestamp = Math.floor(new Date(mfg_date).getTime() / 1000);
    const expiryTimestamp = Math.floor(new Date(expiry_date).getTime() / 1000);
    const batchHash = ethers.keccak256(
      ethers.toUtf8Bytes(`${batch_number}-${product.id}-${mfg_date}-${expiry_date}`)
    );

    const tx = await batchRegistry.registerBatch(
      batchID,
      productID,
      batchHash,
      ipfsCID,
      mfgTimestamp,
      expiryTimestamp
    );
    
    await tx.wait();
    const txHash = tx.hash;

    // Create batch record in database
    const { data: batch, error: batchError } = await supabase
      .from("batches")
      .insert({
        product_id: product_id,
        manufacturer_id: manufacturer.id,
        batch_number: batch_number,
        mfg_date: mfg_date,
        expiry_date: expiry_date,
        quantity: quantity,
        ipfs_cid: ipfsCID,
        blockchain_tx_hash: txHash,
        batch_hash: batchHash,
        contract_address: batchRegistryAddress,
      })
      .select()
      .single();

    if (batchError) {
      return NextResponse.json(
        { error: "Failed to create batch record", details: batchError },
        { status: 500 }
      );
    }

    // Generate QR codes for the batch
    const qrCodes = [];
    const consumerAppUrl = process.env.NEXT_PUBLIC_CONSUMER_APP_URL || "http://localhost:3001";

    for (let i = 0; i < quantity; i++) {
      const qrId = generateQRID();
      const qrUrl = `${consumerAppUrl}/verify/${qrId}`;

      // Generate QR code image
      const qrBuffer = await generateQRCodeBuffer(qrId, consumerAppUrl);

      // Store QR code in database
      const { data: qrCode, error: qrError } = await supabase
        .from("qr_codes")
        .insert({
          batch_id: batch.id,
          qr_id: qrId,
          qr_url: qrUrl,
          ipfs_cid: ipfsCID,
          blockchain_tx_hash: txHash,
        })
        .select()
        .single();

      if (qrError) {
        console.error(`Failed to create QR code ${i + 1}:`, qrError);
        continue;
      }

      qrCodes.push({
        qr_id: qrId,
        qr_url: qrUrl,
        qr_code_base64: qrBuffer.toString("base64"),
      });
    }

    return NextResponse.json({
      success: true,
      batch: {
        id: batch.id,
        batch_number: batch.batch_number,
        ipfs_cid: ipfsCID,
        blockchain_tx_hash: txHash,
      },
      qr_codes: qrCodes,
    });
  } catch (error: any) {
    console.error("Error creating batch:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error.message },
      { status: 500 }
    );
  }
}

