import dynamic from "next/dynamic";
import { getPayments, getPaymentStats } from "@/actions/payments";
import { getSession } from "@/lib/session";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";

const PaymentsPageClient = dynamic(
  () => import("@/components/payments/payments-client").then((m) => m.PaymentsPageClient),
  {
    loading: () => (
      <div className="space-y-6">
        <div className="h-10 w-48 animate-pulse rounded bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
        <div className="h-96 animate-pulse rounded-lg bg-muted" />
      </div>
    ),
  }
);

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10));
  const search = params.q ?? "";

  const [{ payments, total, limit }, stats, session] = await Promise.all([
    getPayments(search, page),
    getPaymentStats(),
    getSession(),
  ]);

  const canRefund = hasPermission(session?.user?.permissions ?? [], PERMISSIONS.PAYMENTS_REFUND);

  return (
    <PaymentsPageClient
      initialPayments={payments}
      stats={stats}
      canRefund={canRefund}
      total={total}
      page={page}
      limit={limit}
      searchQuery={search}
    />
  );
}
