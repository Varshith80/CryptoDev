"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { DateFilter } from "@/components/common/date-filter";
import { useState } from "react";

interface ProductsListProps {
  products: Array<{
    id: string;
    name: string;
    description?: string;
    category?: string;
    created_at: string;
  }>;
}

export function ProductsList({ products: initialProducts }: ProductsListProps) {
  const [products, setProducts] = useState(initialProducts);
  const [dateFilter, setDateFilter] = useState<{ from?: Date; to?: Date }>({});

  const handleDateFilter = (from?: Date, to?: Date) => {
    setDateFilter({ from, to });
    
    if (!from && !to) {
      setProducts(initialProducts);
      return;
    }

    const filtered = initialProducts.filter((product) => {
      const createdDate = new Date(product.created_at);
      if (from && createdDate < from) return false;
      if (to) {
        const toDate = new Date(to);
        toDate.setHours(23, 59, 59, 999);
        if (createdDate > toDate) return false;
      }
      return true;
    });

    setProducts(filtered);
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

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <Card key={product.id}>
            <CardHeader>
              <CardTitle>{product.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-2">{product.description || "No description"}</p>
              {product.category && (
                <p className="text-xs text-gray-500 mb-4">Category: {product.category}</p>
              )}
              <div className="flex gap-2">
                <Link href={`/dashboard/products/${product.id}`} className="flex-1">
                  <Button variant="outline" className="w-full">View</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}

        {products.length === 0 && (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-500 mb-4">
              {initialProducts.length === 0 
                ? "No products yet" 
                : "No products found in selected date range"}
            </p>
            {initialProducts.length === 0 && (
              <Link href="/dashboard/products/new">
                <Button>Add Your First Product</Button>
              </Link>
            )}
          </div>
        )}
      </div>
    </>
  );
}

