import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  updateDataBlock,
  generateDataBlockHash,
  updateMegaQRDataBlock,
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
    const { mega_qr_id, commit_message, manufacturer_id } = body;

    if (!mega_qr_id || !commit_message) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Fetch Mega QR with relationships
    const { data: megaQR, error: megaQRError } = await supabase
      .from("mega_qr_codes")
      .select("*, product:products(id, manufacturer_id)")
      .eq("mega_qr_id", mega_qr_id)
      .single();

    if (megaQRError || !megaQR) {
      return NextResponse.json(
        { error: "Mega QR not found" },
        { status: 404 }
      );
    }

    // Verify ownership
    const product = megaQR.product as any;
    if (product?.manufacturer_id !== user.id) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }

    // Fetch related QR codes
    const { data: relationships, error: relError } = await supabase
      .from("mega_qr_relationships")
      .select("qr_code_id, qr_codes(*)")
      .eq("mega_qr_id", megaQR.id);

    if (relError || !relationships || relationships.length === 0) {
      return NextResponse.json(
        { error: "No QR codes linked to this Mega QR" },
        { status: 404 }
      );
    }

    const committedBy = manufacturer_id || user.id;

    // Update Mega QR data block
    const currentMegaDataBlock = (megaQR.data_block as any) || {};
    const updatedMegaDataBlock = updateMegaQRDataBlock(
      currentMegaDataBlock,
      commit_message,
      committedBy
    );
    const newMegaHash = generateMegaQRHash(updatedMegaDataBlock);

    // Update Mega QR in database
    const { error: updateMegaError } = await supabase
      .from("mega_qr_codes")
      .update({
        data_block: updatedMegaDataBlock,
        hash_function: newMegaHash,
        commit_message: commit_message,
        updated_at: new Date().toISOString(),
      })
      .eq("id", megaQR.id);

    if (updateMegaError) {
      return NextResponse.json(
        { error: "Failed to update Mega QR" },
        { status: 500 }
      );
    }

    // Update all related individual QR codes
    const qrCodeIds = relationships.map((rel) => rel.qr_code_id);
    const { data: qrCodes, error: qrError } = await supabase
      .from("qr_codes")
      .select("id, data_block, hash_function")
      .in("id", qrCodeIds);

    if (qrError || !qrCodes) {
      return NextResponse.json(
        { error: "Failed to fetch QR codes" },
        { status: 500 }
      );
    }

    // Update each QR code's data block
    const updatePromises = qrCodes.map(async (qr) => {
      const currentDataBlock = (qr.data_block as any) || {};
      const updatedDataBlock = updateDataBlock(
        currentDataBlock,
        commit_message,
        committedBy
      );
      const newHash = generateDataBlockHash(updatedDataBlock);

      // Log commit history
      await supabase.from("qr_commit_history").insert({
        qr_code_id: qr.id,
        mega_qr_id: megaQR.id,
        commit_message: commit_message,
        previous_hash: qr.hash_function || "",
        new_hash: newHash,
        committed_by: user.id,
      });

      // Update QR code
      return supabase
        .from("qr_codes")
        .update({
          data_block: updatedDataBlock,
          hash_function: newHash,
          commit_message: commit_message,
          updated_at: new Date().toISOString(),
        })
        .eq("id", qr.id);
    });

    const updateResults = await Promise.all(updatePromises);
    const failedUpdates = updateResults.filter((result) => result.error);

    if (failedUpdates.length > 0) {
      console.error("Some QR codes failed to update:", failedUpdates);
    }

    return NextResponse.json({
      success: true,
      updated_qr_count: qrCodes.length - failedUpdates.length,
      failed_count: failedUpdates.length,
      mega_qr_hash: newMegaHash,
    });
  } catch (error: any) {
    console.error("Error committing to Mega QR:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

