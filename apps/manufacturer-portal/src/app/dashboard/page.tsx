import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AnalyticsChart } from "@/components/dashboard/analytics-chart";

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;

  // Fetch analytics
  const { data: batches } = await supabase
    .from("batch_analytics")
    .select("*")
    .limit(10);

  // Fetch QR codes count
  const { count: totalQRCodes } = await supabase
    .from("qr_codes")
    .select("*", { count: "exact", head: true });

  // Fetch QR codes by date for chart
  const { data: qrCodesByDate } = await supabase
    .from("qr_codes")
    .select("created_at")
    .order("created_at", { ascending: false })
    .limit(30);

  // Calculate totals
  const totalScans = batches?.reduce((sum, b: any) => sum + (b.total_scans || 0), 0) || 0;
  const suspiciousScans = batches?.reduce((sum, b: any) => sum + (b.suspicious_scans || 0), 0) || 0;
  const authenticScans = batches?.reduce((sum, b: any) => sum + (b.authentic_scans || 0), 0) || 0;
  const counterfeitAlerts = batches?.reduce((sum, b: any) => sum + (b.counterfeit_alerts || 0), 0) || 0;

  // Prepare QR codes by date data for chart
  const qrCodesByDay = (qrCodesByDate || []).reduce((acc: any, qr: any) => {
    const date = new Date(qr.created_at).toLocaleDateString();
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {});

  const qrChartData = Object.entries(qrCodesByDay).map(([date, count]) => ({
    date,
    count,
  })).slice(0, 7).reverse();

  // Prepare chart data
  const chartData = batches?.map((batch: any) => ({
    name: batch.batch_number?.substring(0, 10) || "Batch",
    scans: batch.total_scans || 0,
    authentic: batch.authentic_scans || 0,
    suspicious: batch.suspicious_scans || 0,
  })) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-gray-600 mt-1">Overview of your products and batches</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total QR Codes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalQRCodes || 0}</div>
            <p className="text-xs text-muted-foreground">Generated</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Scans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalScans}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Authentic Scans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{authenticScans}</div>
            <p className="text-xs text-muted-foreground">Verified products</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Suspicious Scans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{suspiciousScans}</div>
            <p className="text-xs text-muted-foreground">Flagged for review</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Counterfeit Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{counterfeitAlerts}</div>
            <p className="text-xs text-muted-foreground">Requires attention</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>QR Codes Generated (Last 7 Days)</CardTitle>
            <CardDescription>Daily QR code generation</CardDescription>
          </CardHeader>
          <CardContent>
            <AnalyticsChart 
              data={qrChartData.length > 0 ? qrChartData : [{ date: "No data", count: 0 }]} 
              dataKey="count"
              name="QR Codes"
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Batch Scan Analytics</CardTitle>
            <CardDescription>Scan activity by batch</CardDescription>
          </CardHeader>
          <CardContent>
            <AnalyticsChart 
              data={chartData.length > 0 ? chartData : [{ name: "No data", scans: 0, authentic: 0, suspicious: 0 }]} 
              dataKey="scans"
              name="Scans"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

