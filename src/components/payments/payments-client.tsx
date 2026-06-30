"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, Printer, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { recordManualPayment, initiateMpesaPayment, getStudentForPayment } from "@/actions/payments";
import { processRefund } from "@/actions/refunds";
import { formatKES } from "@/lib/money";

interface PaymentRow {
  id: string;
  amount: string;
  paymentMethod: string;
  paymentStatus: string;
  source: string;
  receiptNo: string | null;
  createdAt: Date;
  student: {
    firstName: string;
    lastName: string;
    admissionNo: string;
    class: { name: string } | null;
  } | null;
}

interface PaymentsPageClientProps {
  initialPayments: PaymentRow[];
  stats: { total: number; count: number; mpesa: number; bursar: number };
  canRefund: boolean;
  total: number;
  page: number;
  limit: number;
  searchQuery: string;
}

function RefundDialog({ paymentId, onDone }: { paymentId: string; onDone: () => void }) {
  const [reason, setReason] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function submit() {
    if (!reason.trim()) {
      setError("Reason is required");
      return;
    }
    startTransition(async () => {
      const res = await processRefund(paymentId, reason);
      if (res.success) {
        onDone();
        window.location.reload();
      } else {
        setError(res.error ?? "Failed");
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-background rounded-xl shadow-xl p-6 w-full max-w-sm space-y-4">
        <h2 className="font-bold text-lg">Process Refund</h2>
        <div>
          <label className="block text-sm font-medium mb-1">Reason</label>
          <Input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Duplicate payment, overpayment…"
          />
          {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
        </div>
        <div className="flex gap-2">
          <Button onClick={submit} disabled={pending} className="flex-1">
            {pending ? "Processing…" : "Confirm Refund"}
          </Button>
          <Button variant="outline" onClick={onDone} disabled={pending}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}

const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive" | "warning"> = {
  success: "default",
  refunded: "secondary",
  failed: "destructive",
  pending: "warning",
};

export function PaymentsPageClient({
  initialPayments,
  stats,
  canRefund,
  total,
  page,
  limit,
  searchQuery,
}: PaymentsPageClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState(searchQuery);
  const [admissionNo, setAdmissionNo] = useState("");
  const [studentData, setStudentData] =
    useState<Awaited<ReturnType<typeof getStudentForPayment>>>(null);
  const [amount, setAmount] = useState("");
  const [phone, setPhone] = useState("");
  const [method, setMethod] = useState<"cash" | "bank" | "cheque">("cash");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const [refundTarget, setRefundTarget] = useState<string | null>(null);

  const totalPages = Math.ceil(total / limit);

  function navigatePage(p: number) {
    const qs = new URLSearchParams();
    if (search.trim()) qs.set("q", search.trim());
    if (p > 1) qs.set("page", String(p));
    router.push(`/payments${qs.toString() ? `?${qs.toString()}` : ""}`);
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (search.trim()) qs.set("q", search.trim());
    router.push(`/payments${qs.toString() ? `?${qs.toString()}` : ""}`);
  }

  function lookupStudent() {
    startTransition(async () => {
      const data = await getStudentForPayment(admissionNo);
      setStudentData(data);
      if (data?.guardian?.phone) setPhone(data.guardian.phone);
      if (!data) setMessage("Student not found");
      else setMessage("");
    });
  }

  function submitManual() {
    if (!studentData?.student) return;
    const fd = new FormData();
    fd.set("studentId", studentData.student.id);
    fd.set("amount", amount);
    fd.set("paymentMethod", method);
    if (phone) fd.set("guardianPhone", phone);
    if (studentData.guardian) {
      fd.set(
        "guardianName",
        `${studentData.guardian.firstName} ${studentData.guardian.lastName}`
      );
    }
    startTransition(async () => {
      const result = await recordManualPayment(fd);
      if (result.success) {
        setMessage(`Payment recorded. Balance: ${formatKES(result.balance ?? 0)}`);
        window.location.reload();
      } else {
        setMessage(result.error ?? "Failed");
      }
    });
  }

  function submitMpesa() {
    if (!studentData?.student) return;
    const fd = new FormData();
    fd.set("studentId", studentData.student.id);
    fd.set("amount", amount);
    fd.set("phone", phone);
    startTransition(async () => {
      const result = await initiateMpesaPayment(fd);
      if (result.success) {
        setMessage(result.customerMessage ?? "STK push sent");
      } else {
        setMessage(result.error ?? "Failed");
      }
    });
  }

  return (
    <div className="space-y-6">
      {refundTarget && (
        <RefundDialog paymentId={refundTarget} onDone={() => setRefundTarget(null)} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Payments</h1>
          <p className="text-muted-foreground">Record fees, M-Pesa STK push, and view transactions</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "Total Collected", value: formatKES(stats.total) },
          { label: "Transactions", value: stats.count.toString() },
          { label: "M-Pesa", value: formatKES(stats.mpesa) },
          { label: "Bursar/Bank", value: formatKES(stats.bursar) },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <p className="text-xl font-bold">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Record Payment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Input
              placeholder="Admission number e.g. ADM-2026-0001"
              value={admissionNo}
              onChange={(e) => setAdmissionNo(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && lookupStudent()}
              className="max-w-xs"
            />
            <Button onClick={lookupStudent} disabled={pending}>
              <Search className="mr-2 h-4 w-4" />
              Lookup
            </Button>
          </div>

          {studentData?.student && (
            <div className="rounded-lg border bg-muted/40 p-4">
              <p className="font-medium">
                {studentData.student.firstName} {studentData.student.lastName}
              </p>
              <p className="text-sm text-muted-foreground">
                {studentData.student.admissionNo} ·{" "}
                {studentData.student.class?.name ?? "No class"}
              </p>
              <p className="mt-2 text-sm">
                Balance:{" "}
                <span className="font-semibold text-amber-600">
                  {formatKES(studentData.balance)}
                </span>
                {" · "}Paid: {formatKES(studentData.paid)}
              </p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium">Amount (KES)</label>
              <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Parent Phone</label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0712345678"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Method</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as typeof method)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                <option value="cash">Cash</option>
                <option value="bank">Bank</option>
                <option value="cheque">Cheque</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              onClick={submitManual}
              disabled={pending || !studentData?.student}
            >
              Record Manual Payment
            </Button>
            <Button
              variant="outline"
              onClick={submitMpesa}
              disabled={pending || !studentData?.student}
            >
              Send M-Pesa STK Push
            </Button>
          </div>

          {message && <p className="text-sm text-muted-foreground">{message}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle>Recent Transactions</CardTitle>
          <form onSubmit={submitSearch} className="flex gap-2">
            <Input
              placeholder="Search student, receipt…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-xs"
            />
            <Button type="submit" variant="secondary" size="sm">
              Search
            </Button>
          </form>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 pr-4 font-medium">Student</th>
                  <th className="pb-2 pr-4 font-medium">Amount</th>
                  <th className="pb-2 pr-4 font-medium">Method</th>
                  <th className="pb-2 pr-4 font-medium">Status</th>
                  <th className="pb-2 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {initialPayments.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-3 pr-4">
                      <p className="font-medium">
                        {p.student
                          ? `${p.student.firstName} ${p.student.lastName}`
                          : "—"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {p.student?.admissionNo}
                      </p>
                    </td>
                    <td className="py-3 pr-4 font-medium">
                      {formatKES(parseFloat(p.amount))}
                    </td>
                    <td className="py-3 pr-4 capitalize">{p.source}</td>
                    <td className="py-3 pr-4">
                      <Badge variant={STATUS_VARIANT[p.paymentStatus] ?? "secondary"}>
                        {p.paymentStatus}
                      </Badge>
                    </td>
                    <td className="py-3">
                      <div className="flex gap-1">
                        {p.paymentStatus === "success" && (
                          <a
                            href={`/api/receipts/${p.id}`}
                            target="_blank"
                            rel="noopener"
                            title="Print Receipt"
                          >
                            <Button variant="ghost" size="sm">
                              <Printer className="h-4 w-4" />
                            </Button>
                          </a>
                        )}
                        {canRefund && p.paymentStatus === "success" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Refund"
                            onClick={() => setRefundTarget(p.id)}
                          >
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t pt-4 mt-4">
              <p className="text-sm text-muted-foreground">
                Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigatePage(page - 1)}
                  disabled={page <= 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </Button>
                <span className="text-sm font-medium">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigatePage(page + 1)}
                  disabled={page >= totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
