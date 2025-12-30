"use server";

import { revalidatePath } from "next/cache";

import { appendAuditLog, generateId, readDb, upsertRoom } from "@/lib/data-access";
import { requireUser } from "@/lib/auth";
import { roomSchema } from "@/lib/schemas";

interface RoomFormState {
  error?: string;
  success?: boolean;
}

export async function createRoomAction(_: RoomFormState, formData: FormData): Promise<RoomFormState> {
  const session = await requireUser("SUPER");
  const parsed = roomSchema.safeParse({
    name: String(formData.get("name") || ""),
    capacity: Number(formData.get("capacity") || 0),
    requiredTeachers: Number(formData.get("requiredTeachers") || 0),
  });
  if (!parsed.success) return { error: "입력값을 확인해주세요." };
  const db = await readDb();
  if (db.rooms.some((room) => room.name === parsed.data.name)) {
    return { error: "이미 존재하는 강의실 이름입니다." };
  }
  await upsertRoom({ ...parsed.data, id: generateId("room") });
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "room",
    action: "CREATE",
  });
  revalidatePath("/rooms");
  return { success: true };
}

export async function updateRoomAction(roomId: string, _: RoomFormState, formData: FormData) {
  const session = await requireUser("SUPER");
  const parsed = roomSchema.safeParse({
    id: roomId,
    name: String(formData.get("name") || ""),
    capacity: Number(formData.get("capacity") || 0),
    requiredTeachers: Number(formData.get("requiredTeachers") || 0),
  });
  if (!parsed.success) return { error: "입력값을 확인해주세요." };
  await upsertRoom(parsed.data);
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "room",
    entityId: roomId,
    action: "UPDATE",
  });
  revalidatePath("/rooms");
  return { success: true };
}
