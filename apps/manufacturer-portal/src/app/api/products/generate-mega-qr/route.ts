import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateQRID } from "@/lib/qr";
import {
  createMegaQRDataBlock,
  generateMegaQRHash,
} from "@/lib/qr-data-block";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      product_id,
      qr_code_ids,
      commit_message,
      manufacturer_name,
      manufacturer_id,
    } = body;

    if (!product_id || !qr_code_ids || !Array.isArray(qr_code_ids) || qr_code_ids.length === 0) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Verify product belongs to user
    const { data: product, error: productError } = await supabase
      .from("products")
      .select("id, name")
      .eq("id", product_id)
      .eq("manufacturer_id", user.id)
      .single();

    if (productError || !product) {
      return NextResponse.json(
        { error: "Product not found or access denied" },
        { status: 404 }
      );
    }

    // Fetch selected QR codes with hash functions
    const { data: qrCodes, error: qrError } = await supabase
      .from("qr_codes")
      .select("id, qr_id, hash_function, data_block")
      .in("id", qr_code_ids)
      .eq("product_id", product_id);

    if (qrError || !qrCodes || qrCodes.length === 0) {
      return NextResponse.json(
        { error: "QR codes not found" },
        { status: 404 }
      );
    }

    // Extract hash functions from QR codes
    const qrHashes = qrCodes
      .map((qr) => qr.hash_function)
      .filter((hash): hash is string => !!hash);

    if (qrHashes.length === 0) {
      return NextResponse.json(
        { error: "No valid hash functions found in selected QR codes" },
        { status: 400 }
      );
    }

    const message = commit_message || `Mega QR created for ${product.name}`;
    const megaQRId = generateQRID();
    const consumerAppUrl =
      process.env.NEXT_PUBLIC_CONSUMER_APP_URL || "http://localhost:3001";

    // Create Mega QR data block
    const megaQRDataBlock = createMegaQRDataBlock(
      message,
      manufacturer_name || "Unknown",
      manufacturer_id || user.id,
      qrHashes
    );

    // Generate Mega QR hash function
    const megaQRHash = generateMegaQRHash(megaQRDataBlock);

    // Insert Mega QR into database
    const { data: megaQR, error: megaQRError } = await supabase
      .from("mega_qr_codes")
      .insert({
        product_id: product_id,
        mega_qr_id: megaQRId,
        mega_qr_url: `${consumerAppUrl}/verify/${megaQRId}`,
        data_block: megaQRDataBlock,
        hash_function: megaQRHash,
        commit_message: message,
      })
      .select()
      .single();

    if (megaQRError || !megaQR) {
      return NextResponse.json(
        { error: megaQRError?.message || "Failed to create Mega QR" },
        { status: 500 }
      );
    }

    // Create relationships between Mega QR and individual QR codes
    const relationships = qrCodes.map((qr) => ({
      mega_qr_id: megaQR.id,
      qr_code_id: qr.id,
    }));

    const { error: relError } = await supabase
      .from("mega_qr_relationships")
      .insert(relationships);

    if (relError) {
      console.error("Failed to create relationships:", relError);
      // Continue even if relationships fail
    }

    return NextResponse.json({
      success: true,
      mega_qr_id: megaQRId,
      mega_qr_url: megaQR.mega_qr_url,
      hash_function: megaQRHash,
      linked_qr_count: qrCodes.length,
    });
  } catch (error: any) {
    console.error("Error generating Mega QR:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

