"use server";

import { revalidatePath } from "next/cache";

import {
  appendAuditLog,
  deleteStudentScheduleOverride,
  readDb,
  saveSession,
  upsertStudentDailyStatus,
  upsertStudentScheduleOverride,
  writeDb,
} from "@/lib/data-access";
import { requireUser } from "@/lib/auth";
import { sessionSchema } from "@/lib/schemas";
import { getOfflineStudentSchedule } from "@/lib/queries";

export interface SessionState {
  error?: string;
  success?: boolean;
}

export async function createSessionAction(_: SessionState, formData: FormData): Promise<SessionState> {
  const session = await requireUser(["SUPER", "STAFF"]);
  const parsed = sessionSchema.safeParse({
    date: String(formData.get("date") || ""),
    startTime: String(formData.get("startTime") || ""),
    endTime: String(formData.get("endTime") || ""),
    classType: formData.get("classType") as string,
    roomId: String(formData.get("roomId")) || null,
    status: "SCHEDULED",
    zoomLink: String(formData.get("zoomLink") || "") || null,
  });
  if (!parsed.success) {
    return { error: "세션 정보를 확인해주세요." };
  }
  const payload = {
    ...parsed.data,
    roomId: parsed.data.roomId ?? null,
    zoomLink: parsed.data.zoomLink ?? null,
  };
  const sessionId = await saveSession(payload);
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "session",
    entityId: sessionId,
    action: "CREATE",
  });
  revalidatePath("/sessions");
  return { success: true };
}

export async function updateDailyStatusAction(
  studentId: string,
  date: string,
  dayOfWeek: string,
  attendanceStatus: "PRESENT" | "LATE" | "ABSENT",
  homeworkStatus: "DONE" | "MISSING",
  questionCount?: number,
) {
  const session = await requireUser(["SUPER", "STAFF", "TEACHER"]);
  await upsertStudentDailyStatus({
    studentId,
    date,
    dayOfWeek,
    attendanceStatus,
    homeworkStatus,
    questionCount,
  });
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "studentDailyStatus",
    entityId: studentId,
    action: "UPSERT",
  });
  revalidatePath("/sessions");
}

export interface NoShowState {
  error?: string;
  success?: boolean;
}

export async function markNoShowAction(payload: {
  studentId: string;
  date: string;
  dayOfWeek: string;
  reason: string;
}): Promise<NoShowState> {
  const session = await requireUser(["SUPER", "STAFF", "TEACHER"]);
  const reason = payload.reason.trim();
  if (!reason) {
    return { error: "미등원 사유를 입력해주세요." };
  }
  const db = await readDb();
  const existing = db.studentDailyStatuses.find(
    (record) =>
      record.studentId === payload.studentId &&
      record.date === payload.date &&
      record.dayOfWeek === payload.dayOfWeek
  );
  await upsertStudentDailyStatus({
    studentId: payload.studentId,
    date: payload.date,
    dayOfWeek: payload.dayOfWeek,
    attendanceStatus: "ABSENT",
    homeworkStatus: existing?.homeworkStatus ?? "MISSING",
    questionCount: existing?.questionCount,
    absenceReason: reason,
  });
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "studentDailyStatus",
    entityId: payload.studentId,
    action: "MARK_ABSENT",
    payload: { ...payload, reason },
  });
  revalidatePath("/sessions");
  return { success: true };
}

interface MoveSchedulePayload {
  studentId: string;
  weekStartDate: string;
  originalDayOfWeek: string;
  targetDayOfWeek: string;
  targetDate: string;
  reason?: string;
  overrideId?: string | null;
  targetRoomId?: string | null;
}

export async function moveOfflineScheduleAction(payload: MoveSchedulePayload) {
  const session = await requireUser(["SUPER", "STAFF"]);
  const db = await readDb();
  const rule = db.studentScheduleRules.find(
    (entry) =>
      entry.studentId === payload.studentId &&
      entry.channel === "OFFLINE" &&
      entry.dayOfWeek === payload.originalDayOfWeek,
  );
  if (!rule) {
    return { error: "학생의 오프라인 배정 정보를 찾을 수 없습니다." };
  }
  const baseRoomId =
    rule.roomId ??
    (rule.classType === "CARING"
      ? "room-A"
      : rule.classType === "PRACTICAL_TEST"
        ? "room-B"
        : db.rooms[0]?.id ?? "room-A");
  const targetRoomId = payload.targetRoomId ?? baseRoomId;
  const targetRoom = db.rooms.find((entry) => entry.id === targetRoomId);
  if (!targetRoom) {
    return { error: "강의실 정보를 찾을 수 없습니다." };
  }
  const targetRoomType = db.roomTypes.find((type) => type.id === targetRoom.roomTypeId);
  const targetRoomCapacity = targetRoom.capacity ?? targetRoomType?.capacity ?? Infinity;
  const sameDay = payload.targetDayOfWeek === payload.originalDayOfWeek;
  const sameRoom = targetRoomId === baseRoomId;

  if (sameDay && sameRoom) {
    await deleteStudentScheduleOverride(payload.studentId, payload.weekStartDate, payload.originalDayOfWeek);
  } else {
    const currentSchedule = await getOfflineStudentSchedule(payload.weekStartDate);
    const targetCount = currentSchedule.filter(
      (entry) => entry.roomId === targetRoomId && entry.date === payload.targetDate,
    );
    const alreadyThere = targetCount.some((entry) => entry.studentId === payload.studentId);
    if (!alreadyThere && targetCount.length >= targetRoomCapacity) {
      return { error: `${targetRoom.name} 정원을 초과했습니다.` };
    }
    await upsertStudentScheduleOverride({
      id: payload.overrideId ?? undefined,
      studentId: payload.studentId,
      weekStartDate: payload.weekStartDate,
      originalDayOfWeek: payload.originalDayOfWeek,
      targetDayOfWeek: payload.targetDayOfWeek,
      targetDate: payload.targetDate,
      targetRoomId,
      reason: payload.reason?.trim() ? payload.reason.trim() : null,
    });
  }
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "studentScheduleOverride",
    entityId: payload.studentId,
    action: "RESCHEDULE",
    payload,
  });
  revalidatePath("/sessions");
  return { success: true };
}

export async function updateScheduleOverrideReasonAction(overrideId: string, reason: string) {
  const session = await requireUser(["SUPER", "STAFF"]);
  const db = await readDb();
  const index = db.studentScheduleOverrides.findIndex((entry) => entry.id === overrideId);
  if (index === -1) {
    return { error: "변경된 일정을 찾을 수 없습니다." };
  }
  db.studentScheduleOverrides[index] = {
    ...db.studentScheduleOverrides[index],
    reason: reason.trim() ? reason.trim() : null,
    updatedAt: new Date().toISOString(),
  };
  await writeDb(db);
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "studentScheduleOverride",
    entityId: overrideId,
    action: "UPDATE_REASON",
  });
  revalidatePath("/sessions");
  return { success: true };
}
