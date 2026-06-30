import { Suspense } from "react";
import { getFeeStructures, getFeeSetupData, createFeeStructure, assignFeesToStudents } from "@/actions/fees";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatKES } from "@/lib/money";

async function AssignButton() {
  return (
    <form action={assignFeesToStudents as unknown as () => Promise<void>}>
      <Button type="submit" variant="outline">
        Assign Fees to Active Students
      </Button>
    </form>
  );
}

async function FeeStructureList() {
  const structures = await getFeeStructures();

  if (!structures.length) {
    return <p className="text-sm text-muted-foreground">No fee structures yet. Create one below.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="pb-2 pr-4 font-medium">Name</th>
            <th className="pb-2 pr-4 font-medium">Class</th>
            <th className="pb-2 pr-4 font-medium">Term</th>
            <th className="pb-2 font-medium">Total</th>
          </tr>
        </thead>
        <tbody>
          {structures.map((s) => (
            <tr key={s.id} className="border-b last:border-0">
              <td className="py-3 pr-4 font-medium">{s.name}</td>
              <td className="py-3 pr-4">{s.class?.name}</td>
              <td className="py-3 pr-4">{s.term?.name}</td>
              <td className="py-3 font-medium">{formatKES(s.totalAmount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function CreateStructureForm() {
  const { terms: termList, classes: classList } = await getFeeSetupData();

  return (
    <form action={createFeeStructure as unknown as (fd: FormData) => Promise<void>} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className="mb-1 block text-sm font-medium">Structure Name</label>
        <Input name="name" placeholder="Term 1 — Form 1 Fees" required />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Class</label>
        <select name="classId" required className="w-full rounded-md border bg-background px-3 py-2 text-sm">
          <option value="">Select class</option>
          {classList.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Term</label>
        <select name="termId" required className="w-full rounded-md border bg-background px-3 py-2 text-sm">
          <option value="">Select term</option>
          {termList.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Tuition (KES)</label>
        <Input name="tuition" type="number" min="0" placeholder="20000" required />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Activity Fee (KES)</label>
        <Input name="activity" type="number" min="0" placeholder="2000" />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Lunch Fee (KES)</label>
        <Input name="lunch" type="number" min="0" placeholder="3000" />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit">Create Fee Structure</Button>
      </div>
    </form>
  );
}

export default function FeesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Fee Structures</h1>
          <p className="text-muted-foreground">Term-based fee structures per class</p>
        </div>
        <AssignButton />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Structures</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div className="h-32 animate-pulse rounded bg-muted" />}>
            <FeeStructureList />
          </Suspense>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Create Fee Structure</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div className="h-48 animate-pulse rounded bg-muted" />}>
            <CreateStructureForm />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
