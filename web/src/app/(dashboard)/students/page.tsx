import { AddStudentDialog } from "@/components/students/add-student-dialog";
import { StudentTable } from "@/components/students/student-table";
import { getOnlineTeachers, getStudentsOverview } from "@/lib/queries";

export default async function StudentsPage() {
  const students = await getStudentsOverview();
  const onlineTeachers = await getOnlineTeachers();
  const activeCount = students.filter((student) => student.status === "ACTIVE").length;
  const pausedCount = students.filter((student) => student.status === "PAUSED").length;
  const summaryLabel = `재원 ${activeCount}명 · 휴원 ${pausedCount}명`;
  return (
    <div className="space-y-6">
      <section className="flex flex-col items-start justify-between gap-4 md:flex-row">
        <div>
          <h1 className="text-2xl font-semibold">학생 관리</h1>
          <p className="text-sm text-muted-foreground">수강 등록, 출결/숙제 현황을 한눈에 확인</p>
        </div>
      </section>
      <StudentTable
        data={students}
        onlineTeachers={onlineTeachers}
        summaryLabel={summaryLabel}
        actionSlot={<AddStudentDialog onlineTeachers={onlineTeachers} />}
      />
    </div>
  );
}
