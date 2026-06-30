import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { DashboardProviders } from "@/components/providers/dashboard-providers";
import { getSession } from "@/lib/session";

export default async function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.user) redirect("/login");

  return (
    <DashboardProviders>
      <AppShell
        permissions={session.user.permissions}
        userName={session.user.name}
        userRole={session.user.roleSlug.replace(/_/g, " ")}
        schoolName={session.user.schoolName}
      >
        {children}
      </AppShell>
    </DashboardProviders>
  );
}
