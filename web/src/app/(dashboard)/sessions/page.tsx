import Link from "next/link";
import { addDays, format, parseISO, startOfWeek } from "date-fns";
import { ko } from "date-fns/locale";

import { OfflineCalendarBoard, type DayColumn } from "@/components/sessions/offline-calendar-board";
import { getOfflineStudentSchedule, getRoomAssignmentsForWeek, getRoomsOverview } from "@/lib/queries";
import { requireUser } from "@/lib/auth";
import { readDb } from "@/lib/data-access";

const DAY_LABELS = ["월", "화", "수", "목", "금", "토", "일"];
const DAY_CODES = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

interface SessionsPageProps {
  searchParams: Promise<{
    week?: string;
  }>;
}

export default async function SessionsPage({ searchParams }: SessionsPageProps) {
  const session = await requireUser(["SUPER", "STAFF", "TEACHER"]);
  const params = await searchParams;
  const today = new Date();
  const baseDate = params.week ? parseISO(params.week) : today;
  const weekStart = startOfWeek(baseDate, { weekStartsOn: 1 });
  const weekStartISO = format(weekStart, "yyyy-MM-dd");
  const weekDays = Array.from({ length: 7 }, (_, idx) => addDays(weekStart, idx));

  const [offlineSchedule, rooms, roomAssignments, db] = await Promise.all([
    getOfflineStudentSchedule(weekStartISO),
    getRoomsOverview(),
    getRoomAssignmentsForWeek(weekStartISO),
    readDb(),
  ]);

  // For TEACHER role, filter to only show their assigned dates and rooms
  let filteredRoomIds: Set<string> | null = null;
  let filteredDates: Set<string> | null = null;

  if (session.role === "TEACHER" && session.teacherProfileId) {
    const teacherShifts = db.teacherShifts.filter(
      (shift) => shift.teacherId === session.teacherProfileId
    );

    const weekDates = weekDays.map((day) => format(day, "yyyy-MM-dd"));
    const shiftsInWeek = teacherShifts.filter((shift) => weekDates.includes(shift.date));

    filteredRoomIds = new Set(shiftsInWeek.map((shift) => shift.roomId).filter(Boolean) as string[]);
    filteredDates = new Set(shiftsInWeek.map((shift) => shift.date));
  }
  const grouped = offlineSchedule.reduce<Record<string, typeof offlineSchedule>>((acc, entry) => {
    (acc[entry.dayOfWeek] = acc[entry.dayOfWeek] ?? []).push(entry);
    return acc;
  }, {});

  const prevWeek = format(addDays(weekStart, -7), "yyyy-MM-dd");
  const nextWeek = format(addDays(weekStart, 7), "yyyy-MM-dd");

  const roomList = rooms.map((room) => ({
    id: room.id,
    name: room.name,
    capacity: room.capacity ?? Infinity,
  }));
  const teacherAssignmentsMap = new Map<string, { teacherName: string; shiftType: string; startTime: string; endTime: string; id: string }[]>();
  roomAssignments.forEach((day) => {
    day.rooms.forEach((room) => {
      teacherAssignmentsMap.set(
        `${day.date}-${room.roomId}`,
        room.assignments.map((assignment) => ({
          id: assignment.id,
          teacherName: assignment.teacherName,
          shiftType: assignment.shiftType,
          startTime: assignment.startTime,
          endTime: assignment.endTime,
        })),
      );
    });
  });

  const calendarDays: DayColumn[] = weekDays.map((day, index) => {
    const dayCode = DAY_CODES[index];
    const dateISO = format(day, "yyyy-MM-dd");
    const dayEntries = (grouped[dayCode] ?? []).sort((a, b) => a.name.localeCompare(b.name));

    const isTeacherAssignedToDay = filteredDates ? filteredDates.has(dateISO) : true;

    // For teacher role, show all rooms but only show student entries for assigned days
    const roomsForDay = roomList.map((room) => ({
      roomId: room.id,
      roomName: room.name,
      capacity: room.capacity,
      // Only show student entries if teacher is assigned to this day and room
      entries: (isTeacherAssignedToDay && (!filteredRoomIds || filteredRoomIds.has(room.id)))
        ? dayEntries.filter((entry) => entry.roomId === room.id)
        : [],
      teachers: teacherAssignmentsMap.get(`${dateISO}-${room.id}`) ?? [],
    }));

    return {
      code: dayCode,
      label: DAY_LABELS[index],
      displayDate: format(day, "MM/dd"),
      date: dateISO,
      isToday: format(day, "yyyy-MM-dd") === format(today, "yyyy-MM-dd"),
      rooms: roomsForDay,
    };
  });

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">
            {session.role === "TEACHER" ? "내 수업 시간표" : "오프라인 수업 주간 캘린더"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {session.role === "TEACHER"
              ? "본인에게 할당된 수업 일정과 학생들을 확인합니다."
              : "주간 단위로 강의실별 수업을 확인합니다."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Link href={`/sessions?week=${prevWeek}`} className="text-primary">
            ◀ 이전 주
          </Link>
          <span className="font-semibold">
            {format(weekStart, "MM.dd", { locale: ko })} ~ {format(addDays(weekStart, 6), "MM.dd", { locale: ko })}
          </span>
          <Link href={`/sessions?week=${nextWeek}`} className="text-primary">
            다음 주 ▶
          </Link>
        </div>
      </section>

      <OfflineCalendarBoard
        weekStartISO={weekStartISO}
        days={calendarDays}
        isTeacherView={session.role === "TEACHER"}
        teacherAssignedRooms={filteredRoomIds || undefined}
        teacherAssignedDates={filteredDates || undefined}
      />
    </div>
  );
}
