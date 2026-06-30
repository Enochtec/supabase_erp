import dynamic from "next/dynamic";
import { getClassesAndStreams } from "@/actions/students";

const StudentForm = dynamic(
  () => import("@/components/students/student-form").then((m) => m.StudentForm),
  {
    loading: () => <div className="h-96 animate-pulse rounded-lg bg-muted" />,
  }
);

export default async function NewStudentPage() {
  const classes = await getClassesAndStreams();
  return <StudentForm classes={classes} />;
}
