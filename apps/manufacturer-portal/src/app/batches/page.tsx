import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";
import { format } from "date-fns";
import { BatchesList } from "@/components/batches/batches-list";

export default async function BatchesPage() {
  const supabase = await createClient();

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;

  const { data: batches } = await supabase
    .from("batches")
    .select(`
      *,
      product:products(name)
    `)
    .eq("manufacturer_id", session.user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Batches</h1>
          <p className="text-gray-600 mt-1">Manage product batches and QR codes</p>
        </div>
        <Link href="/dashboard/batches/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Create Batch
          </Button>
        </Link>
      </div>

      <BatchesList batches={batches || []} />
    </div>
  );
}

