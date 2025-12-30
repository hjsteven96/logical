"use server";

import { revalidatePath } from "next/cache";

import { appendAuditLog, saveAbsenceCase } from "@/lib/data-access";
import { requireUser } from "@/lib/auth";
import { absenceSchema } from "@/lib/schemas";

export interface AbsenceState {
  error?: string;
  success?: boolean;
}

export async function updateAbsenceAction(_: AbsenceState, formData: FormData): Promise<AbsenceState> {
  const session = await requireUser(["SUPER", "STAFF"]);
  const parsed = absenceSchema.safeParse({
    id: String(formData.get("id") || ""),
    studentId: String(formData.get("studentId") || ""),
    sessionId: String(formData.get("sessionId") || ""),
    status: formData.get("status") as "REQUESTED" | "APPROVED" | "REJECTED" | "CLOSED",
    notes: String(formData.get("notes") || ""),
    staffId: session.userId,
  });
  if (!parsed.success) return { error: "결석 티켓을 확인해주세요." };
  const payload = {
    ...parsed.data,
    notes: parsed.data.notes || undefined,
    staffId: parsed.data.staffId || session.userId,
  };
  const caseId = await saveAbsenceCase(payload);
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "absenceCase",
    entityId: caseId,
    action: "UPDATE",
  });
  revalidatePath("/operations");
  return { success: true };
}
