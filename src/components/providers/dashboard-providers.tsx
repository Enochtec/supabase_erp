import { AuthProvider } from "@/components/providers/session-provider";

export function DashboardProviders({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
