"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import { updateStudent, deleteStudent } from "@/actions/students";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fullName, formatDate } from "@/lib/utils";

interface StudentDetailFormProps {
  student: {
    id: string;
    admissionNo: string;
    firstName: string;
    lastName: string;
    gender: string | null;
    dateOfBirth: string | null;
    classId: string | null;
    streamId: string | null;
    status: string;
    notes: string | null;
    enrolledAt: string | null;
    class: { name: string } | null;
    stream: { name: string } | null;
  };
  classes: Array<{
    id: string;
    name: string;
    streams: Array<{ id: string; name: string }>;
  }>;
  canUpdate: boolean;
  canDelete: boolean;
}

export function StudentDetailForm({
  student,
  classes,
  canUpdate,
  canDelete,
}: StudentDetailFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [selectedClass, setSelectedClass] = useState(student.classId ?? "");

  const streams = classes.find((c) => c.id === selectedClass)?.streams ?? [];

  function handleUpdate(formData: FormData) {
    setError("");
    startTransition(async () => {
      const result = await updateStudent(student.id, formData);
      if (!result.success) {
        setError(result.error ?? "Failed to update student");
        return;
      }
      router.refresh();
    });
  }

  function handleDelete() {
    if (!confirm("Are you sure you want to delete this student?")) return;
    startTransition(async () => {
      const result = await deleteStudent(student.id);
      if (!result.success) {
        setError(result.error ?? "Failed to delete student");
        return;
      }
      router.push("/students");
      router.refresh();
    });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/students">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">
              {fullName(student.firstName, student.lastName)}
            </h1>
            <Badge>{student.status}</Badge>
          </div>
          <p className="font-mono text-sm text-muted-foreground">{student.admissionNo}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile Details</CardTitle>
        </CardHeader>
        <CardContent>
          {canUpdate ? (
            <form action={handleUpdate} className="space-y-4">
              {error && (
                <div className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input id="firstName" name="firstName" defaultValue={student.firstName} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input id="lastName" name="lastName" defaultValue={student.lastName} required />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select id="gender" name="gender" defaultValue={student.gender ?? ""}>
                    <option value="">Select...</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Date of Birth</Label>
                  <Input
                    id="dateOfBirth"
                    name="dateOfBirth"
                    type="date"
                    defaultValue={student.dateOfBirth ?? ""}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="classId">Class</Label>
                  <Select
                    id="classId"
                    name="classId"
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                  >
                    <option value="">Select class...</option>
                    {classes.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="streamId">Stream</Label>
                  <Select id="streamId" name="streamId" defaultValue={student.streamId ?? ""}>
                    <option value="">Select stream...</option>
                    {streams.map((stream) => (
                      <option key={stream.id} value={stream.id}>
                        {stream.name}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select id="status" name="status" defaultValue={student.status}>
                  <option value="active">Active</option>
                  <option value="graduated">Graduated</option>
                  <option value="transferred">Transferred</option>
                  <option value="suspended">Suspended</option>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" name="notes" rows={3} defaultValue={student.notes ?? ""} />
              </div>

              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </form>
          ) : (
            <dl className="grid gap-4 sm:grid-cols-2 text-sm">
              <div>
                <dt className="text-muted-foreground">Class</dt>
                <dd className="font-medium">{student.class?.name ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Stream</dt>
                <dd className="font-medium">{student.stream?.name ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Enrolled</dt>
                <dd className="font-medium">{formatDate(student.enrolledAt)}</dd>
              </div>
            </dl>
          )}
        </CardContent>
      </Card>

      {canDelete && (
        <Card className="border-destructive/30">
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="font-medium text-destructive">Delete Student</p>
              <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
            </div>
            <Button variant="destructive" onClick={handleDelete} disabled={isPending}>
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
