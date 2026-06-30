import { Suspense } from "react";
import {
  Banknote,
  GraduationCap,
  TrendingUp,
  Wallet,
  AlertCircle,
  Clock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDashboardStats, getCollectionTrends, getClassWiseStats, getRecentPayments } from "@/actions/dashboard";
import { formatKES } from "@/lib/money";
// Charts are lazy-loaded client-side — Recharts bundle stays out of initial HTML
import {
  CollectionTrendChart,
  ClassCollectionChart,
  PaymentSourceChart,
} from "@/components/dashboard/charts-client";

// ── Section 1: KPI cards — fastest query, streams first ────────────────────
async function DashboardKPIs() {
  const stats = await getDashboardStats();

  const cards = [
    {
      title: "Total Students",
      value: stats.totalStudents.toLocaleString(),
      subtitle: `${stats.activeStudents} active enrolled`,
      icon: GraduationCap,
      color: "text-primary",
    },
    {
      title: "Fee Expected",
      value: formatKES(stats.totalExpected),
      subtitle: "Current term obligations",
      icon: Wallet,
      color: "text-blue-600",
    },
    {
      title: "Fee Collected",
      value: formatKES(stats.totalCollected),
      subtitle: "All successful payments",
      icon: TrendingUp,
      color: "text-emerald-600",
    },
    {
      title: "Outstanding",
      value: formatKES(stats.outstanding),
      subtitle: "Balances remaining",
      icon: AlertCircle,
      color: "text-amber-600",
    },
    {
      title: "Today's Collections",
      value: formatKES(stats.todayCollections),
      subtitle: `${stats.todayCount} transactions today`,
      icon: Banknote,
      color: "text-secondary",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map((card) => (
        <Card key={card.title} className="animate-fade-in transition-shadow hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <card.icon className={`h-5 w-5 ${card.color}`} />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tracking-tight">{card.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{card.subtitle}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ── Section 2: Collection trend + payment source charts ─────────────────────
async function DashboardTrendCharts() {
  const trends = await getCollectionTrends();

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Fee Collection Trends (7 days)</CardTitle>
        </CardHeader>
        <CardContent>
          <CollectionTrendChart data={trends.daily} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment Sources</CardTitle>
        </CardHeader>
        <CardContent>
          <PaymentSourceChart data={trends.sources} />
        </CardContent>
      </Card>
    </div>
  );
}

// ── Section 3: Class collection bar chart + progress bars ───────────────────
async function DashboardClassStats() {
  const classStats = await getClassWiseStats();

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Class-wise Collection</CardTitle>
        </CardHeader>
        <CardContent>
          <ClassCollectionChart data={classStats} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Class Collection Progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {classStats.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Assign fee structures to see progress
            </p>
          ) : (
            classStats.map((c) => (
              <div key={c.className} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{c.className}</span>
                  <span className="text-muted-foreground">{c.percentage}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${c.percentage}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {formatKES(c.collected)} of {formatKES(c.expected)} · {c.studentCount} students
                </p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ── Section 4: Recent transactions ─────────────────────────────────────────
async function DashboardRecentPayments() {
  const recentPayments = await getRecentPayments();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Recent Transactions
        </CardTitle>
      </CardHeader>
      <CardContent>
        {recentPayments.length === 0 ? (
          <p className="text-sm text-muted-foreground">No payments recorded yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 pr-4 font-medium">Student</th>
                  <th className="pb-2 pr-4 font-medium">Class</th>
                  <th className="pb-2 pr-4 font-medium">Amount</th>
                  <th className="pb-2 font-medium">Method</th>
                </tr>
              </thead>
              <tbody>
                {recentPayments.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-3 pr-4">
                      <p className="font-medium">{p.studentName}</p>
                      <p className="text-xs text-muted-foreground">{p.admissionNo}</p>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">{p.className || "—"}</td>
                    <td className="py-3 pr-4 font-medium text-emerald-600">
                      {formatKES(p.amount)}
                    </td>
                    <td className="py-3 capitalize text-muted-foreground">{p.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ── Skeleton components ─────────────────────────────────────────────────────
const KPISkeleton = () => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
    {[1, 2, 3, 4, 5].map((i) => (
      <Card key={i} className="h-32 animate-pulse bg-muted" />
    ))}
  </div>
);

const ChartsSkeleton = () => (
  <div className="grid gap-6 lg:grid-cols-2">
    {[1, 2].map((i) => (
      <Card key={i} className="h-64 animate-pulse bg-muted" />
    ))}
  </div>
);

const TableSkeleton = () => <Card className="h-48 animate-pulse bg-muted" />;

// ── Page ────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Real-time fee collection analytics and school financial overview
        </p>
      </div>

      {/* KPI cards stream first — fastest query (<100ms on cache hit) */}
      <Suspense fallback={<KPISkeleton />}>
        <DashboardKPIs />
      </Suspense>

      {/* Collection trends stream independently */}
      <Suspense fallback={<ChartsSkeleton />}>
        <DashboardTrendCharts />
      </Suspense>

      {/* Class stats stream independently */}
      <Suspense fallback={<ChartsSkeleton />}>
        <DashboardClassStats />
      </Suspense>

      {/* Recent transactions stream last */}
      <Suspense fallback={<TableSkeleton />}>
        <DashboardRecentPayments />
      </Suspense>
    </div>
  );
}
