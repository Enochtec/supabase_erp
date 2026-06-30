import { Suspense } from "react";
import { getGuardians, getStudentsForLinking, createGuardian } from "@/actions/guardians";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

async function GuardianList() {
  const { guardians } = await getGuardians();

  if (!guardians.length) {
    return <p className="text-sm text-muted-foreground">No guardians registered yet.</p>;
  }

  return (
    <div className="space-y-4">
      {guardians.map((g) => (
        <div key={g.id} className="rounded-lg border p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-medium">
                {g.firstName} {g.lastName}
              </p>
              <p className="text-sm text-muted-foreground">{g.phone}</p>
              {g.email && <p className="text-sm text-muted-foreground">{g.email}</p>}
            </div>
            <div className="flex gap-2">
              {g.portalEnabled && <Badge>Portal Access</Badge>}
              <Badge variant="secondary">{g.students.length} student(s)</Badge>
            </div>
          </div>
          {g.students.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {g.students.map((sg) => (
                <span key={sg.id} className="rounded-md bg-muted px-2 py-1 text-xs">
                  {sg.student.firstName} {sg.student.lastName} ({sg.student.admissionNo}) ·{" "}
                  {sg.relationship}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

async function CreateGuardianForm() {
  const students = await getStudentsForLinking();

  return (
    <form
      action={createGuardian as unknown as (fd: FormData) => Promise<void>}
      className="grid gap-4 sm:grid-cols-2"
    >
      <div>
        <label className="mb-1 block text-sm font-medium">First Name</label>
        <Input name="firstName" required />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Last Name</label>
        <Input name="lastName" required />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Phone</label>
        <Input name="phone" required placeholder="0712345678" />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Email</label>
        <Input name="email" type="email" />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Link to Student</label>
        <select name="studentId" className="w-full rounded-md border bg-background px-3 py-2 text-sm">
          <option value="">Optional</option>
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.firstName} {s.lastName} ({s.admissionNo})
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Relationship</label>
        <select
          name="relationship"
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
        >
          <option value="father">Father</option>
          <option value="mother">Mother</option>
          <option value="guardian">Guardian</option>
          <option value="other">Other</option>
        </select>
      </div>
      <div className="flex items-center gap-4 sm:col-span-2">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isPrimary" defaultChecked />
          Primary contact
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="portalEnabled" />
          Enable parent portal
        </label>
      </div>
      <div className="sm:col-span-2">
        <Button type="submit">Add Guardian</Button>
      </div>
    </form>
  );
}

export default function GuardiansPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Guardians</h1>
        <p className="text-muted-foreground">
          Parent profiles, multi-student linking, and portal access
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Register Guardian</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div className="h-48 animate-pulse rounded bg-muted" />}>
            <CreateGuardianForm />
          </Suspense>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Guardians</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div className="h-32 animate-pulse rounded bg-muted" />}>
            <GuardianList />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
