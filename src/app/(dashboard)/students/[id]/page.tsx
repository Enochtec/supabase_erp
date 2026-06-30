import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import { getStudent, getClassesAndStreams } from "@/actions/students";
import { getSession } from "@/lib/session";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";

const StudentDetailForm = dynamic(
  () => import("@/components/students/student-detail-form").then((m) => m.StudentDetailForm),
  {
    loading: () => <div className="h-96 animate-pulse rounded-lg bg-muted" />,
  }
);

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  const [student, classes] = await Promise.all([getStudent(id), getClassesAndStreams()]);

  if (!student) notFound();

  return (
    <StudentDetailForm
      student={student}
      classes={classes}
      canUpdate={hasPermission(session!.user.permissions, PERMISSIONS.STUDENTS_UPDATE)}
      canDelete={hasPermission(session!.user.permissions, PERMISSIONS.STUDENTS_DELETE)}
    />
  );
}
