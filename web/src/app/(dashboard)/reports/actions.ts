"use server";

import { revalidatePath } from "next/cache";

import { appendAuditLog, saveParentReport } from "@/lib/data-access";
import { requireUser } from "@/lib/auth";
import { parentReportSchema } from "@/lib/schemas";

export interface ReportState {
  error?: string;
  success?: boolean;
}

export async function upsertReportAction(_: ReportState, formData: FormData): Promise<ReportState> {
  const session = await requireUser(["SUPER", "TEACHER", "STAFF"]);
  const parsed = parentReportSchema.safeParse({
    id: String(formData.get("id") || "") || undefined,
    studentId: String(formData.get("studentId") || ""),
    weekId: String(formData.get("weekId") || ""),
    attendanceRate: Number(formData.get("attendanceRate") || 0),
    homeworkRate: Number(formData.get("homeworkRate") || 0),
    progressNote: String(formData.get("progressNote") || ""),
    detail: String(formData.get("detail") || ""),
    teacherId: session.userId,
    status: (formData.get("status") as "DRAFT" | "SCHEDULED" | "SENT") || "DRAFT",
  });
  if (!parsed.success) return { error: "리포트 입력을 확인하세요." };
  const reportId = await saveParentReport(parsed.data);
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "parentReport",
    entityId: reportId,
    action: parsed.data.id ? "UPDATE" : "CREATE",
  });
  revalidatePath("/reports");
  return { success: true };
}
