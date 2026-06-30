import { Suspense } from "react";
import { getDefaultersReport, getCollectionReport } from "@/actions/reports";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatKES } from "@/lib/money";
import { getSession } from "@/lib/session";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";

async function CollectionSummary() {
  const [daily, weekly, monthly, annual] = await Promise.all([
    getCollectionReport("daily"),
    getCollectionReport("weekly"),
    getCollectionReport("monthly"),
    getCollectionReport("annual"),
  ]);

  const periods = [
    { label: "Today", ...daily },
    { label: "This Week", ...weekly },
    { label: "This Month", ...monthly },
    { label: "This Year", ...annual },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {periods.map((p) => (
        <Card key={p.label}>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">{p.label}</p>
            <p className="text-xl font-bold">{formatKES(p.total)}</p>
            <p className="text-xs text-muted-foreground">{p.count} payments</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

async function DefaultersTable() {
  const defaulters = await getDefaultersReport();

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="pb-2 pr-4 font-medium">Student</th>
            <th className="pb-2 pr-4 font-medium">Expected</th>
            <th className="pb-2 pr-4 font-medium">Paid</th>
            <th className="pb-2 font-medium">Balance</th>
          </tr>
        </thead>
        <tbody>
          {defaulters.length === 0 ? (
            <tr>
              <td colSpan={4} className="py-6 text-center text-muted-foreground">
                No defaulters — all balances cleared
              </td>
            </tr>
          ) : (
            defaulters.map((d) => (
              <tr key={d.admissionNo} className="border-b last:border-0">
                <td className="py-3 pr-4">
                  <p className="font-medium">{d.studentName}</p>
                  <p className="text-xs text-muted-foreground">{d.admissionNo}</p>
                </td>
                <td className="py-3 pr-4">{formatKES(d.expected)}</td>
                <td className="py-3 pr-4">{formatKES(d.paid)}</td>
                <td className="py-3 font-medium text-amber-600">{formatKES(d.balance)}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

async function ExportPanel() {
  const session = await getSession();
  const canExport = hasPermission(session?.user?.permissions ?? [], PERMISSIONS.REPORTS_EXPORT);
  if (!canExport) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Export</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm font-medium mb-2">Defaulters List</p>
          <a href="/api/exports/defaulters" download>
            <Button variant="outline" size="sm">
              Download Defaulters CSV
            </Button>
          </a>
        </div>
        <div>
          <p className="text-sm font-medium mb-2">Collections Report</p>
          <div className="flex flex-wrap gap-2">
            {(["daily", "weekly", "monthly", "annual"] as const).map((period) => (
              <a key={period} href={`/api/exports/collections?period=${period}`} download>
                <Button variant="outline" size="sm" className="capitalize">
                  {period}
                </Button>
              </a>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Financial Reports</h1>
        <p className="text-muted-foreground">Collections, defaulters, and payment history</p>
      </div>

      <Suspense fallback={<div className="h-24 animate-pulse rounded bg-muted" />}>
        <CollectionSummary />
      </Suspense>

      <Card>
        <CardHeader>
          <CardTitle>Defaulters Report</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div className="h-48 animate-pulse rounded bg-muted" />}>
            <DefaultersTable />
          </Suspense>
        </CardContent>
      </Card>

      <Suspense fallback={null}>
        <ExportPanel />
      </Suspense>
    </div>
  );
}
