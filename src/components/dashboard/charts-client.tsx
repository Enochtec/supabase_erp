"use client";

import dynamic from "next/dynamic";

const ChartSkeleton = ({ height = 280 }: { height?: number }) => (
  <div className={`animate-pulse rounded bg-muted`} style={{ height }} />
);

export const CollectionTrendChart = dynamic(
  () => import("./charts").then((m) => ({ default: m.CollectionTrendChart })),
  { ssr: false, loading: () => <ChartSkeleton height={280} /> }
);

export const ClassCollectionChart = dynamic(
  () => import("./charts").then((m) => ({ default: m.ClassCollectionChart })),
  { ssr: false, loading: () => <ChartSkeleton height={280} /> }
);

export const PaymentSourceChart = dynamic(
  () => import("./charts").then((m) => ({ default: m.PaymentSourceChart })),
  { ssr: false, loading: () => <ChartSkeleton height={220} /> }
);
