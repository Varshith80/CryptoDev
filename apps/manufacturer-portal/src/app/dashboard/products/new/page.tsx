"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function NewProductPage() {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    quantity: "",
    commit_message: "",
    category: "",
    image_url: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Get manufacturer name
      const { data: manufacturer } = await supabase
        .from("manufacturers")
        .select("name")
        .eq("id", user.id)
        .single();

      const quantity = parseInt(formData.quantity);
      if (!quantity || quantity <= 0 || quantity > 10000) {
        throw new Error("Please enter a valid quantity (1-10000)");
      }

      // Create product first
      const { data: product, error: productError } = await supabase
        .from("products")
        .insert({
          manufacturer_id: user.id,
          name: formData.name,
          description: formData.description,
          category: formData.category,
          image_url: formData.image_url || null,
        })
        .select()
        .single();

      if (productError) throw productError;

      // Generate QR codes immediately via API
      const response = await fetch("/api/products/generate-qr-codes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_id: product.id,
          quantity,
          commit_message: formData.commit_message || `Initial creation for ${formData.name}`,
          manufacturer_name: manufacturer?.name || user.email?.split("@")[0] || "Unknown",
          manufacturer_id: user.id,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate QR codes");
      }

      const { generated_count } = await response.json();

      router.push(`/dashboard/products/${product.id}`);
      router.refresh();
    } catch (error: any) {
      setError(error.message || "Failed to create product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Add New Product</h1>
        <p className="text-gray-600 mt-1">Create a new product and generate QR codes instantly</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Product Information</CardTitle>
          <CardDescription>
            Fill in the product details. QR codes will be generated automatically when you create the product.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
                {error}
              </div>
            )}

            <div>
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="mt-1"
                placeholder="Enter product name"
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border rounded-md mt-1"
                rows={4}
                placeholder="Enter product description"
              />
            </div>

            <div>
              <Label htmlFor="quantity">Quantity (Number of QR Codes to Generate) *</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                max="10000"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                required
                className="mt-1"
                placeholder="e.g., 50, 100, 1000"
              />
              <p className="text-xs text-gray-500 mt-1">
                Each QR code will have a unique data block with hash function
              </p>
            </div>

            <div>
              <Label htmlFor="commit_message">Commit Message (Optional)</Label>
              <Input
                id="commit_message"
                type="text"
                value={formData.commit_message}
                onChange={(e) => setFormData({ ...formData, commit_message: e.target.value })}
                className="mt-1"
                placeholder="Initial message for QR codes (optional)"
              />
              <p className="text-xs text-gray-500 mt-1">
                This message will be stored in each QR code's data block
              </p>
            </div>

            <div>
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="mt-1"
                placeholder="e.g., Food, Beverages, Cosmetics"
              />
            </div>

            <div>
              <Label htmlFor="image_url">Image URL (optional)</Label>
              <Input
                id="image_url"
                type="url"
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                className="mt-1"
                placeholder="https://example.com/image.jpg"
              />
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={loading}>
                {loading ? "Creating Product & Generating QR Codes..." : "Create Product & Generate QR Codes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
