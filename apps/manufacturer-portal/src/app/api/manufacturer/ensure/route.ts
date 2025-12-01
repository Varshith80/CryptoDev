import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * API route to ensure manufacturer record exists for logged-in user.
 * Called automatically on dashboard access.
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Get current user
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

    // Check if manufacturer record exists
    const { data: existingManufacturer } = await supabase
      .from("manufacturers")
      .select("id")
      .eq("id", user.id)
      .single();

    if (existingManufacturer) {
      return NextResponse.json({
        success: true,
        message: "Manufacturer record already exists",
      });
    }

    // Get user metadata (from registration or email)
    const userMetadata = user.user_metadata || {};
    const email = user.email || "";
    const name = userMetadata.name || email.split("@")[0] || "Unknown Company";
    const address = userMetadata.address || "";

    // Create manufacturer record automatically
    const { error: insertError } = await supabase
      .from("manufacturers")
      .insert({
        id: user.id,
        email: email,
        name: name,
        address: address,
      });

    if (insertError) {
      console.error("Failed to create manufacturer record:", insertError);
      return NextResponse.json(
        { error: insertError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Manufacturer record created automatically",
    });
  } catch (error: any) {
    console.error("Error ensuring manufacturer record:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

