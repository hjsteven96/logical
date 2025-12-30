"use server";

import { revalidatePath } from "next/cache";

import {
  appendAuditLog,
  attachStudentToParent,
  createParent,
  readDb,
  setStudentScheduleRules,
  upsertStudent,
} from "@/lib/data-access";
import type { StudentScheduleRule } from "@/lib/types";
import { requireUser } from "@/lib/auth";
import { studentSchema } from "@/lib/schemas";

export interface StudentFormState {
  error?: string;
  success?: boolean;
}

const DAY_LIST = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] as const;

function addMinutes(time: string, minutes: number) {
  const [hour, minute] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hour, minute + minutes, 0, 0);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export async function createStudentAction(
  _: StudentFormState,
  formData: FormData,
): Promise<StudentFormState> {
  const session = await requireUser(["SUPER", "STAFF"]);
  const dto = {
    name: String(formData.get("name") || ""),
    gradeNumber: Number(formData.get("gradeNumber") || 0),
    school: String(formData.get("school") || "") || undefined,
    phoneNumber: String(formData.get("phoneNumber") || ""),
    parentIds: [] as string[],
    counselorId: session.userId,
    status: "ACTIVE" as const,
    primaryTeacherId: String(formData.get("primaryTeacherId") || "") || undefined,
    classMode: (String(formData.get("classMode") || "OFFLINE").toUpperCase() === "ONLINE"
      ? "ONLINE"
      : "OFFLINE") as "ONLINE" | "OFFLINE",
    notes: String(formData.get("notes") || "") || undefined,
  };
  const parsed = studentSchema.safeParse(dto);
  if (!parsed.success) {
    return { error: "학생 정보를 다시 확인해주세요." };
  }

  const offlineDays = formData.getAll("offlineDays").map((value) => String(value)).filter(Boolean);
  const normalizedOfflineDays = offlineDays.filter((day) => DAY_LIST.includes(day as (typeof DAY_LIST)[number]));
  const onlineDay = String(formData.get("onlineDay") || "");
  const onlineTime = String(formData.get("onlineTime") || "");
  const hasOnlineSlot = Boolean(
    onlineDay && onlineTime && DAY_LIST.includes(onlineDay as (typeof DAY_LIST)[number]),
  );
  if (parsed.data.classMode === "OFFLINE" && !normalizedOfflineDays.length) {
    return { error: "오프라인 수업 요일을 선택해주세요." };
  }
  if (!hasOnlineSlot) {
    return { error: "온라인 수업 요일/시간을 선택해주세요." };
  }

  const parentName = String(formData.get("parentName") || "").trim();
  const parentContact = String(formData.get("parentContact") || "").trim();
  if (parentName) {
    const parent = await createParent({
      name: parentName,
      contact: parentContact,
      channelType: "kakao",
      channelUserId: parentContact || parentName,
      studentIds: [],
    });
    parsed.data.parentIds.push(parent.id);
  }

  const normalized = {
    ...parsed.data,
    school: parsed.data.school || undefined,
    phoneNumber: parsed.data.phoneNumber,
    phoneLast4: parsed.data.phoneNumber.slice(-4),
    counselorId: parsed.data.counselorId || session.userId,
    primaryTeacherId: parsed.data.primaryTeacherId || undefined,
    tags: [parsed.data.classMode === "ONLINE" ? "온라인" : "오프라인"],
    notes: parsed.data.notes || undefined,
  };

  const studentId = await upsertStudent({
    ...normalized,
    isActive: parsed.data.status === "ACTIVE",
    createdAt: new Date().toISOString(),
  });
  await Promise.all(parsed.data.parentIds.map((parentId) => attachStudentToParent(parentId, studentId)));

  const scheduleRules: StudentScheduleRule[] = [];
  if (parsed.data.classMode === "OFFLINE") {
    normalizedOfflineDays.forEach((day) => {
      scheduleRules.push({
        id: `${studentId}-offline-${day}`,
        studentId,
        dayOfWeek: day,
        startTime: "16:00",
        endTime: "18:00",
        classType: "CARING",
        channel: "OFFLINE",
      });
    });
  }
  if (hasOnlineSlot) {
    scheduleRules.push({
      id: `${studentId}-online-${onlineDay}-${onlineTime}`,
      studentId,
      dayOfWeek: onlineDay,
      startTime: onlineTime,
      endTime: addMinutes(onlineTime, 90),
      classType: "LOGIC_TEST",
      channel: "ONLINE",
    });
  }
  await setStudentScheduleRules(studentId, scheduleRules);

  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "student",
    entityId: studentId,
    action: "CREATE",
  });
  revalidatePath("/students");
  return { success: true };
}

export async function updateStudentAction(
  studentId: string,
  _: StudentFormState,
  formData: FormData,
): Promise<StudentFormState> {
  const session = await requireUser(["SUPER", "STAFF"]);
  const dto = {
    id: studentId,
    name: String(formData.get("name") || ""),
    gradeNumber: Number(formData.get("gradeNumber") || 0),
    school: String(formData.get("school") || "") || undefined,
    phoneNumber: String(formData.get("phoneNumber") || ""),
    parentIds: [] as string[],
    counselorId: session.userId,
    status: "ACTIVE" as const,
    primaryTeacherId: String(formData.get("primaryTeacherId") || "") || undefined,
    classMode: (String(formData.get("classMode") || "OFFLINE").toUpperCase() === "ONLINE"
      ? "ONLINE"
      : "OFFLINE") as "ONLINE" | "OFFLINE",
    notes: String(formData.get("notes") || "") || undefined,
  };
  const parsed = studentSchema.safeParse(dto);
  if (!parsed.success) {
    return { error: "입력값을 확인해주세요." };
  }

  const offlineDays = formData.getAll("offlineDays").map((value) => String(value)).filter(Boolean);
  const normalizedOfflineDays = offlineDays.filter((day) => DAY_LIST.includes(day as (typeof DAY_LIST)[number]));
  const onlineDay = String(formData.get("onlineDay") || "");
  const onlineTime = String(formData.get("onlineTime") || "");
  const hasOnlineSlot = Boolean(
    onlineDay && onlineTime && DAY_LIST.includes(onlineDay as (typeof DAY_LIST)[number]),
  );
  if (parsed.data.classMode === "OFFLINE" && !normalizedOfflineDays.length) {
    return { error: "오프라인 수업 요일을 선택해주세요." };
  }
  if (!hasOnlineSlot) {
    return { error: "온라인 수업 요일/시간을 선택해주세요." };
  }

  const db = await readDb();
  const existing = db.students.find((student) => student.id === studentId);
  const normalized = {
    ...parsed.data,
    school: parsed.data.school || undefined,
    phoneNumber: parsed.data.phoneNumber,
    phoneLast4: parsed.data.phoneNumber.slice(-4),
    counselorId: existing?.counselorId ?? session.userId,
    primaryTeacherId: parsed.data.primaryTeacherId || undefined,
    tags: [parsed.data.classMode === "ONLINE" ? "온라인" : "오프라인"],
    notes: parsed.data.notes || undefined,
    parentIds: existing?.parentIds ?? [],
  };

  await upsertStudent({
    ...normalized,
    id: studentId,
    status: existing?.status ?? "ACTIVE",
    isActive: existing?.isActive ?? true,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  });

  const scheduleRules: StudentScheduleRule[] = [];
  if (parsed.data.classMode === "OFFLINE") {
    normalizedOfflineDays.forEach((day) => {
      scheduleRules.push({
        id: `${studentId}-offline-${day}`,
        studentId,
        dayOfWeek: day,
        startTime: "16:00",
        endTime: "18:00",
        classType: "CARING",
        channel: "OFFLINE",
      });
    });
  }
  if (hasOnlineSlot) {
    scheduleRules.push({
      id: `${studentId}-online-${onlineDay}-${onlineTime}`,
      studentId,
      dayOfWeek: onlineDay,
      startTime: onlineTime,
      endTime: addMinutes(onlineTime, 90),
      classType: "LOGIC_TEST",
      channel: "ONLINE",
    });
  }
  await setStudentScheduleRules(studentId, scheduleRules);

  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "student",
    entityId: studentId,
    action: "UPDATE",
  });
  revalidatePath("/students");
  return { success: true };
}
