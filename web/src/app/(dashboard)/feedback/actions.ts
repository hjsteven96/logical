"use server";

import { revalidatePath } from "next/cache";

import { addFeedbackEntry, appendAuditLog } from "@/lib/data-access";
import { requireUser } from "@/lib/auth";

export interface FeedbackState {
  error?: string;
  success?: boolean;
}

export async function createFeedbackAction(_: FeedbackState, formData: FormData): Promise<FeedbackState> {
  const session = await requireUser(["SUPER", "TEACHER"]);
  const studentId = String(formData.get("studentId") || "");
  const content = String(formData.get("content") || "");
  if (!studentId || !content) return { error: "학생과 내용을 입력하세요." };
  const entryId = await addFeedbackEntry({
    studentId,
    content,
    teacherId: session.userId,
    date: new Date().toISOString().slice(0, 10),
    visibility: "INTERNAL",
  });
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "feedback",
    entityId: entryId,
    action: "CREATE",
  });
  revalidatePath("/feedback");
  return { success: true };
}
