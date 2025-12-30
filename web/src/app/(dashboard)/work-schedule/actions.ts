"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";
import { appendAuditLog, generateId, readDb, writeDb } from "@/lib/data-access";
import type { TeacherWorkSchedule } from "@/lib/types";

interface SaveWorkScheduleInput {
  teacherId: string;
  weekStartDate: string;
  availableDays: string[];
}

export async function saveWorkScheduleAction(input: SaveWorkScheduleInput) {
  const session = await requireUser(["TEACHER"]);

  // Ensure teacher can only save their own schedule
  if (session.teacherProfileId !== input.teacherId) {
    throw new Error("권한이 없습니다.");
  }

  const db = await readDb();

  const existingIndex = db.teacherWorkSchedules.findIndex(
    (schedule) =>
      schedule.teacherId === input.teacherId &&
      schedule.weekStartDate === input.weekStartDate
  );

  const now = new Date().toISOString();

  if (existingIndex >= 0) {
    // Update existing schedule
    db.teacherWorkSchedules[existingIndex] = {
      ...db.teacherWorkSchedules[existingIndex],
      availableDays: input.availableDays,
      updatedAt: now,
    };
  } else {
    // Create new schedule
    const newSchedule: TeacherWorkSchedule = {
      id: generateId("work-schedule"),
      teacherId: input.teacherId,
      weekStartDate: input.weekStartDate,
      availableDays: input.availableDays,
      updatedAt: now,
    };
    db.teacherWorkSchedules.push(newSchedule);
  }

  await writeDb(db);

  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "teacherWorkSchedule",
    entityId: input.teacherId,
    action: existingIndex >= 0 ? "UPDATE" : "CREATE",
    payload: {
      weekStartDate: input.weekStartDate,
      availableDays: input.availableDays,
    },
  });

  revalidatePath("/work-schedule");
}
