import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SettingsForm } from "@/components/settings/settings-form";

export default async function SettingsPage() {
  const supabase = await createClient();

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;

  const { data: manufacturer } = await supabase
    .from("manufacturers")
    .select("*")
    .eq("id", session.user.id)
    .single();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-gray-600 mt-1">Manage your account and preferences</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Company Information</CardTitle>
          <CardDescription>Update your company details</CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsForm manufacturer={manufacturer} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>Your account details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div>
            <span className="text-sm text-gray-600">Email:</span>
            <span className="ml-2 font-semibold">{session.user.email}</span>
          </div>
          <div>
            <span className="text-sm text-gray-600">User ID:</span>
            <span className="ml-2 font-mono text-xs">{session.user.id}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

