"use server";

import { createClient } from "@/lib/supabase/server";

/**
 * Ensures a manufacturer record exists for the logged-in user.
 * This is called automatically on dashboard access if record doesn't exist.
 */
export async function ensureManufacturerRecord() {
  const supabase = await createClient();

  // Get current user
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: "Not authenticated" };
  }

  // Check if manufacturer record exists
  const { data: existingManufacturer } = await supabase
    .from("manufacturers")
    .select("id")
    .eq("id", user.id)
    .single();

  if (existingManufacturer) {
    return { success: true, message: "Manufacturer record already exists" };
  }

  // Get user metadata (from registration)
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
    return { error: insertError.message };
  }

  return { success: true, message: "Manufacturer record created automatically" };
}

