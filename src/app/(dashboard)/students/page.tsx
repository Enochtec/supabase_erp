import Link from "next/link";
import { Plus, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { getStudents } from "@/actions/students";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { fullName, formatDate } from "@/lib/utils";
import { getSession } from "@/lib/session";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";

const STATUS_VARIANT: Record<string, "success" | "warning" | "destructive" | "secondary"> = {
  active: "success",
  graduated: "secondary",
  transferred: "warning",
  suspended: "destructive",
};

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const session = await getSession();
  const canCreate = hasPermission(session!.user.permissions, PERMISSIONS.STUDENTS_CREATE);

  const page = Math.max(1, parseInt(params.page ?? "1", 10));
  const { students, total, limit } = await getStudents(params.q, params.status, page);

  const totalPages = Math.ceil(total / limit);
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  const buildUrl = (p: number) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set("q", params.q);
    if (params.status) qs.set("status", params.status);
    if (p > 1) qs.set("page", String(p));
    const str = qs.toString();
    return `/students${str ? `?${str}` : ""}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Students</h1>
          <p className="text-muted-foreground">Manage student enrollment and records</p>
        </div>
        {canCreate && (
          <Link href="/students/new">
            <Button>
              <Plus className="h-4 w-4" />
              Register Student
            </Button>
          </Link>
        )}
      </div>

      <Card>
        <CardHeader>
          <form className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                name="q"
                defaultValue={params.q ?? ""}
                placeholder="Search by name or admission number..."
                className="h-10 w-full rounded-lg border border-input bg-background pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <select
              name="status"
              defaultValue={params.status ?? "all"}
              className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="graduated">Graduated</option>
              <option value="transferred">Transferred</option>
              <option value="suspended">Suspended</option>
            </select>
            <Button type="submit" variant="secondary">
              Filter
            </Button>
          </form>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-left">
                  <th className="px-6 py-3 font-medium">Admission No</th>
                  <th className="px-6 py-3 font-medium">Name</th>
                  <th className="px-6 py-3 font-medium hidden md:table-cell">Class</th>
                  <th className="px-6 py-3 font-medium hidden lg:table-cell">Enrolled</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                      No students found. Register your first student to get started.
                    </td>
                  </tr>
                ) : (
                  students.map((student) => (
                    <tr
                      key={student.id}
                      className="border-b border-border transition-colors hover:bg-muted/30"
                    >
                      <td className="px-6 py-4 font-mono text-xs font-medium">
                        {student.admissionNo}
                      </td>
                      <td className="px-6 py-4 font-medium">
                        {fullName(student.firstName, student.lastName)}
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell text-muted-foreground">
                        {student.class?.name ?? "—"}
                        {student.stream ? ` · ${student.stream.name}` : ""}
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell text-muted-foreground">
                        {formatDate(student.enrolledAt)}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={STATUS_VARIANT[student.status] ?? "secondary"}>
                          {student.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/students/${student.id}`}
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t px-6 py-4">
              <p className="text-sm text-muted-foreground">
                Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total} students
              </p>
              <div className="flex items-center gap-2">
                <Link href={buildUrl(page - 1)}>
                  <Button variant="outline" size="sm" disabled={!hasPrev}>
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </Button>
                </Link>
                <span className="text-sm font-medium">
                  Page {page} of {totalPages}
                </span>
                <Link href={buildUrl(page + 1)}>
                  <Button variant="outline" size="sm" disabled={!hasNext}>
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
