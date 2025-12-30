"use server";

import { revalidatePath } from "next/cache";

import { appendAuditLog, saveLogicTestResult } from "@/lib/data-access";
import { requireUser } from "@/lib/auth";

export interface LogicResultState {
  error?: string;
  success?: boolean;
}

export async function createLogicResultAction(_: LogicResultState, formData: FormData): Promise<LogicResultState> {
  const session = await requireUser(["SUPER", "TEACHER"]);
  const studentId = String(formData.get("studentId") || "");
  const homeworkCompletedCount = Number(formData.get("homeworkCompletedCount") || 0);
  const homeworkTotalCount = Number(formData.get("homeworkTotalCount") || 0);
  const summaryText = String(formData.get("summaryText") || "");
  const sessionId = String(formData.get("sessionId") || "");
  if (!studentId || !sessionId || !summaryText) return { error: "필수 입력을 확인하세요." };
  const resultId = await saveLogicTestResult({
    studentId,
    sessionId,
    homeworkCompletedCount,
    homeworkTotalCount,
    summaryText,
    attendance: String(formData.get("attendance") || ""),
  });
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "logicTestResult",
    entityId: resultId,
    action: "CREATE",
  });
  revalidatePath("/tests");
  return { success: true };
}
