import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

import {
  AbsenceCase,
  AuditLogEntry,
  HomeworkItem,
  HomeworkPlan,
  Database,
  FeedbackEntry,
  LogicTestResult,
  Parent,
  ParentReport,
  Room,
  Session,
  SessionTime,
  Student,
  StudentDailyStatus,
  StudentScheduleOverride,
  Teacher,
  TeacherShift,
  User,
} from "./types";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

export async function readDb(): Promise<Database> {
  const raw = await fs.readFile(DB_PATH, "utf-8");
  return JSON.parse(raw) as Database;
}

export async function writeDb(next: Database) {
  await fs.writeFile(DB_PATH, JSON.stringify(next, null, 2));
}

export async function withDb<T>(mutator: (db: Database) => T | Promise<T>) {
  const db = await readDb();
  const result = await mutator(db);
  await writeDb(db);
  return result;
}

export function generateId(prefix: string) {
  return `${prefix}-${randomUUID().slice(0, 8)}`;
}

export function findUserByEmail(db: Database, email: string): User | undefined {
  return db.users.find((u) => u.email === email && u.isActive);
}

export async function createParent(payload: Omit<Parent, "id">) {
  const db = await readDb();
  const parent: Parent = { ...payload, id: generateId("parent") };
  db.parents.push(parent);
  await writeDb(db);
  return parent;
}

export async function createTeacherWithUser(payload: {
  name: string;
  email: string;
  phone: string;
  isOffline: boolean;
  isOnline: boolean;
  roles: string[];
  color?: string | null;
  passwordHash: string;
}) {
  const db = await readDb();
  const teacherId = generateId("teacher");
  const userId = generateId("user-teacher");
  const teacher: Teacher = {
    id: teacherId,
    userId,
    name: payload.name,
    phone: payload.phone,
    isOffline: payload.isOffline,
    isOnline: payload.isOnline,
    roles: payload.roles,
    color: payload.color ?? undefined,
  };
  const user: User = {
    id: userId,
    name: payload.name,
    email: payload.email,
    role: "TEACHER",
    passwordHash: payload.passwordHash,
    isActive: true,
    teacherProfileId: teacherId,
  };
  db.users.push(user);
  db.teachers.push(teacher);
  await writeDb(db);
  return teacherId;
}

export async function attachStudentToParent(parentId: string, studentId: string) {
  const db = await readDb();
  const parent = db.parents.find((p) => p.id === parentId);
  if (!parent) return;
  if (!parent.studentIds.includes(studentId)) {
    parent.studentIds.push(studentId);
    await writeDb(db);
  }
}

export async function upsertStudent(
  payload: Omit<Student, "id" | "createdAt"> & { id?: string; createdAt?: string },
) {
  const db = await readDb();
  if (payload.id) {
    const index = db.students.findIndex((s) => s.id === payload.id);
    if (index === -1) throw new Error("학생을 찾을 수 없습니다.");
    db.students[index] = {
      ...db.students[index],
      ...payload,
    } as Student;
  } else {
    const id = generateId("student");
    db.students.push({
      ...(payload as Student),
      id,
      createdAt: payload.createdAt ?? new Date().toISOString(),
    });
  }
  await writeDb(db);
  return payload.id ?? db.students.at(-1)!.id;
}

export async function saveSession(payload: Omit<Session, "id"> & { id?: string }) {
  const db = await readDb();
  if (payload.id) {
    const index = db.sessions.findIndex((s) => s.id === payload.id);
    if (index === -1) throw new Error("세션을 찾을 수 없습니다.");
    db.sessions[index] = { ...db.sessions[index], ...payload } as Session;
  } else {
    const id = generateId("session");
    db.sessions.push({ ...(payload as Session), id });
  }
  await writeDb(db);
  return payload.id ?? db.sessions.at(-1)!.id;
}

export async function saveHomeworkPlan(
  payload: Omit<HomeworkPlan, "id" | "createdAt"> & { id?: string; createdAt?: string },
) {
  const db = await readDb();
  const record: HomeworkPlan = {
    ...(payload as HomeworkPlan),
    id: payload.id ?? generateId("hw-plan"),
    createdAt: payload.createdAt ?? new Date().toISOString(),
  };
  if (payload.id) {
    const index = db.homeworkPlans.findIndex((plan) => plan.id === payload.id);
    if (index === -1) throw new Error("숙제 계획을 찾을 수 없습니다.");
    db.homeworkPlans[index] = record;
  } else {
    db.homeworkPlans.push(record);
  }
  await writeDb(db);
  return record.id;
}

export async function saveHomeworkItem(payload: Omit<HomeworkItem, "id"> & { id?: string }) {
  const db = await readDb();
  const record: HomeworkItem = {
    ...(payload as HomeworkItem),
    id: payload.id ?? generateId("hw-item"),
  };
  if (payload.id) {
    const index = db.homeworkItems.findIndex((item) => item.id === payload.id);
    if (index === -1) throw new Error("숙제 항목을 찾을 수 없습니다.");
    db.homeworkItems[index] = record;
  } else {
    db.homeworkItems.push(record);
  }
  await writeDb(db);
  return record.id;
}

export async function saveParentReport(
  payload: Omit<ParentReport, "id" | "updatedAt"> & { id?: string },
) {
  const db = await readDb();
  const record = {
    ...(payload as ParentReport),
    id: payload.id ?? generateId("report"),
    updatedAt: new Date().toISOString(),
  } satisfies ParentReport;
  if (payload.id) {
    const index = db.parentReports.findIndex((r) => r.id === payload.id);
    if (index === -1) throw new Error("리포트를 찾을 수 없습니다.");
    db.parentReports[index] = record;
  } else {
    db.parentReports.push(record);
  }
  await writeDb(db);
  return record.id;
}

export async function saveAbsenceCase(
  payload: Omit<AbsenceCase, "id" | "createdAt"> & { id?: string },
) {
  const db = await readDb();
  if (payload.id) {
    const index = db.absenceCases.findIndex((c) => c.id === payload.id);
    if (index === -1) throw new Error("결석 케이스를 찾을 수 없습니다.");
    db.absenceCases[index] = { ...db.absenceCases[index], ...payload };
    await writeDb(db);
    return payload.id;
  }
  const record: AbsenceCase = {
    ...(payload as AbsenceCase),
    id: generateId("abs"),
    createdAt: new Date().toISOString(),
  };
  db.absenceCases.push(record);
  await writeDb(db);
  return record.id;
}

export async function saveLogicTestResult(
  payload: Omit<LogicTestResult, "id"> & { id?: string },
) {
  const db = await readDb();
  const record: LogicTestResult = {
    ...(payload as LogicTestResult),
    id: payload.id ?? generateId("logic"),
  };
  if (payload.id) {
    const index = db.logicTestResults.findIndex((entry) => entry.id === payload.id);
    if (index === -1) throw new Error("로직 테스트 결과를 찾을 수 없습니다.");
    db.logicTestResults[index] = record;
  } else {
    db.logicTestResults.push(record);
  }
  await writeDb(db);
  return record.id;
}

export async function appendAuditLog(entry: Omit<AuditLogEntry, "id" | "timestamp">) {
  const db = await readDb();
  db.auditLogs.push({
    ...entry,
    id: generateId("audit"),
    timestamp: new Date().toISOString(),
  });
  await writeDb(db);
}

export async function addFeedbackEntry(payload: Omit<FeedbackEntry, "id">) {
  const db = await readDb();
  const record: FeedbackEntry = { ...payload, id: generateId("feedback") };
  db.feedback.push(record);
  await writeDb(db);
  return record.id;
}

export async function setStudentScheduleRules(studentId: string, rules: StudentScheduleRule[]) {
  const db = await readDb();
  db.studentScheduleRules = db.studentScheduleRules.filter((rule) => rule.studentId !== studentId);
  db.studentScheduleRules.push(...rules);
  await writeDb(db);
}

export async function upsertRoom(payload: Room) {
  const db = await readDb();
  const roomId = payload.id ?? generateId("room");
  const index = db.rooms.findIndex((room) => room.id === roomId);
  const record: Room = {
    ...payload,
    id: roomId,
  };
  if (index >= 0) {
    db.rooms[index] = { ...db.rooms[index], ...record };
  } else {
    db.rooms.push(record);
  }
  await writeDb(db);
  return roomId;
}

export async function upsertSessionTime(payload: SessionTime) {
  const db = await readDb();
  const id = payload.id ?? generateId("session-time");
  const index = db.sessionTimes.findIndex((item) => item.id === id);
  const record: SessionTime = { ...payload, id };
  if (index >= 0) {
    db.sessionTimes[index] = record;
  } else {
    db.sessionTimes.push(record);
  }
  await writeDb(db);
  return id;
}

export async function deleteSessionTime(sessionTimeId: string) {
  const db = await readDb();
  db.sessionTimes = db.sessionTimes.filter((sessionTime) => sessionTime.id !== sessionTimeId);
  await writeDb(db);
}

export async function upsertTeacherShift(payload: Omit<TeacherShift, "id"> & { id?: string }) {
  const db = await readDb();
  const id = payload.id ?? generateId("shift");
  const record: TeacherShift = { ...(payload as TeacherShift), id };
  const index = db.teacherShifts.findIndex((shift) => shift.id === id);
  if (index >= 0) {
    db.teacherShifts[index] = record;
  } else {
    db.teacherShifts.push(record);
  }
  await writeDb(db);
  return id;
}

export async function deleteTeacherShift(shiftId: string) {
  const db = await readDb();
  db.teacherShifts = db.teacherShifts.filter((shift) => shift.id !== shiftId);
  await writeDb(db);
}

export async function upsertStudentDailyStatus(payload: Omit<StudentDailyStatus, "id"> & { id?: string }) {
  const db = await readDb();
  const index = db.studentDailyStatuses.findIndex(
    (status) =>
      status.studentId === payload.studentId &&
      status.date === payload.date &&
      status.dayOfWeek === payload.dayOfWeek
  );

  if (index >= 0) {
    const id = db.studentDailyStatuses[index].id;
    const record: StudentDailyStatus = {
      ...db.studentDailyStatuses[index],
      ...payload,
      id
    };
    db.studentDailyStatuses[index] = record;
    await writeDb(db);
    return id;
  } else {
    const id = payload.id ?? generateId("daily-status");
    const record: StudentDailyStatus = { ...payload, id };
    db.studentDailyStatuses.push(record);
    await writeDb(db);
    return id;
  }
}

export async function upsertStudentScheduleOverride(
  payload: Omit<StudentScheduleOverride, "id" | "updatedAt"> & { id?: string },
) {
  const db = await readDb();
  const id = payload.id ?? generateId("schedule-override");
  const record: StudentScheduleOverride = {
    ...(payload as StudentScheduleOverride),
    id,
    updatedAt: new Date().toISOString(),
  };
  const index = db.studentScheduleOverrides.findIndex((entry) => entry.id === id);
  if (index >= 0) {
    db.studentScheduleOverrides[index] = record;
  } else {
    db.studentScheduleOverrides.push(record);
  }
  await writeDb(db);
  return id;
}

export async function deleteStudentScheduleOverride(
  studentId: string,
  weekStartDate: string,
  originalDayOfWeek: string,
) {
  const db = await readDb();
  const next = db.studentScheduleOverrides.filter(
    (entry) =>
      !(
        entry.studentId === studentId &&
        entry.weekStartDate === weekStartDate &&
        entry.originalDayOfWeek === originalDayOfWeek
      ),
  );
  if (next.length === db.studentScheduleOverrides.length) {
    return false;
  }
  db.studentScheduleOverrides = next;
  await writeDb(db);
  return true;
}
