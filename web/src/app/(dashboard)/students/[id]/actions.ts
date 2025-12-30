"use server";

import { revalidatePath } from "next/cache";

import { appendAuditLog, setStudentScheduleRules } from "@/lib/data-access";
import { requireUser } from "@/lib/auth";

export interface ScheduleFormState {
  error?: string;
  success?: boolean;
}

const DAY_LIST = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

function addMinutes(time: string, minutes: number) {
  const [h, m] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(h, m + minutes, 0, 0);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export async function updateScheduleAction(
  studentId: string,
  _: ScheduleFormState,
  formData: FormData,
): Promise<ScheduleFormState> {
  const session = await requireUser(["SUPER", "STAFF"]);
  const offlineDays = formData.getAll("offlineDays").map((value) => String(value)).filter(Boolean);
  const onlineDay = String(formData.get("onlineDay") || "");
  const onlineTime = String(formData.get("onlineTime") || "");

  const rules = [] as {
    dayOfWeek: string;
    channel: "OFFLINE" | "ONLINE";
    startTime: string;
    endTime: string;
    classType: "CARING" | "LOGIC_TEST";
  }[];

  offlineDays.forEach((day) => {
    if (!DAY_LIST.includes(day)) return;
    rules.push({
      dayOfWeek: day,
      channel: "OFFLINE",
      startTime: "16:00",
      endTime: "18:00",
      classType: "CARING",
    });
  });

  if (onlineDay && onlineTime && DAY_LIST.includes(onlineDay)) {
    rules.push({
      dayOfWeek: onlineDay,
      channel: "ONLINE",
      startTime: onlineTime,
      endTime: addMinutes(onlineTime, 90),
      classType: "LOGIC_TEST",
    });
  }

  if (!rules.length) {
    return { error: "최소 1개 이상의 일정이 필요합니다." };
  }

  await setStudentScheduleRules(
    studentId,
    rules.map((rule) => ({
      id: `${studentId}-${rule.channel}-${rule.dayOfWeek}-${rule.startTime}`,
      studentId,
      dayOfWeek: rule.dayOfWeek,
      startTime: rule.startTime,
      endTime: rule.endTime,
      classType: rule.classType,
      channel: rule.channel,
    })),
  );

  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "studentSchedule",
    entityId: studentId,
    action: "UPSERT",
  });

  revalidatePath("/students");
  revalidatePath(`/students/${studentId}`);
  return { success: true };
}
