"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface DateFilterProps {
  onFilter: (from?: Date, to?: Date) => void;
}

export function DateFilter({ onFilter }: DateFilterProps) {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const handleApply = () => {
    const from = fromDate ? new Date(fromDate) : undefined;
    const to = toDate ? new Date(toDate) : undefined;
    onFilter(from, to);
  };

  const handleClear = () => {
    setFromDate("");
    setToDate("");
    onFilter();
  };

  return (
    <div className="flex gap-4 items-end">
      <div className="flex-1">
        <Label htmlFor="from-date">From Date</Label>
        <Input
          id="from-date"
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="mt-1"
        />
      </div>
      <div className="flex-1">
        <Label htmlFor="to-date">To Date</Label>
        <Input
          id="to-date"
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="mt-1"
        />
      </div>
      <div className="flex gap-2">
        <Button onClick={handleApply} type="button">
          Apply Filter
        </Button>
        {(fromDate || toDate) && (
          <Button onClick={handleClear} variant="outline" type="button">
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}

