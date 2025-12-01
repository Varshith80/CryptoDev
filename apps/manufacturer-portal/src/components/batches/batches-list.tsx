"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { format } from "date-fns";
import { DateFilter } from "@/components/common/date-filter";

interface BatchesListProps {
  batches: Array<{
    id: string;
    batch_number: string;
    quantity: number;
    mfg_date: string;
    expiry_date: string;
    status: string;
    ipfs_cid?: string;
    created_at: string;
    product?: {
      name: string;
    };
  }>;
}

export function BatchesList({ batches: initialBatches }: BatchesListProps) {
  const [batches, setBatches] = useState(initialBatches);
  const [dateFilter, setDateFilter] = useState<{ from?: Date; to?: Date }>({});

  const handleDateFilter = (from?: Date, to?: Date) => {
    setDateFilter({ from, to });
    
    if (!from && !to) {
      setBatches(initialBatches);
      return;
    }

    const filtered = initialBatches.filter((batch) => {
      const createdDate = new Date(batch.created_at);
      if (from && createdDate < from) return false;
      if (to) {
        const toDate = new Date(to);
        toDate.setHours(23, 59, 59, 999);
        if (createdDate > toDate) return false;
      }
      return true;
    });

    setBatches(filtered);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Date Filter</CardTitle>
        </CardHeader>
        <CardContent>
          <DateFilter onFilter={handleDateFilter} />
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {batches.map((batch: any) => (
          <Card key={batch.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{batch.product?.name || "Unknown Product"}</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Batch: {batch.batch_number}</p>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  batch.status === "active" ? "bg-green-100 text-green-800" :
                  batch.status === "expired" ? "bg-gray-100 text-gray-800" :
                  "bg-red-100 text-red-800"
                }`}>
                  {batch.status}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-600">Quantity</p>
                  <p className="font-semibold">{batch.quantity}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">MFG Date</p>
                  <p className="font-semibold">{format(new Date(batch.mfg_date), "MMM dd, yyyy")}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Expiry Date</p>
                  <p className="font-semibold">{format(new Date(batch.expiry_date), "MMM dd, yyyy")}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">IPFS CID</p>
                  <p className="font-mono text-xs truncate">{batch.ipfs_cid || "N/A"}</p>
                </div>
              </div>
              <Link href={`/dashboard/batches/${batch.id}`}>
                <Button variant="outline" className="w-full">View Details</Button>
              </Link>
            </CardContent>
          </Card>
        ))}

        {batches.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">
              {initialBatches.length === 0 
                ? "No batches yet" 
                : "No batches found in selected date range"}
            </p>
            {initialBatches.length === 0 && (
              <Link href="/dashboard/batches/new">
                <Button>Create Your First Batch</Button>
              </Link>
            )}
          </div>
        )}
      </div>
    </>
  );
}

