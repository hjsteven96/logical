import { addDays, format, parseISO, startOfWeek } from "date-fns";
import { ko } from "date-fns/locale";

import { WorkScheduleCalendar } from "@/components/work-schedule/work-schedule-calendar";
import { requireUser } from "@/lib/auth";
import { readDb } from "@/lib/data-access";

const DAY_LABELS = ["월", "화", "수", "목", "금", "토", "일"];
const DAY_CODES = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

interface WorkSchedulePageProps {
  searchParams: Promise<{
    week?: string;
  }>;
}

export default async function WorkSchedulePage({ searchParams }: WorkSchedulePageProps) {
  const session = await requireUser(["TEACHER"]);

  if (!session.teacherProfileId) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">출근 요일 관리</h1>
        <p className="text-sm text-muted-foreground">선생님 프로필을 찾을 수 없습니다.</p>
      </div>
    );
  }

  const params = await searchParams;
  const today = new Date();
  const baseDate = params.week ? parseISO(params.week) : today;
  const weekStart = startOfWeek(baseDate, { weekStartsOn: 1 });
  const weekStartISO = format(weekStart, "yyyy-MM-dd");
  const weekDays = Array.from({ length: 7 }, (_, idx) => addDays(weekStart, idx));

  const db = await readDb();

  // Get current week's schedule
  const currentSchedule = db.teacherWorkSchedules.find(
    (schedule) =>
      schedule.teacherId === session.teacherProfileId &&
      schedule.weekStartDate === weekStartISO
  );

  // Get previous week's schedule to use as default
  const prevWeekStart = addDays(weekStart, -7);
  const prevWeekStartISO = format(prevWeekStart, "yyyy-MM-dd");
  const previousSchedule = db.teacherWorkSchedules.find(
    (schedule) =>
      schedule.teacherId === session.teacherProfileId &&
      schedule.weekStartDate === prevWeekStartISO
  );

  const prevWeek = format(prevWeekStart, "yyyy-MM-dd");
  const nextWeek = format(addDays(weekStart, 7), "yyyy-MM-dd");

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">출근 요일 관리</h1>
          <p className="text-sm text-muted-foreground">
            주별로 근무 가능한 날짜를 미리 표시할 수 있습니다.
          </p>
        </div>
      </section>

      <WorkScheduleCalendar
        teacherId={session.teacherProfileId}
        weekStartISO={weekStartISO}
        weekDays={weekDays}
        dayLabels={DAY_LABELS}
        dayCodes={DAY_CODES}
        currentSchedule={currentSchedule?.availableDays ?? previousSchedule?.availableDays ?? []}
        prevWeekLink={`/work-schedule?week=${prevWeek}`}
        nextWeekLink={`/work-schedule?week=${nextWeek}`}
      />
    </div>
  );
}
