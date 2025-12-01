import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateQRID } from "@/lib/qr";
import {
  createDataBlock,
  generateDataBlockHash,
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
      quantity,
      commit_message,
      manufacturer_name,
      manufacturer_id,
    } = body;

    if (!product_id || !quantity || !manufacturer_name) {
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

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty <= 0 || qty > 10000) {
      return NextResponse.json(
        { error: "Invalid quantity (1-10000)" },
        { status: 400 }
      );
    }

    const message = commit_message || `Initial creation for ${product.name}`;
    const consumerAppUrl =
      process.env.NEXT_PUBLIC_CONSUMER_APP_URL || "http://localhost:3001";

    // Generate QR codes
    const qrCodes = [];
    const errors = [];

    for (let i = 0; i < qty; i++) {
      try {
        const serialNumber = `${product.name}-${String(i + 1).padStart(6, "0")}`;
        const qrId = generateQRID();

        // Create data block
        const dataBlock = createDataBlock(message, manufacturer_name, manufacturer_id);

        // Generate hash function
        const hashFunction = generateDataBlockHash(dataBlock);

        // Insert QR code into database
        const { error: insertError } = await supabase.from("qr_codes").insert({
          qr_id: qrId,
          product_id: product_id,
          serial_number: serialNumber,
          qr_url: `${consumerAppUrl}/verify/${qrId}`,
          data_block: dataBlock,
          hash_function: hashFunction,
          commit_message: message,
          manufacturer_name: manufacturer_name,
          qr_data: {
            qr_id: qrId,
            product_id: product_id,
            serial_number: serialNumber,
            generated_at: new Date().toISOString(),
          },
          is_active: true,
        });

        if (insertError) {
          errors.push(`QR ${i + 1}: ${insertError.message}`);
          continue;
        }

        qrCodes.push({
          qr_id: qrId,
          serial_number: serialNumber,
          hash_function: hashFunction,
        });
      } catch (error: any) {
        errors.push(`QR ${i + 1}: ${error.message}`);
      }
    }

    if (qrCodes.length === 0) {
      return NextResponse.json(
        {
          error: "Failed to generate any QR codes",
          errors: errors.slice(0, 10), // Show first 10 errors
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      generated_count: qrCodes.length,
      failed_count: errors.length,
      errors: errors.length > 0 ? errors.slice(0, 10) : undefined,
    });
  } catch (error: any) {
    console.error("Error generating QR codes:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

