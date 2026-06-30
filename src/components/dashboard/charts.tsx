"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = ["#000080", "#059669", "#d97706", "#4040c0", "#8b5cf6"];

interface TrendChartProps {
  data: { label: string; total: number }[];
}

export function CollectionTrendChart({ data }: TrendChartProps) {
  if (!data.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        No collection data yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
        <XAxis dataKey="label" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
        <Tooltip formatter={(v: number) => [`KES ${v.toLocaleString()}`, "Collected"]} />
        <Line type="monotone" dataKey="total" stroke="#059669" strokeWidth={2.5} dot={{ r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

interface ClassChartProps {
  data: { className: string; collected: number; outstanding: number }[];
}

export function ClassCollectionChart({ data }: ClassChartProps) {
  if (!data.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        No class data yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
        <XAxis dataKey="className" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
        <Tooltip formatter={(v: number) => `KES ${v.toLocaleString()}`} />
        <Bar dataKey="collected" fill="#059669" radius={[4, 4, 0, 0]} name="Collected" />
        <Bar dataKey="outstanding" fill="#d97706" radius={[4, 4, 0, 0]} name="Outstanding" />
      </BarChart>
    </ResponsiveContainer>
  );
}

interface SourceChartProps {
  data: { source: string; total: number }[];
}

export function PaymentSourceChart({ data }: SourceChartProps) {
  if (!data.length) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
        No payment sources yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} dataKey="total" nameKey="source" cx="50%" cy="50%" outerRadius={80} label>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(v: number) => `KES ${v.toLocaleString()}`} />
      </PieChart>
    </ResponsiveContainer>
  );
}
