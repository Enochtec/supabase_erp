import { getSession } from "@/lib/session";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS, ROLE_SLUGS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SchoolNameEditor } from "./school-name-editor";

export default async function SettingsPage() {
  const session = await getSession();
  const isAdmin =
    session?.user?.roleSlug === ROLE_SLUGS.SUPER_ADMIN ||
    session?.user?.roleSlug === ROLE_SLUGS.ADMIN;
  const canUpdateSettings = hasPermission(
    session?.user?.permissions ?? [],
    PERMISSIONS.SETTINGS_UPDATE
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">School configuration and preferences</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><span className="text-muted-foreground">Name:</span> {session?.user?.name}</p>
            <p><span className="text-muted-foreground">Email:</span> {session?.user?.email}</p>
            <p><span className="text-muted-foreground">Role:</span> {session?.user?.roleSlug.replace(/_/g, " ")}</p>
          </CardContent>
        </Card>

        {isAdmin && canUpdateSettings && (
          <Card>
            <CardHeader>
              <CardTitle>School Name</CardTitle>
            </CardHeader>
            <CardContent>
              <SchoolNameEditor currentName={session?.user?.schoolName ?? ""} />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
