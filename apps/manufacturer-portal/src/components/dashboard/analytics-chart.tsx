"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface AnalyticsChartProps {
  data: Array<{
    name?: string;
    date?: string;
    scans?: number;
    authentic?: number;
    suspicious?: number;
    count?: number;
    [key: string]: any;
  }>;
  dataKey?: string;
  name?: string;
}

export function AnalyticsChart({ data, dataKey = "scans", name = "Total Scans" }: AnalyticsChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-gray-500">
        No data available
      </div>
    );
  }

  const hasMultipleBars = data[0]?.authentic !== undefined || data[0]?.suspicious !== undefined;
  const xAxisKey = data[0]?.date ? "date" : "name";

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={xAxisKey} />
        <YAxis />
        <Tooltip />
        {hasMultipleBars ? (
          <>
            <Bar dataKey="scans" fill="#8884d8" name="Total Scans" />
            <Bar dataKey="authentic" fill="#82ca9d" name="Authentic" />
            <Bar dataKey="suspicious" fill="#ffc658" name="Suspicious" />
          </>
        ) : (
          <Bar dataKey={dataKey} fill="#8884d8" name={name} />
        )}
      </BarChart>
    </ResponsiveContainer>
  );
}

