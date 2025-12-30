"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { appendAuditLog, deleteTeacherShift, readDb, upsertTeacherShift } from "@/lib/data-access";
import { requireUser } from "@/lib/auth";

export interface ShiftFormState {
  error?: string;
  success?: boolean;
}

const shiftSchema = z.object({
  id: z.string().optional(),
  teacherId: z.string().min(1),
  roomId: z.string().min(1),
  date: z.string().min(1),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  shiftType: z.string().min(1),
});

export async function saveTeacherShiftAction(_: ShiftFormState, formData: FormData): Promise<ShiftFormState> {
  const session = await requireUser(["SUPER", "STAFF"]);
  const parsed = shiftSchema.safeParse({
    id: formData.get("id")?.toString() || undefined,
    teacherId: formData.get("teacherId")?.toString() ?? "",
    roomId: formData.get("roomId")?.toString() ?? "",
    date: formData.get("date")?.toString() ?? "",
    startTime: formData.get("startTime")?.toString() ?? "",
    endTime: formData.get("endTime")?.toString() ?? "",
    shiftType: formData.get("shiftType")?.toString() ?? "",
  });
  if (!parsed.success) {
    return { error: "근무 정보를 확인해주세요." };
  }
  if (parsed.data.startTime >= parsed.data.endTime) {
    return { error: "시작 시간이 종료 시간보다 빠른지 확인해주세요." };
  }
  const db = await readDb();
  const room = db.rooms.find((entry) => entry.id === parsed.data.roomId);
  if (!room) {
    return { error: "강의실을 찾을 수 없습니다." };
  }
  const roomType = db.roomTypes.find((type) => type.id === room.roomTypeId);
  const maxTeachers = room.requiredTeachers ?? roomType?.requiredTeachers ?? 1;
  const teacher = db.teachers.find((t) => t.id === parsed.data.teacherId);
  if (!teacher || !teacher.isOffline) {
    return { error: "오프라인 선생님만 배정할 수 있습니다." };
  }
  const existingAssignments = db.teacherShifts.filter(
    (shift) =>
      shift.roomId === parsed.data.roomId &&
      shift.date === parsed.data.date &&
      shift.id !== parsed.data.id,
  );
  if (existingAssignments.length >= maxTeachers) {
    return { error: "해당 강의실의 최대 배정 인원을 초과했습니다." };
  }
  const id = await upsertTeacherShift(parsed.data);
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "teacherShift",
    entityId: id,
    action: parsed.data.id ? "UPDATE" : "CREATE",
  });
  revalidatePath("/offline-shifts");
  return { success: true };
}

export async function deleteTeacherShiftAction(id: string) {
  const session = await requireUser(["SUPER", "STAFF"]);
  if (!id) return { error: "근무 ID가 필요합니다." };
  await deleteTeacherShift(id);
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "teacherShift",
    entityId: id,
    action: "DELETE",
  });
  revalidatePath("/offline-shifts");
  return { success: true };
}

export async function autoAssignTeachersAction(weekStartDate: string) {
  const session = await requireUser(["SUPER"]);
  const db = await readDb();

  const DAY_CODES = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  const dates = DAY_CODES.map((_, index) => {
    const date = new Date(weekStartDate);
    date.setDate(date.getDate() + index);
    return date.toISOString().split("T")[0];
  });

  // Get all offline teachers
  const offlineTeachers = db.teachers.filter((t) => t.isOffline);

  // Get work schedules for this week
  const workSchedules = db.teacherWorkSchedules.filter((ws) => ws.weekStartDate === weekStartDate);

  // Create availability map: teacherId -> Set of available day codes
  const teacherAvailability = new Map<string, Set<string>>();
  workSchedules.forEach((ws) => {
    teacherAvailability.set(ws.teacherId, new Set(ws.availableDays));
  });

  // Get rooms with their requirements
  const rooms = db.rooms.map((room) => {
    const roomType = db.roomTypes.find((type) => type.id === room.roomTypeId);
    return {
      id: room.id,
      name: room.name,
      requiredTeachers: room.requiredTeachers ?? roomType?.requiredTeachers ?? 1,
    };
  });

  // Track teacher assignment counts for fair distribution
  const teacherAssignmentCounts = new Map<string, number>();
  offlineTeachers.forEach((t) => teacherAssignmentCounts.set(t.id, 0));

  // Track daily assignments per teacher to prevent double-booking on same day
  const dailyTeacherAssignments = new Map<string, Set<string>>(); // date -> Set<teacherId>

  const newShifts: Array<{
    teacherId: string;
    roomId: string;
    date: string;
    startTime: string;
    endTime: string;
    shiftType: string;
  }> = [];

  // For each date and room, assign teachers
  for (let dayIndex = 0; dayIndex < DAY_CODES.length; dayIndex++) {
    const dayCode = DAY_CODES[dayIndex];
    const date = dates[dayIndex];

    if (!dailyTeacherAssignments.has(date)) {
      dailyTeacherAssignments.set(date, new Set());
    }
    const assignedTeachersForDay = dailyTeacherAssignments.get(date)!;

    for (const room of rooms) {
      // Get available teachers for this day who are not already assigned
      const availableTeachers = offlineTeachers.filter((teacher) => {
        const availability = teacherAvailability.get(teacher.id);
        return availability && availability.has(dayCode) && !assignedTeachersForDay.has(teacher.id);
      });

      // Sort by assignment count (least assigned first) for fair distribution
      availableTeachers.sort((a, b) => {
        const countA = teacherAssignmentCounts.get(a.id) || 0;
        const countB = teacherAssignmentCounts.get(b.id) || 0;
        return countA - countB;
      });

      // Assign up to requiredTeachers
      const teachersToAssign = availableTeachers.slice(0, room.requiredTeachers);

      teachersToAssign.forEach((teacher) => {
        newShifts.push({
          teacherId: teacher.id,
          roomId: room.id,
          date,
          startTime: "16:00",
          endTime: "21:00",
          shiftType: "CARING",
        });

        // Update counts and tracking
        teacherAssignmentCounts.set(teacher.id, (teacherAssignmentCounts.get(teacher.id) || 0) + 1);
        assignedTeachersForDay.add(teacher.id);
      });
    }
  }

  // Save all shifts
  for (const shift of newShifts) {
    await upsertTeacherShift(shift);
  }

  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "teacherShift",
    action: "AUTO_ASSIGN",
    payload: { weekStartDate, assignedCount: newShifts.length },
  });

  revalidatePath("/offline-shifts");
  return { success: true, assignedCount: newShifts.length };
}
