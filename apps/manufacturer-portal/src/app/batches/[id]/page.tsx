import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { QRCodeList } from "@/components/products/qr-code-list";

export default async function BatchDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;

  const { data: batch } = await supabase
    .from("batches")
    .select(`
      *,
      product:products(*)
    `)
    .eq("id", params.id)
    .eq("manufacturer_id", session.user.id)
    .single();

  if (!batch) {
    notFound();
  }

  // Get QR codes for this batch
  const { data: qrCodes } = await supabase
    .from("qr_codes")
    .select("*")
    .eq("batch_id", params.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Batch: {batch.batch_number}</h1>
        <p className="text-gray-600 mt-1">Product: {(batch.product as any)?.name || "Unknown"}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Quantity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{batch.quantity}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Manufacturing Date</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {format(new Date(batch.mfg_date), "MMM dd, yyyy")}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Expiry Date</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {format(new Date(batch.expiry_date), "MMM dd, yyyy")}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${
              batch.status === "active" ? "text-green-600" :
              batch.status === "expired" ? "text-red-600" :
              "text-yellow-600"
            }`}>
              {batch.status}
            </div>
          </CardContent>
        </Card>
      </div>

      {batch.ipfs_cid && (
        <Card>
          <CardHeader>
            <CardTitle>IPFS Metadata</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div>
                <span className="text-sm text-gray-600">IPFS CID:</span>
                <span className="ml-2 font-mono text-xs break-all">{batch.ipfs_cid}</span>
              </div>
              {batch.blockchain_tx_hash && (
                <div>
                  <span className="text-sm text-gray-600">Blockchain TX:</span>
                  <span className="ml-2 font-mono text-xs break-all">{batch.blockchain_tx_hash}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>QR Codes ({qrCodes?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          <QRCodeList 
            qrCodes={qrCodes || []} 
            productName={(batch.product as any)?.name || "Unknown"} 
            batchNumber={batch.batch_number}
          />
        </CardContent>
      </Card>
    </div>
  );
}

