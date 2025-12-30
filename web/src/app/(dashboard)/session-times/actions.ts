"use server";

import { revalidatePath } from "next/cache";

import { appendAuditLog, deleteSessionTime, upsertSessionTime } from "@/lib/data-access";
import { requireUser } from "@/lib/auth";
import { sessionTimeSchema } from "@/lib/schemas";

interface SessionTimeFormState {
  error?: string;
  success?: boolean;
}

export async function createSessionTimeAction(
  _: SessionTimeFormState,
  formData: FormData,
): Promise<SessionTimeFormState> {
  const session = await requireUser("SUPER");
  const parsed = sessionTimeSchema.safeParse({
    name: String(formData.get("name") || ""),
    startTime: String(formData.get("startTime") || ""),
    endTime: String(formData.get("endTime") || ""),
  });
  if (!parsed.success) return { error: "입력값을 확인해주세요." };
  await upsertSessionTime(parsed.data);
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "sessionTime",
    action: "CREATE",
  });
  revalidatePath("/session-times");
  return { success: true };
}

export async function updateSessionTimeAction(
  sessionTimeId: string,
  _: SessionTimeFormState,
  formData: FormData,
): Promise<SessionTimeFormState> {
  const session = await requireUser("SUPER");
  const parsed = sessionTimeSchema.safeParse({
    id: sessionTimeId,
    name: String(formData.get("name") || ""),
    startTime: String(formData.get("startTime") || ""),
    endTime: String(formData.get("endTime") || ""),
  });
  if (!parsed.success) return { error: "입력값을 확인해주세요." };
  await upsertSessionTime(parsed.data);
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "sessionTime",
    entityId: sessionTimeId,
    action: "UPDATE",
  });
  revalidatePath("/session-times");
  return { success: true };
}

export async function deleteSessionTimeAction(id: string) {
  const session = await requireUser("SUPER");
  await deleteSessionTime(id);
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "sessionTime",
    entityId: id,
    action: "DELETE",
  });
  revalidatePath("/session-times");
}
