import Link from "next/link";
import { addDays, format, parseISO, startOfWeek } from "date-fns";
import { ko } from "date-fns/locale";

import { RoomAssignmentsBoard } from "@/components/offline-shifts/room-assignments-board";
import { TeacherAvailabilityOverview } from "@/components/offline-shifts/teacher-availability-overview";
import { getRoomAssignmentsForWeek, getTeachersOverview } from "@/lib/queries";
import { readDb } from "@/lib/data-access";

interface PageProps {
  searchParams: Promise<{
    week?: string;
  }>;
}

export default async function OfflineShiftsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const today = new Date();
  const baseDate = params.week ? parseISO(params.week) : today;
  const weekStart = startOfWeek(baseDate, { weekStartsOn: 1 });
  const weekStartISO = format(weekStart, "yyyy-MM-dd");
  const prevWeek = format(addDays(weekStart, -7), "yyyy-MM-dd");
  const nextWeek = format(addDays(weekStart, 7), "yyyy-MM-dd");

  const [schedule, teachers, db] = await Promise.all([
    getRoomAssignmentsForWeek(weekStartISO),
    getTeachersOverview(),
    readDb(),
  ]);
  const offlineTeachers = teachers.filter((teacher) => teacher.isOffline).map((teacher) => ({
    id: teacher.id,
    name: teacher.name,
  }));

  // Get work schedules for this week
  const workSchedules = db.teacherWorkSchedules.filter((ws) => ws.weekStartDate === weekStartISO);

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">오프라인 근무 관리</h1>
          <p className="text-sm text-muted-foreground">오프라인 선생님의 주간 근무표를 관리합니다.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Link href={`/offline-shifts?week=${prevWeek}`} className="text-primary">
            ◀ 이전 주
          </Link>
          <span className="font-semibold">
            {format(weekStart, "MM.dd", { locale: ko })} ~ {format(addDays(weekStart, 6), "MM.dd", { locale: ko })}
          </span>
          <Link href={`/offline-shifts?week=${nextWeek}`} className="text-primary">
            다음 주 ▶
          </Link>
        </div>
      </section>
      <RoomAssignmentsBoard days={schedule} teacherOptions={offlineTeachers} weekStartISO={weekStartISO} />
      <TeacherAvailabilityOverview
        teachers={teachers.filter((t) => t.isOffline)}
        workSchedules={workSchedules}
        schedule={schedule}
      />
    </div>
  );
}
