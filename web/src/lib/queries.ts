import { addDays, format, isAfter, isWithinInterval, parseISO } from "date-fns";

import { readDb } from "@/lib/data-access";
import type {
  Database,
  HomeworkItem,
  HomeworkPlan,
  ParentReport,
  Session,
  Student,
  StudentScheduleRule,
  TestResult,
} from "@/lib/types";

const DAY_LABELS: Record<string, string> = {
  MON: "월",
  TUE: "화",
  WED: "수",
  THU: "목",
  FRI: "금",
  SAT: "토",
  SUN: "일",
};
const DAY_CODE_ORDER = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export function summarizeSchedule(rules: StudentScheduleRule[]) {
  const offlineDays = rules
    .filter((rule) => rule.channel === "OFFLINE")
    .map((rule) => DAY_LABELS[rule.dayOfWeek] || rule.dayOfWeek);
  const onlineSlots = rules
    .filter((rule) => rule.channel === "ONLINE")
    .map((rule) => `${DAY_LABELS[rule.dayOfWeek] || rule.dayOfWeek} ${rule.startTime}`);
  const pieces = [] as string[];
  if (offlineDays.length) pieces.push(`오프: ${offlineDays.join(", ")}`);
  if (onlineSlots.length) pieces.push(`온: ${onlineSlots.join(", ")}`);
  return pieces.length ? pieces.join(" / ") : "미등록";
}

interface DashboardSnapshot {
  counts: {
    students: number;
    onlineTeachers: number;
    offlineTeachers: number;
    openAbsences: number;
  };
  attendanceRate: number;
  homeworkRate: number;
  latestReports: Array<
    ParentReport & { teacherName?: string; studentName?: string }
  >;
  upcomingSessions: Array<Session & { roomName?: string | null }>;
}

export async function getDashboardSnapshot(): Promise<DashboardSnapshot> {
  const db = await readDb();
  const activeStudents = db.students.filter((s) => s.status === "ACTIVE").length;
  const onlineTeachers = db.teachers.filter((t) => t.isOnline).length;
  const offlineTeachers = db.teachers.filter((t) => t.isOffline).length;
  const openAbsences = db.absenceCases.filter((a) => a.status === "REQUESTED").length;
  const periodStart = new Date();
  periodStart.setDate(periodStart.getDate() - 14);

  const attendanceRecords = db.attendanceRecords.filter((record) => {
    const session = db.sessions.find((s) => s.id === record.sessionId);
    if (!session) return false;
    const sessionDate = parseISO(session.date);
    return isAfter(sessionDate, periodStart);
  });
  const submitted = attendanceRecords.filter((r) => r.status === "PRESENT").length;
  const attendanceRate = attendanceRecords.length
    ? Math.round((submitted / attendanceRecords.length) * 100)
    : 0;

  const homeworkRate = computeHomeworkRate(db);
  const latestReports = [...db.parentReports]
    .sort((a, b) => (a.updatedAt > b.updatedAt ? -1 : 1))
    .slice(0, 4)
    .map((report) => {
      const teacher = db.teachers.find((t) => t.id === report.teacherId);
      const student = db.students.find((s) => s.id === report.studentId);
      return { ...report, teacherName: teacher?.name, studentName: student?.name };
    });
  const upcomingSessions = [...db.sessions]
    .filter((s) => isAfter(parseISO(`${s.date}T00:00:00`), new Date()))
    .sort((a, b) => (a.date > b.date ? 1 : -1))
    .slice(0, 5)
    .map((session) => ({
      ...session,
      roomName: session.roomId ? db.rooms.find((r) => r.id === session.roomId)?.name ?? null : null,
    }));

  return {
    counts: {
      students: activeStudents,
      onlineTeachers,
      offlineTeachers,
      openAbsences,
    },
    attendanceRate,
    homeworkRate,
    latestReports,
    upcomingSessions,
  };
}

export interface StudentOverview extends Student {
  attendanceRate: number;
  homeworkRate: number;
  latestReport?: ParentReport;
  lastLessonPhase?: string;
  scheduleSummary: string;
  offlineScheduleLabel: string;
  onlineScheduleLabel: string;
  offlineDays: string[];
  onlineDay?: string;
  onlineTime?: string;
}

export async function getStudentsOverview(): Promise<StudentOverview[]> {
  const db = await readDb();
  return db.students.map((student) => {
    const attendanceList = db.attendanceRecords.filter(
      (record) => record.studentId === student.id,
    );
    const attended = attendanceList.filter((record) => record.status === "PRESENT");
    const attendanceRate = attendanceList.length
      ? Math.round((attended.length / attendanceList.length) * 100)
      : 0;
    const homeworkRate = computeHomeworkRate(db, student.id);
    const latestReport = db.parentReports
      .filter((report) => report.studentId === student.id)
      .sort((a, b) => (a.updatedAt > b.updatedAt ? -1 : 1))
      .at(0);
    const lastProgress = db.lessonProgress
      .filter((p) => p.studentId === student.id)
      .sort((a, b) => (a.updatedAt > b.updatedAt ? -1 : 1))
      .at(0);
    const scheduleRules = db.studentScheduleRules.filter((rule) => rule.studentId === student.id);
    const offlineOnly = scheduleRules.filter((rule) => rule.channel === "OFFLINE");
    const onlineOnly = scheduleRules.filter((rule) => rule.channel === "ONLINE");
    const offlineLabel = offlineOnly.map((rule) => DAY_LABELS[rule.dayOfWeek] || rule.dayOfWeek).join(", ");
    const onlineLabel = onlineOnly
      .map((rule) => `${DAY_LABELS[rule.dayOfWeek] || rule.dayOfWeek} ${rule.startTime}`)
      .join(", ");
    return {
      ...student,
      attendanceRate,
      homeworkRate,
      latestReport,
      lastLessonPhase: lastProgress?.phase,
      scheduleSummary: summarizeSchedule(scheduleRules),
      offlineScheduleLabel: offlineLabel || "미등록",
      onlineScheduleLabel: onlineLabel || "미등록",
      offlineDays: offlineOnly.map((rule) => rule.dayOfWeek),
      onlineDay: onlineOnly.at(0)?.dayOfWeek,
      onlineTime: onlineOnly.at(0)?.startTime,
    } satisfies StudentOverview;
  });
}

export async function getStudentDetail(studentId: string) {
  const db = await readDb();
  const student = db.students.find((s) => s.id === studentId);
  if (!student) return null;
  const enrollments = db.enrollments.filter((e) => e.studentId === studentId);
  const scheduleRules = db.studentScheduleRules.filter((rule) => rule.studentId === studentId);
  const attendanceTimeline = db.attendanceRecords.filter((record) => record.studentId === studentId);
  const homeworkPlans = db.homeworkPlans.filter((plan) => plan.studentId === studentId);
  const homeworkItems = db.homeworkItems.filter((item) =>
    homeworkPlans.some((plan) => plan.id === item.planId),
  );
  const tests = db.testResults.filter((result) => {
    const paper = db.testPapers.find((p) => p.id === result.testPaperId);
    return paper?.studentId === studentId;
  });
  const logicResults = db.logicTestResults.filter((result) => result.studentId === studentId);
  const reports = db.parentReports.filter((report) => report.studentId === studentId);
  const feedback = db.feedback.filter((entry) => entry.studentId === studentId);

  return {
    student,
    enrollments,
    scheduleRules,
    attendanceTimeline,
    homeworkPlans,
    homeworkItems,
    tests,
    logicResults,
    reports,
    feedback,
  };
}

export async function getSessionsBoard() {
  const db = await readDb();
  const sessions = db.sessions.map((session) => {
    const room = session.roomId
      ? db.rooms.find((r) => r.id === session.roomId)
      : undefined;
    const teachers = db.sessionTeachers
      .filter((st) => st.sessionId === session.id)
      .map((st) => db.teachers.find((teacher) => teacher.id === st.teacherId))
      .filter(Boolean);
    const attendees = db.attendanceRecords.filter(
      (record) => record.sessionId === session.id,
    );
    return {
      ...session,
      room,
      teachers,
      attendees,
    };
  });
  return sessions;
}

export interface HomeworkBoardEntry extends HomeworkPlan {
  student?: Student;
  items: HomeworkItem[];
  completionRate: number;
}

export async function getHomeworkBoard(): Promise<HomeworkBoardEntry[]> {
  const db = await readDb();
  return db.homeworkPlans.map((plan) => {
    const student = db.students.find((s) => s.id === plan.studentId);
    const items = db.homeworkItems.filter((item) => item.planId === plan.id);
    const submissions = db.homeworkSubmissions.filter((submission) =>
      items.some((item) => item.id === submission.homeworkItemId),
    );
    const done = submissions.filter((submission) => submission.status === "DONE").length;
    return {
      ...plan,
      student,
      items,
      completionRate: items.length ? Math.round((done / items.length) * 100) : 0,
    };
  });
}

export async function getTestsOverview() {
  const db = await readDb();
  return db.testResults.map((result) => {
    const paper = db.testPapers.find((p) => p.id === result.testPaperId);
    const student = db.students.find((s) => s.id === paper?.studentId);
    const template = db.testTemplates.find((t) => t.id === paper?.templateId);
    return {
      ...result,
      paper,
      student,
      template,
    } satisfies TestResult & { paper?: typeof paper; student?: Student; template?: typeof template };
  });
}

export async function getLogicResults() {
  const db = await readDb();
  return db.logicTestResults.map((entry) => {
    const student = db.students.find((s) => s.id === entry.studentId);
    return { ...entry, student };
  });
}

export async function getOperationsOverview() {
  const db = await readDb();
  return {
    rooms: db.rooms.map((room) => ({
      ...room,
      type: db.roomTypes.find((type) => type.id === room.roomTypeId),
    })),
    shifts: db.teacherShifts.map((shift) => ({
      ...shift,
      teacher: db.teachers.find((teacher) => teacher.id === shift.teacherId),
      room: shift.roomId ? db.rooms.find((room) => room.id === shift.roomId) : undefined,
    })),
    absences: db.absenceCases.map((absence) => ({
      ...absence,
      student: db.students.find((s) => s.id === absence.studentId),
      session: db.sessions.find((s) => s.id === absence.sessionId),
    })),
  };
}

export async function getOfflineTeacherShifts(weekStartISO?: string) {
  const db = await readDb();
  const offlineTeachers = db.teachers.filter((teacher) => teacher.isOffline);
  const teacherMap = new Map(offlineTeachers.map((teacher) => [teacher.id, teacher]));
  let shifts = db.teacherShifts.filter((shift) => teacherMap.has(shift.teacherId));
  if (weekStartISO) {
    const start = parseISO(weekStartISO);
    const end = addDays(start, 7);
    shifts = shifts.filter((shift) =>
      isWithinInterval(parseISO(`${shift.date}T00:00:00`), { start, end }),
    );
  }
  return shifts
    .map((shift) => {
      const teacher = teacherMap.get(shift.teacherId);
      if (!teacher) return null;
      return {
        ...shift,
        teacherName: teacher.name,
        teacherRoles: teacher.roles,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
    .sort((a, b) => {
      if (a.date === b.date) return a.startTime.localeCompare(b.startTime);
      return a.date > b.date ? 1 : -1;
    });
}

export async function getRoomAssignmentsForWeek(weekStartISO: string) {
  const db = await readDb();
  const start = parseISO(weekStartISO);
  const end = addDays(start, 7);
  const todayISO = format(new Date(), "yyyy-MM-dd");
  const rooms = db.rooms.map((room) => {
    const roomType = db.roomTypes.find((type) => type.id === room.roomTypeId);
    return {
      id: room.id,
      name: room.name,
      requiredTeachers: room.requiredTeachers ?? roomType?.requiredTeachers ?? 1,
    };
  });
  const teacherMap = new Map(db.teachers.map((teacher) => [teacher.id, teacher]));
  const shifts = db.teacherShifts.filter(
    (shift) =>
      shift.roomId &&
      isWithinInterval(parseISO(`${shift.date}T00:00:00`), { start, end }),
  );
  const weekDays = Array.from({ length: 7 }, (_, idx) => addDays(start, idx));
  return weekDays.map((day, idx) => {
    const isoDate = format(day, "yyyy-MM-dd");
    const code = DAY_CODE_ORDER[idx] ?? DAY_CODE_ORDER[0];
    const label = DAY_LABELS[code] ?? code;
    const roomsWithAssignments = rooms.map((room) => {
      const assigned = shifts
        .filter((shift) => shift.roomId === room.id && shift.date === isoDate)
        .map((shift) => {
          const teacher = teacherMap.get(shift.teacherId);
          return {
            id: shift.id,
            teacherId: shift.teacherId,
            teacherName: teacher?.name ?? shift.teacherId,
            shiftType: shift.shiftType,
            startTime: shift.startTime,
            endTime: shift.endTime,
          };
        });
      return {
        roomId: room.id,
        roomName: room.name,
        requiredTeachers: room.requiredTeachers,
        assignments: assigned,
      };
    });
    return {
      code,
      label,
      displayDate: format(day, "MM/dd"),
      date: isoDate,
      isToday: isoDate === todayISO,
      rooms: roomsWithAssignments,
    };
  });
}

export async function getFeedbackOverview() {
  const db = await readDb();
  return {
    feedback: db.feedback.map((entry) => ({
      ...entry,
      student: db.students.find((s) => s.id === entry.studentId),
      teacher: db.teachers.find((t) => t.id === entry.teacherId),
    })),
    evaluations: db.teacherEvaluations.map((evaluation) => ({
      ...evaluation,
      teacher: db.teachers.find((t) => t.id === evaluation.teacherId),
      student: db.students.find((s) => s.id === evaluation.studentId),
    })),
  };
}

export async function getTeachersOverview() {
  const db = await readDb();
  return db.teachers.map((teacher) => {
    const user = db.users.find((u) => u.id === teacher.userId);
    const assignedStudents = teacher.isOnline
      ? db.students.filter((student) => student.primaryTeacherId === teacher.id)
      : [];
    return {
      ...teacher,
      email: user?.email,
      assignedCount: assignedStudents.length,
    };
  });
}

export async function getOnlineTeachers() {
  const db = await readDb();
  return db.teachers
    .filter((teacher) => teacher.isOnline)
    .map((teacher) => {
      const user = db.users.find((u) => u.id === teacher.userId);
      return {
        id: teacher.id,
        name: teacher.name,
        email: user?.email,
      };
    });
}

export async function getRoomsOverview() {
  const db = await readDb();
  return db.rooms.map((room) => {
    const roomType = db.roomTypes.find((type) => type.id === room.roomTypeId);
    return {
      ...room,
      capacity: room.capacity ?? roomType?.capacity ?? null,
      requiredTeachers: room.requiredTeachers ?? roomType?.requiredTeachers ?? null,
    };
  });
}

export async function getSessionsForWeek(weekStartISO: string) {
  const db = await readDb();
  const start = parseISO(weekStartISO);
  const end = addDays(start, 7);
  return db.sessions
    .filter((session) =>
      isWithinInterval(parseISO(`${session.date}T00:00:00`), { start, end }),
    )
    .map((session) => {
      const room = session.roomId ? db.rooms.find((r) => r.id === session.roomId) : undefined;
      const teacherNames = db.sessionTeachers
        .filter((st) => st.sessionId === session.id)
        .map((st) => db.teachers.find((t) => t.id === st.teacherId)?.name)
        .filter((name): name is string => Boolean(name));
      const participants = db.attendanceRecords
        .filter((attendance) => attendance.sessionId === session.id)
        .map((attendance) => ({
          name: db.students.find((s) => s.id === attendance.studentId)?.name ?? attendance.studentId,
          status: attendance.status,
        }));
      return {
        ...session,
        roomName: room?.name ?? "미배정",
        teacherNames,
        participants,
      };
    });
}

const WEEK_DAY_MAP: Record<string, number> = {
  MON: 0,
  TUE: 1,
  WED: 2,
  THU: 3,
  FRI: 4,
  SAT: 5,
  SUN: 6,
};

export async function getOfflineStudentSchedule(weekStartISO: string) {
  const db = await readDb();
  const base = parseISO(weekStartISO);
  const rooms = db.rooms.map((room) => {
    const roomType = db.roomTypes.find((type) => type.id === room.roomTypeId);
    return {
      id: room.id,
      name: room.name,
      capacity: room.capacity ?? roomType?.capacity ?? null,
    };
  });
  const roomMap = new Map(rooms.map((room) => [room.id, room]));
  const overrides = db.studentScheduleOverrides.filter(
    (override) => override.weekStartDate === weekStartISO,
  );
  const overrideMap = new Map<string, (typeof overrides)[number]>();
  overrides.forEach((override) => {
    overrideMap.set(`${override.studentId}-${override.originalDayOfWeek}`, override);
  });
  const roomFallback = (rule: StudentScheduleRule) => {
    if (rule.roomId) return rule.roomId;
    if (rule.classType === "CARING") return "room-A";
    if (rule.classType === "PRACTICAL_TEST") return "room-B";
    return db.rooms[0]?.id ?? "room-A";
  };
  return db.studentScheduleRules
    .filter((rule) => rule.channel === "OFFLINE")
    .map((rule) => {
      const student = db.students.find((s) => s.id === rule.studentId);
      if (!student) return null;
      const override = overrideMap.get(`${student.id}-${rule.dayOfWeek}`);
      const activeDayOfWeek = override?.targetDayOfWeek ?? rule.dayOfWeek;
      const offset = WEEK_DAY_MAP[activeDayOfWeek];
      if (offset === undefined) return null;
      const date = override?.targetDate ?? format(addDays(base, offset), "yyyy-MM-dd");
      const status = db.studentDailyStatuses.find(
        (record) => record.studentId === student.id && record.date === date,
      );
      const roomId = override?.targetRoomId ?? roomFallback(rule);
      const roomInfo = roomMap.get(roomId);
      return {
        studentId: student.id,
        name: student.name,
        gradeNumber: student.gradeNumber,
        school: student.school,
        dayOfWeek: activeDayOfWeek,
        originalDayOfWeek: rule.dayOfWeek,
        startTime: rule.startTime ?? "16:00",
        endTime: rule.endTime ?? "18:00",
        date,
        attendanceStatus: status?.attendanceStatus,
        homeworkStatus: status?.homeworkStatus,
        absenceReason: status?.absenceReason ?? null,
        isRescheduled: Boolean(override && override.targetDayOfWeek !== rule.dayOfWeek),
        rescheduleReason: override?.reason ?? null,
        overrideId: override?.id ?? null,
        roomId,
        roomName: roomInfo?.name ?? "배정 미정",
        roomCapacity: roomInfo?.capacity ?? null,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
}

export async function getReportsOverview() {
  const db = await readDb();
  return db.parentReports.map((report) => {
    const student = db.students.find((s) => s.id === report.studentId);
    const teacher = db.teachers.find((t) => t.id === report.teacherId);
    return { ...report, student, teacher };
  });
}

function computeHomeworkRate(db: Database, studentId?: string) {
  const plans = studentId
    ? db.homeworkPlans.filter((plan) => plan.studentId === studentId)
    : db.homeworkPlans;
  if (!plans.length) return 0;
  const planIds = plans.map((plan) => plan.id);
  const relatedItems = db.homeworkItems.filter((item) => planIds.includes(item.planId));
  if (!relatedItems.length) return 0;
  const submissions = db.homeworkSubmissions.filter((submission) =>
    relatedItems.some((item) => item.id === submission.homeworkItemId),
  );
  const done = submissions.filter((submission) => submission.status === "DONE").length;
  return Math.round((done / relatedItems.length) * 100);
}
