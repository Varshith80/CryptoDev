import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { QRCodeGenerator } from "@/components/products/qr-code-generator";
import { QRCodeList } from "@/components/products/qr-code-list";

export default async function ProductDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;

  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("id", params.id)
    .eq("manufacturer_id", session.user.id)
    .single();

  if (!product) {
    notFound();
  }

  // Get batches for this product
  const { data: batches } = await supabase
    .from("batches")
    .select("*")
    .eq("product_id", params.id)
    .order("created_at", { ascending: false });

  // Get QR codes for this product
  const { data: qrCodes } = await supabase
    .from("qr_codes")
    .select(`
      *,
      batch:batches(*)
    `)
    .eq("product_id", params.id)
    .order("created_at", { ascending: false })
    .limit(500);

  // Get manufacturer info
  const { data: manufacturer } = await supabase
    .from("manufacturers")
    .select("name")
    .eq("id", session.user.id)
    .single();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{product.name}</h1>
        <p className="text-gray-600 mt-1">{product.description || "No description"}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Product Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="text-sm text-gray-600">Category:</span>
              <span className="ml-2 font-semibold">{product.category || "N/A"}</span>
            </div>
            <div>
              <span className="text-sm text-gray-600">Created:</span>
              <span className="ml-2 font-semibold">
                {new Date(product.created_at).toLocaleDateString()}
              </span>
            </div>
            <div>
              <span className="text-sm text-gray-600">Batches:</span>
              <span className="ml-2 font-semibold">{batches?.length || 0}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Generate QR codes for batches of this product
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Generate QR Codes</CardTitle>
        </CardHeader>
        <CardContent>
          <QRCodeGenerator productId={params.id} batches={batches || []} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Generated QR Codes</CardTitle>
          <p className="text-sm text-gray-600 mt-1">
            Each QR code has a data block with hash function. Select multiple to generate Mega QR.
          </p>
        </CardHeader>
        <CardContent>
          <QRCodeList
            qrCodes={qrCodes || []}
            productName={product.name}
            productId={params.id}
            manufacturerName={manufacturer?.name || "Unknown"}
            manufacturerId={session.user.id}
          />
        </CardContent>
      </Card>
    </div>
  );
}

